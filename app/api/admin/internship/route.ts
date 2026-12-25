
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";

import connectDB from "@/lib/mongodb";
import InternshipApplication from "@/models/InternshipApplication";
import {
  sendInternshipStageEmail,
  type InternshipStage,
} from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COOKIE_NAME = "ajft_admin_session";

const ALLOWED_STATUSES = [
  "PHYSICAL_RECEIVED",
  "VERIFIED",
  "APPROVED",
  "ACTIVE",
  "COMPLETED",
  "CERTIFICATE_ELIGIBLE",
  "PAYMENT_PENDING",
  "PAYMENT_RECEIVED",
  "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED",
  "REJECTED",
] as const;

type AllowedStatus = (typeof ALLOWED_STATUSES)[number];

type EmailNotificationKey =
  | "physicalApplicationReceived"
  | "applicationApproved"
  | "internshipActive"
  | "internshipCompleted"
  | "certificateGenerated"
  | "certificateDelivered";

type EmailStageConfig = {
  key: EmailNotificationKey;
  stage: InternshipStage;
};

const EMAIL_STAGE_MAP: Partial<
  Record<AllowedStatus, EmailStageConfig>
> = {
  PHYSICAL_RECEIVED: {
    key: "physicalApplicationReceived",
    stage: "PHYSICAL_RECEIVED",
  },
  APPROVED: {
    key: "applicationApproved",
    stage: "APPROVED",
  },
  ACTIVE: {
    key: "internshipActive",
    stage: "ACTIVE",
  },
  COMPLETED: {
    key: "internshipCompleted",
    stage: "COMPLETED",
  },
  CERTIFICATE_GENERATED: {
    key: "certificateGenerated",
    stage: "CERTIFICATE_GENERATED",
  },
  CERTIFICATE_DELIVERED: {
    key: "certificateDelivered",
    stage: "CERTIFICATE_DELIVERED",
  },
};

function verifyAdminSession(req: NextRequest): boolean {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || secret.length < 32) return false;

  const raw = req.cookies.get(COOKIE_NAME)?.value;
  if (!raw) return false;

  try {
    const separatorIndex = raw.lastIndexOf(".");
    if (separatorIndex <= 0) return false;

    const payload = raw.slice(0, separatorIndex);
    const signature = raw.slice(separatorIndex + 1);

    const expected = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("base64url");

    const suppliedBuffer = Buffer.from(signature, "utf8");
    const expectedBuffer = Buffer.from(expected, "utf8");

    if (
      suppliedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(suppliedBuffer, expectedBuffer)
    ) {
      return false;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    return Boolean(
      session?.id &&
        session?.email &&
        session?.sessionId &&
        Number.isFinite(Number(session?.expiresAt)) &&
        Number(session.expiresAt) > Date.now()
    );
  } catch (error) {
    console.error("Admin session verification error:", error);
    return false;
  }
}

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    }
  );
}

/**
 * Sends a lifecycle email only once for a particular application stage.
 *
 * The atomic claim prevents two simultaneous admin requests from sending
 * the same stage email at the same time.
 */
async function sendStageNotification(
  applicationId: string,
  config: EmailStageConfig
): Promise<{ sent: boolean; error?: string }> {
  const notificationPath = `emailNotifications.${config.key}`;

  try {
    // Atomically claim this notification before sending.
    const claimedApplication =
      await InternshipApplication.findOneAndUpdate(
        {
          applicationId,
          [`${notificationPath}.sent`]: { $ne: true },
        },
        {
          $set: {
            [`${notificationPath}.sent`]: true,
            [`${notificationPath}.error`]: "",
          },
        },
        {
          new: true,
        }
      );

    // Already sent or another request has claimed it.
    if (!claimedApplication) {
      return { sent: false };
    }

    const studentName = String(
      claimedApplication.student?.name || ""
    ).trim();

    const studentEmail = String(
      claimedApplication.student?.email || ""
    ).trim();

    if (!studentEmail) {
      throw new Error("Applicant email address is missing.");
    }

    await sendInternshipStageEmail(config.stage, {
      name: studentName,
      email: studentEmail,
      applicationId: String(claimedApplication.applicationId),
      internshipArea: String(
        claimedApplication.internship?.area || ""
      ),
      duration: String(
        claimedApplication.internship?.duration || ""
      ),
      internId: claimedApplication.internId
        ? String(claimedApplication.internId)
        : undefined,
      certificateId: claimedApplication.certificateId
        ? String(claimedApplication.certificateId)
        : undefined,
      paymentReference: claimedApplication.certificatePaymentReference
        ? String(claimedApplication.certificatePaymentReference)
        : undefined,
      deliveryRemarks: claimedApplication.certificateDeliveryRemarks
        ? String(claimedApplication.certificateDeliveryRemarks)
        : undefined,
    });

    // Mark successful delivery to SMTP.
    await InternshipApplication.updateOne(
      { applicationId },
      {
        $set: {
          [`${notificationPath}.sent`]: true,
          [`${notificationPath}.sentAt`]: new Date(),
          [`${notificationPath}.error`]: "",
        },
      }
    );

    return { sent: true };
  } catch (error) {
    console.error(
      `INTERNSHIP EMAIL ERROR (${config.stage}):`,
      error
    );

    const errorMessage =
      error instanceof Error
        ? error.message.slice(0, 500)
        : "Unknown email delivery error.";

    // Release the claim so an administrator can explicitly retry this stage.
    await InternshipApplication.updateOne(
      { applicationId },
      {
        $set: {
          [`${notificationPath}.sent`]: false,
          [`${notificationPath}.sentAt`]: null,
          [`${notificationPath}.error`]: errorMessage,
        },
      }
    );

    return {
      sent: false,
      error: errorMessage,
    };
  }
}

