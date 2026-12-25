import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import connectDB from "@/lib/mongodb";
import InternshipApplication from "@/models/InternshipApplication";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
<<<<<<< HEAD

function authorized(req: NextRequest): boolean {
  const expected = process.env.AJFT_INTERNSHIP_API_SECRET || "";
  const supplied = req.headers.get("x-ajft-api-secret") || "";
  if (!expected || !supplied) return false;

  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function json(success: boolean, message: string, status: number, data?: unknown) {
  return NextResponse.json(
    { success, message, ...(data !== undefined ? { data } : {}) },
    { status }
  );
}

type ProgressAction =
  | "PHYSICAL_RECEIVED"
  | "INTERNSHIP_ACTIVE"
  | "COMPLETED"
  | "CERTIFICATE_GENERATED"
  | "CERTIFICATE_DELIVERED";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  if (!authorized(req)) return json(false, "Unauthorized", 401);

  try {
    const { applicationId } = await context.params;
    const cleanId = applicationId?.trim();
    if (!cleanId) return json(false, "Application ID is required", 400);

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return json(false, "Invalid JSON request body", 400);
    }

    const action = String(body.action || "").trim().toUpperCase() as ProgressAction;
    const allowed: ProgressAction[] = [
      "PHYSICAL_RECEIVED",
      "INTERNSHIP_ACTIVE",
      "COMPLETED",
      "CERTIFICATE_GENERATED",
      "CERTIFICATE_DELIVERED",
    ];
    if (!allowed.includes(action)) {
      return json(false, "Invalid internship progress action", 400);
    }

    const startDate = String(body.startDate || "").trim();
    if (action === "INTERNSHIP_ACTIVE") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
        return json(false, "A valid internship start date (YYYY-MM-DD) is required", 400);
      }
      const parsed = new Date(`${startDate}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== startDate) {
        return json(false, "Invalid internship start date", 400);
      }
    }

    await connectDB();

    const application = await InternshipApplication.findOne({ applicationId: cleanId });
    if (!application) return json(false, "Application not found", 404);

    if (application.status === "REJECTED") {
      return json(false, "Rejected applications cannot move through internship stages", 409);
    }

    const now = new Date();

    switch (action) {
      case "PHYSICAL_RECEIVED":
        if (!application.physicalReceived) {
          application.physicalReceived = true;
          application.physicalReceivedAt = now;
        }
        break;

      case "INTERNSHIP_ACTIVE":
        if (!application.approvedAt && application.status !== "APPROVED") {
          return json(false, "Approve the application before starting the internship", 409);
        }
        application.internship.startDate = startDate;
        application.internshipStartedAt = now;
        application.status = "INTERNSHIP_ACTIVE";
        break;

      case "COMPLETED":
        if (application.status !== "INTERNSHIP_ACTIVE") {
          return json(false, "Start the internship before marking it completed", 409);
        }
        application.completedAt = now;
        application.status = "COMPLETED";
        break;

      case "CERTIFICATE_GENERATED":
        if (!application.completedAt && application.status !== "COMPLETED") {
          return json(false, "Mark the internship completed before generating the certificate", 409);
        }
        application.certificateEligible = true;
        application.certificateGeneratedAt = now;
        application.status = "CERTIFICATE_GENERATED";
        break;

      case "CERTIFICATE_DELIVERED":
        if (!application.certificateGeneratedAt && application.status !== "CERTIFICATE_GENERATED") {
          return json(false, "Mark the certificate generated before marking it delivered", 409);
        }
        application.certificateDelivered = true;
        application.certificateDeliveredAt = now;
        application.status = "CERTIFICATE_DELIVERED";
        break;
    }

    await application.save();

    return json(true, `Internship stage ${action} updated successfully`, 200, application.toObject());
  } catch (error) {
    console.error("AJFT Internship Progress Update Error:", error);
    return json(false, "Unable to update internship progress. Check server logs.", 500);
=======
type Ctx = { params: Promise<{ applicationId: string }> };
function authorized(req: NextRequest) {
  const expected = process.env.AJFT_INTERNSHIP_API_SECRET || "";
  const supplied = req.headers.get("x-ajft-api-secret") || "";
  if (!expected || !supplied) return false;
  const a = Buffer.from(expected), b = Buffer.from(supplied);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export async function PATCH(req: NextRequest, context: Ctx) {
  if (!authorized(req)) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  try {
    const { applicationId } = await context.params;
    const id = String(applicationId || "").trim().toUpperCase();
    if (!id) return NextResponse.json({ success: false, message: "Application ID is required" }, { status: 400 });
    const body = await req.json();
    const status = String(body.status || "").trim().toUpperCase();
    const allowed = ["PENDING", "SUBMITTED", "APPROVED", "REJECTED"];
    if (!allowed.includes(status)) return NextResponse.json({ success: false, message: "Invalid application status" }, { status: 400 });
    const reason = String(body.rejectionReason || "").trim();
    if (status === "REJECTED" && !reason) return NextResponse.json({ success: false, message: "Rejection reason is required" }, { status: 400 });
    await connectDB();
    const app = await InternshipApplication.findOne({ applicationId: id });
    if (!app) return NextResponse.json({ success: false, message: "Application not found" }, { status: 404 });
    if (["INTERNSHIP_ACTIVE", "COMPLETED", "CERTIFICATE_GENERATED", "CERTIFICATE_DELIVERED"].includes(app.status) && ["PENDING", "SUBMITTED"].includes(status)) {
      return NextResponse.json({ success: false, message: "Cannot reset an application after internship progress has started" }, { status: 409 });
    }
    if (status === "APPROVED") {
      if (!app.physicalReceived) return NextResponse.json({ success: false, message: "Mark physical application received before approval" }, { status: 409 });
      app.status = "APPROVED";
      app.approvedAt = app.approvedAt || new Date();
      app.reviewedAt = new Date();
      app.rejectionReason = "";
      app.internId = app.internId || app.applicationId;
    } else if (status === "REJECTED") {
      app.status = "REJECTED";
      app.reviewedAt = new Date();
      app.rejectionReason = reason;
    } else {
      if (app.physicalReceived || app.approvedAt) return NextResponse.json({ success: false, message: "This application has already progressed; it cannot be changed back to Pending" }, { status: 409 });
      app.status = "SUBMITTED";
      app.reviewedAt = undefined;
      app.rejectionReason = "";
    }
    await app.save();
    return NextResponse.json({ success: true, message: `Application status updated to ${app.status}`, application: app.toObject() });
  } catch (error) {
    console.error("AJFT INTERNSHIP STATUS ERROR", error);
    return NextResponse.json({ success: false, message: "Unable to update application status" }, { status: 500 });
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
  }
}
