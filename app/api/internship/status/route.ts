
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import InternshipApplication from "@/models/InternshipApplication";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const applicationId = searchParams
      .get("applicationId")
      ?.trim()
      .toUpperCase();

    if (!applicationId) {
      return NextResponse.json(
        {
          success: false,
          message: "Application ID is required.",
        },
        { status: 400 }
      );
    }

    const application = await InternshipApplication.findOne({
      applicationId,
    }).lean();

    if (!application) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Application not found. Please check your Application ID.",
        },
        { status: 404 }
      );
    }

    const status = String(application.status || "SUBMITTED").toUpperCase();

    const paymentStatus = String(
      application.certificatePaymentStatus || "PENDING"
    ).toUpperCase();

    return NextResponse.json(
      {
        success: true,
        application: {
          applicationId: application.applicationId,

          name: application.student?.name || "",
          email: application.student?.email || "",
          phone: application.student?.phone || "",

          // Internship information
          area: application.internship?.area || "",
          programme: application.internship?.area || "",
          duration: application.internship?.duration || "",
          startDate: application.internship?.startDate || "",
          endDate: application.internship?.endDate || "",

          // Application status
          status,

          physicalReceived: application.physicalReceived === true,
          physicalReceivedAt: application.physicalReceivedAt || null,

          approvedAt: application.approvedAt || null,
          internId: application.internId || "",

          completedAt: application.completedAt || null,

          // Certificate eligibility and payment
          certificateEligible:
            application.certificateEligible === true,

          certificatePaymentStatus: paymentStatus,

          certificatePaidAt: application.certificatePaidAt || null,

          certificateId: application.certificateId || "",

          certificateGeneratedAt:
            application.certificateGeneratedAt || null,

          certificateDelivered:
            application.certificateDelivered === true,

          certificateDeliveredAt:
            application.certificateDeliveredAt || null,

          certificateDeliveryRemarks:
            application.certificateDeliveryRemarks || "",

          createdAt: application.createdAt || null,
          updatedAt: application.updatedAt || null,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (error) {
    console.error("INTERNSHIP STATUS API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to check application status.",
      },
      { status: 500 }
    );
  }
}
