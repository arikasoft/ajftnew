import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import connectDB from "@/lib/mongodb";
import InternshipApplication from "@/models/InternshipApplication";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ applicationId: string }> };
type Action = "PHYSICAL_RECEIVED" | "INTERNSHIP_ACTIVE" | "COMPLETED" | "CERTIFICATE_GENERATED" | "CERTIFICATE_DELIVERED";

function authorized(req: NextRequest) {
  const expected = process.env.AJFT_INTERNSHIP_API_SECRET || "";
  const supplied = req.headers.get("x-ajft-api-secret") || "";
  if (!expected || !supplied) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function reply(success: boolean, message: string, status = 200, application?: unknown) {
  return NextResponse.json({ success, message, ...(application ? { application } : {}) }, { status });
}

async function update(req: NextRequest, context: Ctx) {
  if (!authorized(req)) return reply(false, "Unauthorized", 401);
  try {
    const { applicationId } = await context.params;
    const id = String(applicationId || "").trim().toUpperCase();
    if (!id) return reply(false, "Application ID is required", 400);
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return reply(false, "Invalid JSON request body", 400); }

    // Accept aliases from older PHP/action implementations.
    const raw = String(body.action || "").trim().toUpperCase();
    const aliases: Record<string, Action> = {
      RECEIVED: "PHYSICAL_RECEIVED",
      PHYSICAL_RECEIVED: "PHYSICAL_RECEIVED",
      START: "INTERNSHIP_ACTIVE",
      INTERNSHIP_ACTIVE: "INTERNSHIP_ACTIVE",
      COMPLETE: "COMPLETED",
      COMPLETED: "COMPLETED",
      CERTIFICATE_GENERATED: "CERTIFICATE_GENERATED",
      CERTIFICATE_DELIVERED: "CERTIFICATE_DELIVERED",
    };
    const action = aliases[raw];
    if (!action) return reply(false, `Invalid internship progress action: ${raw || "missing"}`, 400);

    await connectDB();
    const app = await InternshipApplication.findOne({ applicationId: id });
    if (!app) return reply(false, "Application not found", 404);
    if (app.status === "REJECTED") return reply(false, "Rejected applications cannot move through internship stages", 409);
    const now = new Date();

    switch (action) {
      case "PHYSICAL_RECEIVED":
        app.physicalReceived = true;
        app.physicalReceivedAt = app.physicalReceivedAt || now;
        if (["SUBMITTED", "PENDING", ""].includes(String(app.status || ""))) app.status = "PHYSICAL_RECEIVED";
        break;
      case "INTERNSHIP_ACTIVE": {
        if (!app.physicalReceived) return reply(false, "Mark the physical application received first", 409);
        if (!app.approvedAt && app.status !== "APPROVED") return reply(false, "Approve the application before starting the internship", 409);
        const startDate = String(body.startDate || app.internship?.startDate || "").trim();
        if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return reply(false, "Start date must use YYYY-MM-DD", 400);
        if (startDate) app.internship.startDate = startDate;
        app.internshipStartedAt = app.internshipStartedAt || now;
        app.status = "INTERNSHIP_ACTIVE";
        break;
      }
      case "COMPLETED":
        if (app.status !== "INTERNSHIP_ACTIVE") return reply(false, "Start the internship before marking it completed", 409);
        app.completedAt = app.completedAt || now;
        app.status = "COMPLETED";
        app.certificateEligible = true;
        app.certificatePaymentStatus = app.certificatePaymentStatus || "PENDING";
        break;
      case "CERTIFICATE_GENERATED":
        if (!app.completedAt && app.status !== "COMPLETED") return reply(false, "Mark the internship completed before generating the certificate", 409);
        app.certificateEligible = true;
        app.certificateGeneratedAt = app.certificateGeneratedAt || now;
        app.certificateId = app.certificateId || `AJFT-CERT-${id}`;
        app.status = "CERTIFICATE_GENERATED";
        break;
      case "CERTIFICATE_DELIVERED":
        if (!app.certificateGeneratedAt && app.status !== "CERTIFICATE_GENERATED") return reply(false, "Generate the certificate before marking it delivered", 409);
        app.certificateDelivered = true;
        app.certificateDeliveredAt = app.certificateDeliveredAt || now;
        app.status = "CERTIFICATE_DELIVERED";
        break;
    }
    await app.save();
    return reply(true, `Application updated: ${action}`, 200, app.toObject());
  } catch (error) {
    console.error("AJFT INTERNSHIP PROGRESS ERROR", error);
    return reply(false, "Unable to update internship progress. Check server logs.", 500);
  }
}
export async function PATCH(req: NextRequest, context: Ctx) { return update(req, context); }
export async function POST(req: NextRequest, context: Ctx) { return update(req, context); }
