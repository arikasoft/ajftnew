
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";

export const runtime = "nodejs";

const COOKIE_NAME = "ajft_admin_session";
const SESSION_DURATION = 8 * 60 * 60 * 1000;

type LoginUser = {
  id: string;
  email: string;
  role: string;
};

async function verifySuperAdmin(
  email: string,
  password: string
): Promise<LoginUser | null> {
  const envEmail = (process.env.ADMIN_EMAIL || "")
    .trim()
    .toLowerCase();

  const encodedHash = process.env.ADMIN_PASSWORD_HASH_B64 || "";

  if (!envEmail || !encodedHash || email !== envEmail) {
    return null;
  }

  try {
    const passwordHash = Buffer.from(
      encodedHash,
      "base64"
    ).toString("utf8").trim();

    if (!passwordHash.startsWith("$2")) {
      console.error("ADMIN_PASSWORD_HASH_B64 is not a valid bcrypt hash.");
      return null;
    }

    const valid = await bcrypt.compare(password, passwordHash);

    if (!valid) return null;

    return {
      id: "ENV_SUPER_ADMIN",
      email: envEmail,
      role: "SUPER_ADMIN",
    };
  } catch (error) {
    console.error("Super Admin verification error:", error);
    return null;
  }
}

async function verifyDatabaseAdmin(
  email: string,
  password: string
): Promise<LoginUser | null> {
  await connectDB();

  const admin = await Admin.findOne({
    email,
    active: true,
  }).lean();

  if (!admin || !admin.passwordHash) {
    return null;
  }

  const valid = await bcrypt.compare(
    password,
    admin.passwordHash
  );

  if (!valid) return null;

  return {
    id: String(admin._id),
    email: admin.email,
    role: String(admin.role || "ADMIN"),
  };
}

export async function POST(request: NextRequest) {
  try {
    const secret = process.env.ADMIN_SESSION_SECRET;

    if (!secret || secret.length < 32) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin session security is not configured.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();

    const email = String(body?.email || "")
      .trim()
      .toLowerCase();

    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required.",
        },
        { status: 400 }
      );
    }

    // 1. Try Environment Super Admin
    let authenticatedUser = await verifySuperAdmin(
      email,
      password
    );

    // 2. If not matched, try MongoDB Admin
    if (!authenticatedUser) {
      authenticatedUser = await verifyDatabaseAdmin(
        email,
        password
      );
    }

    if (!authenticatedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    // 3. Create signed admin session
    const now = Date.now();

    const session = {
      id: authenticatedUser.id,
      email: authenticatedUser.email,
      role: authenticatedUser.role,
      sessionId: crypto.randomUUID(),
      issuedAt: now,
      expiresAt: now + SESSION_DURATION,
    };

    const payload = Buffer.from(
      JSON.stringify(session)
    ).toString("base64url");

    const signature = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("base64url");

    const token = `${payload}.${signature}`;

    const response = NextResponse.json({
      success: true,
      message: "Login successful.",
      redirectTo: "/admin/internship",
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION / 1000,
    });

    return response;

  } catch (error) {
    console.error("Admin Login Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to login. Please check server configuration.",
      },
      { status: 500 }
    );
  }
}
