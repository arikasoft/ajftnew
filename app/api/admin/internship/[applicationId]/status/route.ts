
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import connectDB from "@/lib/mongodb";
import InternshipApplication from "@/models/InternshipApplication";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(req: NextRequest): boolean {
  const expected = process.env.AJFT_INTERNSHIP_API_SECRET || "";
  const supplied = req.headers.get("x-ajft-api-secret") || "";

  if (!expected || !supplied) return false;

  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(supplied);

  return (
    expectedBuffer.length === suppliedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, suppliedBuffer)
  );
}

function response(
  success: boolean,
  message: string,
  statusCode: number,
  data?: unknown
) {
  return NextResponse.json(
    {
      success,
      message,
      ...(data !== undefined ? { data } : {}),
    },
    { status: statusCode }
  );
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  // 1. Authentication
  if (!authorized(req)) {
    return response(false, "Unauthorized", 401);
  }

  try {
    // 2. Get Application ID
    const { applicationId } = await context.params;
    const cleanApplicationId = applicationId?.trim();

    if (!cleanApplicationId) {
      return response(false, "Application ID is required", 400);
    }

    // 3. Read request body
    let body: Record<string, unknown>;

    try {
      body = await req.json();
    } catch {
      return response(false, "Invalid JSON request body", 400);
    }

    // 4. Normalize status
    const status = String(body.status || "")
      .trim()
      .toUpperCase();

    const rejectionReason = String(
      body.rejectionReason || ""
    ).trim();

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return response(
        false,
        "Status must be APPROVED or REJECTED",
        400
      );
    }

    if (status === "REJECTED" && !rejectionReason) {
      return response(
        false,
        "Rejection reason is required",
        400
      );
    }

    // 5. Connect MongoDB
    await connectDB();

    const now = new Date();

    // 6. Prepare MongoDB update
    const update: Record<string, unknown> = {
      status,
      reviewedAt: now,
      rejectionReason:
        status === "REJECTED" ? rejectionReason : "",
    };

    if (status === "APPROVED") {
      update.approvedAt = now;
    } else {
      update.approvedAt = null;
    }

    // 7. Update application using unique Application ID
    const application =
      await InternshipApplication.findOneAndUpdate(
        { applicationId: cleanApplicationId },
        { $set: update },
        {
          new: true,
          runValidators: true,
        }
      ).lean();

    if (!application) {
      return response(
        false,
        "Application not found",
        404
      );
    }

    // 8. Successful response
    return response(
      true,
      `Application ${status} successfully`,
      200,
      application
    );

  } catch (error) {
    console.error(
      "AJFT Internship Status Update Error:",
      error
    );

    return response(
      false,
      "Unable to update application. Please check server logs.",
      500
    );
  }
}
