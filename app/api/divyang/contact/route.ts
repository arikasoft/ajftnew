
import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, models, model } from "mongoose";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// MongoDB connection
async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is missing in environment variables.");
  }

  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    return;
  }

  await mongoose.connect(mongoUri);
}

// Divyang Contact Schema
const DivyangContactSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    fatherName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      maxlength: 150,
    },
    udidNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 30,
      index: true,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
  },
  {
    timestamps: true,
    collection: "divyangcontacts",
  }
);

// Prevent model recompilation during Next.js hot reload
const DivyangContact =
  models.DivyangContact ||
  model("DivyangContact", DivyangContactSchema);

// POST: Submit Divyang Contact Enquiry
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const name = String(body?.name || "").trim();
    const fatherName = String(body?.fatherName || "").trim();
    const mobile = String(body?.mobile || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const udidNumber = String(body?.udidNumber || "")
      .trim()
      .toUpperCase();

    // Required fields
    if (!name || !fatherName || !mobile || !udidNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete all required fields.",
        },
        { status: 400 }
      );
    }

    // Length validation
    if (
      name.length > 100 ||
      fatherName.length > 100 ||
      mobile.length !== 10 ||
      email.length > 150 ||
      udidNumber.length > 30
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more fields are invalid.",
        },
        { status: 400 }
      );
    }

    // Mobile validation
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid 10-digit mobile number.",
        },
        { status: 400 }
      );
    }

    // Email validation (optional)
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    // Save enquiry
    const contact = await DivyangContact.create({
      name,
      fatherName,
      mobile,
      email,
      udidNumber,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your enquiry has been submitted successfully.",
        enquiryId: contact._id.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Divyang contact API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit your enquiry. Please try again later.",
      },
      { status: 500 }
    );
  }
}
