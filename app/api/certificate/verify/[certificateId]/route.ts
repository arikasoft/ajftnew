
import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/mongodb";
import Student from "@/models/Student";
import InternshipApplication from "@/models/InternshipApplication";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    certificateId: string;
  }>;
};

function response(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { certificateId } = await context.params;

    const certificateIdValue = decodeURIComponent(
      certificateId || ""
    )
      .trim()
      .toUpperCase();

    if (!certificateIdValue) {
      return response(
        {
          success: false,
          valid: false,
          message: "Certificate ID is required.",
        },
        400
      );
    }

    if (certificateIdValue.length > 100) {
      return response(
        {
          success: false,
          valid: false,
          message: "Invalid Certificate ID.",
        },
        400
      );
    }

    await connectDB();

    const certificateQuery = {
      $regex: `^${escapeRegex(certificateIdValue)}$`,
      $options: "i",
    };

    // 1. Check regular Student certificates
    const student = await Student.findOne({
      certificateId: certificateQuery,
    })
      .select(
        "certificateId studentId fullName course certificateEligible certificateGeneratedAt"
      )
      .lean();

    if (student) {
      if (student.certificateEligible !== true) {
        return response(
          {
            success: false,
            valid: false,
            message:
              "This certificate is not eligible for verification.",
          },
          403
        );
      }

      return response({
        success: true,
        valid: true,
        message: "Certificate successfully verified.",
        data: {
          certificateId: student.certificateId,
          studentId: student.studentId,
          fullName: student.fullName,
          course: student.course,
          certificateEligible: true,
          issuedAt: student.certificateGeneratedAt || null,
          organization: "Anand Jivan Foundation Trust",
          certificateType: "Student Certificate",
        },
      });
    }

    // 2. Check Internship Application certificates
    const internship = await InternshipApplication.findOne({
      certificateId: certificateQuery,
    })
      .select(
        "applicationId student internship status certificateEligible certificatePaymentStatus certificateId certificateGeneratedAt"
      )
      .lean();

    if (!internship) {
      return response(
        {
          success: false,
          valid: false,
          message: "Certificate not found in AJFT records.",
        },
        404
      );
    }

    if (
      internship.certificateEligible !== true ||
      internship.status !== "CERTIFICATE_GENERATED" ||
      internship.certificatePaymentStatus !== "PAID"
    ) {
      return response(
        {
          success: false,
          valid: false,
          message:
            "This certificate is not eligible for verification.",
        },
        403
      );
    }

    return response({
      success: true,
      valid: true,
      message: "Certificate successfully verified.",
      data: {
        certificateId: internship.certificateId,
        studentId: internship.internId || internship.applicationId,
        fullName: internship.student?.name,
        course: internship.internship?.area,
        certificateEligible: true,
        issuedAt: internship.certificateGeneratedAt || null,
        organization: "Anand Jivan Foundation Trust",
        certificateType: "Internship Certificate",
      },
    });
  } catch (error) {
    console.error("CERTIFICATE VERIFICATION ERROR:", error);

    return response(
      {
        success: false,
        valid: false,
        message:
          "Unable to verify certificate. Please try again later.",
      },
      500
    );
  }
}