// GET: Load internship applications
export async function GET(req: NextRequest) {
  if (!verifyAdminSession(req)) {
    return jsonError("Unauthorized. Please login again.", 401);
  }

  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const requestedPage = Number(searchParams.get("page") || 1);
    const requestedLimit = Number(searchParams.get("limit") || 100);

    const page = Number.isFinite(requestedPage)
      ? Math.max(1, Math.floor(requestedPage))
      : 1;

    const limit = Number.isFinite(requestedLimit)
      ? Math.min(100, Math.max(1, Math.floor(requestedLimit)))
      : 100;

    const status = searchParams.get("status");

    const filter: Record<string, unknown> = {};

    if (status) {
      filter.status = status;
    }

    const [applications, total] = await Promise.all([
      InternshipApplication.find(filter)
        .select("-__v")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      InternshipApplication.countDocuments(filter),
    ]);

    return NextResponse.json(
      {
        success: true,
        applications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      {
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error) {
    console.error("ADMIN INTERNSHIP GET ERROR:", error);
    return jsonError(
      "Unable to load internship applications.",
      500
    );
  }
}

// PATCH: Update application status and send lifecycle email
export async function PATCH(req: NextRequest) {
  if (!verifyAdminSession(req)) {
    return jsonError("Unauthorized. Please login again.", 401);
  }

  try {
    await connectDB();

    const body = await req.json();

    const applicationId = String(
      body?.applicationId || ""
    )
      .trim()
      .toUpperCase();

    const status = String(body?.status || "")
      .trim()
      .toUpperCase();

    if (!applicationId) {
      return jsonError("Application ID is required.", 400);
    }

    if (!ALLOWED_STATUSES.includes(status as AllowedStatus)) {
      return jsonError("Invalid application status.", 400);
    }

    const application =
      await InternshipApplication.findOne({ applicationId });

    if (!application) {
      return jsonError("Application not found.", 404);
    }

    // Explicit retry for a previously failed lifecycle notification.
    // Example request: { "action": "RETRY_EMAIL", "applicationId": "AJFT-..." }
    if (String(body?.action || "").trim().toUpperCase() === "RETRY_EMAIL") {
      const retryConfig = EMAIL_STAGE_MAP[application.status as AllowedStatus];

      if (!retryConfig) {
        return jsonError(
          "The current application status does not have a lifecycle email to retry.",
          400
        );
      }

      const retryResult = await sendStageNotification(
        applicationId,
        retryConfig
      );

      const latestApplication =
        await InternshipApplication.findOne({ applicationId }).lean();

      return NextResponse.json(
        {
          success: true,
          message: retryResult.sent
            ? "Lifecycle email was accepted by the SMTP server."
            : retryResult.error
              ? "Lifecycle email retry failed."
              : "Email is already marked as sent or another request is processing it.",
          application: latestApplication,
          email: {
            stage: retryConfig.stage,
            sent: retryResult.sent,
            error: retryResult.error || null,
          },
        },
        {
          headers: { "Cache-Control": "no-store, max-age=0" },
        }
      );
    }

    const previousStatus = application.status;
    const isNewTransition = previousStatus !== status;

    const now = new Date();

    switch (status as AllowedStatus) {
      case "PHYSICAL_RECEIVED":
        application.physicalReceived = true;
        application.physicalReceivedAt =
          application.physicalReceivedAt || now;
        break;

      case "VERIFIED":
        if (!application.physicalReceived) {
          return jsonError(
            "Physical application must be received before verification.",
            400
          );
        }
        break;

      case "APPROVED":
        if (!application.physicalReceived) {
          return jsonError(
            "Physical application must be received before approval.",
            400
          );
        }

        application.approvedAt =
          application.approvedAt || now;
        break;

      case "ACTIVE":
        if (!application.physicalReceived) {
          return jsonError(
            "Please mark the physical application as received first.",
            400
          );
        }

        if (!application.approvedAt) {
          return jsonError(
            "Please approve the application before starting the internship.",
            400
          );
        }
        break;

      case "COMPLETED":
        if (application.status !== "ACTIVE") {
          return jsonError(
            "Only an active internship can be marked completed.",
            400
          );
        }

        application.completedAt =
          application.completedAt || now;
        break;

      case "CERTIFICATE_ELIGIBLE":
        if (!application.completedAt) {
          return jsonError(
            "Internship must be completed before certificate eligibility.",
            400
          );
        }

        application.certificateEligible = true;
        break;

      case "PAYMENT_PENDING":
        if (!application.certificateEligible) {
          return jsonError(
            "Certificate eligibility is required before payment.",
            400
          );
        }

        if (application.certificatePaymentStatus !== "PAID") {
          application.certificatePaymentStatus = "PENDING";
        }
        break;

      case "PAYMENT_RECEIVED": {
        const paymentReference = String(
          body?.paymentReference || ""
        ).trim();

        // Explicit confirmation by an authenticated admin.
        // The admin must independently verify the payment first.
        if (body?.paymentVerified !== true) {
          return jsonError(
            "Confirm that payment has been independently verified before proceeding.",
            400
          );
        }

        if (!paymentReference) {
          return jsonError(
            "Verified payment reference is required.",
            400
          );
        }

        if (!application.certificateEligible) {
          return jsonError(
            "Certificate eligibility is required before payment confirmation.",
            400
          );
        }

        application.certificatePaymentStatus = "PAID";
        application.certificatePaymentReference =
          paymentReference;
        application.certificatePaidAt =
          application.certificatePaidAt || now;
        break;
      }

      case "CERTIFICATE_GENERATED":
        if (!application.certificateEligible) {
          return jsonError(
            "Application is not eligible for certificate generation.",
            400
          );
        }

        if (application.certificatePaymentStatus !== "PAID") {
          return jsonError(
            "Certificate payment has not been verified.",
            400
          );
        }

        if (!application.certificateId) {
          application.certificateId =
            `AJFT-INT-${now.getFullYear()}-${crypto
              .randomBytes(5)
              .toString("hex")
              .toUpperCase()}`;
        }

        application.certificateGeneratedAt =
          application.certificateGeneratedAt || now;
        break;

      case "CERTIFICATE_DELIVERED":
        if (!application.certificateId) {
          return jsonError(
            "Generate the certificate before marking it delivered.",
            400
          );
        }

        application.certificateDelivered = true;
        application.certificateDeliveredAt =
          application.certificateDeliveredAt || now;

        if (body?.deliveryRemarks) {
          application.certificateDeliveryRemarks = String(
            body.deliveryRemarks
          ).trim();
        }
        break;

      case "REJECTED":
        break;
    }

    application.status = status;

    // Save the status and business data before attempting email.
    await application.save();

    let emailSent: boolean | null = null;
    let emailStage: InternshipStage | null = null;
    let emailError: string | null = null;

    const emailConfig = EMAIL_STAGE_MAP[status as AllowedStatus];

    // Send email only on a genuine status transition.
    if (isNewTransition && emailConfig) {
      emailStage = emailConfig.stage;

      const emailResult = await sendStageNotification(
        applicationId,
        emailConfig
      );

      emailSent = emailResult.sent;
      emailError = emailResult.error || null;
    }

    // Fetch the latest saved record, including email notification status.
    const updatedApplication =
      await InternshipApplication.findOne({ applicationId }).lean();

    return NextResponse.json(
      {
        success: true,
        message: emailError
          ? "Application status updated, but the notification email could not be sent."
          : "Application status updated successfully.",
        application: updatedApplication,
        email: {
          stage: emailStage,
          sent: emailSent,
          error: emailError,
        },
      },
      {
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error) {
    console.error("ADMIN INTERNSHIP PATCH ERROR:", error);

    return jsonError(
      "Unable to update application status.",
      500
    );
  }
}
