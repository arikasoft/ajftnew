
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import connectDB from "@/lib/mongodb";
import InternshipApplication from "@/models/InternshipApplication";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ProgressAction =
  | "PHYSICAL_RECEIVED"
  | "INTERNSHIP_ACTIVE"
  | "COMPLETED"
  | "CERTIFICATE_GENERATED"
  | "CERTIFICATE_DELIVERED";

type ApplicationStatus =
  | "PENDING"
  | "SUBMITTED"
  | "APPROVED"
  | "REJECTED";

type RequestBody = {
  action?: string;
  status?: string;
  startDate?: string;
  rejectionReason?: string;
};

function authorized(req: NextRequest): boolean {
  const expected = process.env.AJFT_INTERNSHIP_API_SECRET || "";
  const supplied = req.headers.get("x-ajft-api-secret") || "";

  if (!expected || !supplied) return false;

  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);

  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function json(
  success: boolean,
  message: string,
  status: number,
  data?: unknown
) {
  return NextResponse.json(
    {
      success,
      message,
      ...(data !== undefined
        ? {
            data,
            application: data,
          }
        : {}),
    },
    { status }
  );
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const parsed = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

const PROGRESS_STATUSES = [
  "INTERNSHIP_ACTIVE",
  "COMPLETED",
  "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED",
];

const PROGRESS_ACTIONS: ProgressAction[] = [
  "PHYSICAL_RECEIVED",
  "INTERNSHIP_ACTIVE",
  "COMPLETED",
  "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED",
];

const APPLICATION_STATUSES: ApplicationStatus[] = [
  "PENDING",
  "SUBMITTED",
  "APPROVED",
  "REJECTED",
];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  // API authentication
  if (!authorized(req)) {
    return json(false, "Unauthorized", 401);
  }

  try {
    // Application ID
    const { applicationId } = await context.params;
    const cleanId = String(applicationId || "").trim().toUpperCase();

    if (!cleanId) {
      return json(false, "Application ID is required", 400);
    }

    // Request body
    let body: RequestBody;

    try {
      body = await req.json();
    } catch {
      return json(false, "Invalid JSON request body", 400);
    }

    await connectDB();

    const application = await InternshipApplication.findOne({
      applicationId: cleanId,
    });

    if (!application) {
      return json(false, "Application not found", 404);
    }

    const now = new Date();

    // =====================================================
    // PART 1: APPLICATION STATUS MANAGEMENT
    // PENDING / SUBMITTED / APPROVED / REJECTED
    // =====================================================

    if (body.status !== undefined) {
      const status = String(body.status).trim().toUpperCase() as ApplicationStatus;

      if (!APPLICATION_STATUSES.includes(status)) {
        return json(false, "Invalid application status", 400);
      }

      const reason = String(body.rejectionReason || "").trim();

      // Rejection validation
      if (status === "REJECTED" && !reason) {
        return json(
          false,
          "Rejection reason is required",
          400
        );
      }

      // Prevent resetting an application after internship progress
      if (
        PROGRESS_STATUSES.includes(application.status) &&
        ["PENDING", "SUBMITTED"].includes(status)
      ) {
        return json(
          false,
          "Cannot reset an application after internship progress has started",
          409
        );
      }

      // Approval
      if (status === "APPROVED") {
        if (!application.physicalReceived) {
          return json(
            false,
            "Mark physical application received before approval",
            409
          );
        }

        application.status = "APPROVED";
        application.approvedAt = application.approvedAt || now;
        application.reviewedAt = now;
        application.rejectionReason = "";
        application.internId =
          application.internId || application.applicationId;
      }

      // Rejection
      else if (status === "REJECTED") {
        application.status = "REJECTED";
        application.reviewedAt = now;
        application.rejectionReason = reason;
      }

      // Pending / Submitted
      else {
        if (application.physicalReceived || application.approvedAt) {
          return json(
            false,
            "This application has already progressed and cannot be reset",
            409
          );
        }

        application.status = status;
        application.reviewedAt = undefined;
        application.rejectionReason = "";
      }

      await application.save();

      return json(
        true,
        `Application status updated to ${application.status}`,
        200,
        application.toObject()
      );
    }

    // =====================================================
    // PART 2: INTERNSHIP PROGRESS MANAGEMENT
    // =====================================================

    const action = String(body.action || "")
      .trim()
      .toUpperCase() as ProgressAction;

    if (!PROGRESS_ACTIONS.includes(action)) {
      return json(
        false,
        "Invalid application status or internship progress action",
        400
      );
    }

    // Rejected applications cannot progress
    if (application.status === "REJECTED") {
      return json(
        false,
        "Rejected applications cannot move through internship stages",
        409
      );
    }

    // Physical application received
    if (action === "PHYSICAL_RECEIVED") {
      if (!application.physicalReceived) {
        application.physicalReceived = true;
        application.physicalReceivedAt = now;
      }
    }

    // Internship start
    else if (action === "INTERNSHIP_ACTIVE") {
      const startDate = String(body.startDate || "").trim();

      if (!isValidDate(startDate)) {
        return json(
          false,
          "A valid internship start date (YYYY-MM-DD) is required",
          400
        );
      }

      if (
        !application.approvedAt &&
        application.status !== "APPROVED"
      ) {
        return json(
          false,
          "Approve the application before starting the internship",
          409
        );
      }

      application.internship.startDate = startDate;
      application.internshipStartedAt = now;
      application.status = "INTERNSHIP_ACTIVE";
    }

    // Internship completed
    else if (action === "COMPLETED") {
      if (application.status !== "INTERNSHIP_ACTIVE") {
        return json(
          false,
          "Start the internship before marking it completed",
          409
        );
      }

      application.completedAt = now;
      application.status = "COMPLETED";
    }

    // Certificate generated
    else if (action === "CERTIFICATE_GENERATED") {
      if (
        !application.completedAt &&
        application.status !== "COMPLETED"
      ) {
        return json(
          false,
          "Mark the internship completed before generating the certificate",
          409
        );
      }

      application.certificateEligible = true;
      application.certificateGeneratedAt = now;
      application.status = "CERTIFICATE_GENERATED";
    }

    // Certificate delivered
    else if (action === "CERTIFICATE_DELIVERED") {
      if (
        !application.certificateGeneratedAt &&
        application.status !== "CERTIFICATE_GENERATED"
      ) {
        return json(
          false,
          "Mark the certificate generated before marking it delivered",
          409
        );
      }

      application.certificateDelivered = true;
      application.certificateDeliveredAt = now;
      application.status = "CERTIFICATE_DELIVERED";
    }

    // Save changes
    await application.save();

    return json(
      true,
      `Internship stage ${action} updated successfully`,
      200,
      application.toObject()
    );
  } catch (error) {
    console.error("AJFT INTERNSHIP STATUS UPDATE ERROR:", error);

    return json(
      false,
      "Unable to update internship progress. Check server logs.",
      500
    );
  }
}
