
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import connectDB from "@/lib/mongodb";
import InternshipApplication from "@/models/InternshipApplication";

export const runtime = "nodejs";

function authorized(req: NextRequest): boolean {
  const expected = process.env.AJFT_INTERNSHIP_API_SECRET || "";
  const supplied = req.headers.get("x-ajft-api-secret") || "";

  if (!expected || !supplied) return false;

  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);

  return (
    a.length === b.length &&
    crypto.timingSafeEqual(a, b)
  );
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  if (!authorized(req)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { applicationId } = await context.params;

    if (!applicationId || !applicationId.trim()) {
      return NextResponse.json(
        { success: false, message: "Application ID is required" },
        { status: 400 }
      );
    }

    const body = await req.json();

    const status = String(body.status || "").trim().toLowerCase();
    const rejectionReason = String(
      body.rejectionReason || ""
    ).trim();

    if (!["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: "Status must be approved or rejected"
        },
        { status: 400 }
      );
    }

    if (status === "rejected" && !rejectionReason) {
      return NextResponse.json(
        {
          success: false,
          message: "Rejection reason is required"
        },
        { status: 400 }
      );
    }

    await connectDB();

    const update: Record<string, unknown> = {
      status,
      reviewedAt: new Date(),
      rejectionReason:
        status === "rejected" ? rejectionReason : ""
    };

    const application = await InternshipApplication.findOneAndUpdate(
      { applicationId: applicationId.trim() },
      { $set: update },
      {
        new: true,
        runValidators: true
      }
    ).lean();

    if (!application) {
      return NextResponse.json(
        {
          success: false,
          message: "Application not found"
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Application ${status} successfully`,
      data: application
    });

  } catch (error) {
    console.error("AJFT internship status API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update application"
      },
      { status: 500 }
    );
  }
}
