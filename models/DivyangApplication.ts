
import mongoose, { Schema, model, models } from "mongoose";

const DivyangApplicationSchema = new Schema(
  {
    applicationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    fatherName: {
      type: String,
      default: "",
      trim: true,
    },

    dateOfBirth: {
      type: String,
      required: true,
      trim: true,
    },

    gender: {
      type: String,
      default: "",
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },

    // New UDID field
    udidNumber: {
      type: String,
      default: "",
      trim: true,
      uppercase: true,
      index: true,
    },

    disabilityType: {
      type: String,
      required: true,
      trim: true,
    },

    disabilityPercentage: {
      type: String,
      default: "",
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    district: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      default: "",
      trim: true,
    },

    pincode: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      default: "pending",
      enum: [
        "pending",
        "under review",
        "approved",
        "rejected",
        "completed",
        "submitted",
      ],
      index: true,
    },

    source: {
      type: String,
      default: "website",
    },
  },
  {
    timestamps: true,
    collection: "divyangapplications",
  }
);

// Reuse the existing model during Next.js development.
const DivyangApplication =
  models.DivyangApplication ||
  model("DivyangApplication", DivyangApplicationSchema);

export default DivyangApplication;
