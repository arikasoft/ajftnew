
"use client";

import { useEffect, useState } from "react";
import {
  Accessibility,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  HeartHandshake,
  Loader2,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  UserRound,
  Users,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

type Applicant = {
  applicationId?: string;
  fullName?: string;
  fatherName?: string;
  mobile?: string;
  email?: string;
  udidNumber?: string;
  status?: string;
  createdAt?: string;
  disabilityType?: string;
  disabilityPercentage?: string | number;
};

type ContactForm = {
  name: string;
  fatherName: string;
  mobile: string;
  email: string;
  udidNumber: string;
};

const initialForm: ContactForm = {
  name: "",
  fatherName: "",
  mobile: "",
  email: "",
  udidNumber: "",
};

export default function DivyangApplyPage() {
  const [form, setForm] = useState<ContactForm>(initialForm);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);

  const [mobile, setMobile] = useState("");
  const [udidNumber, setUdidNumber] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [applicant, setApplicant] = useState<Applicant | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Check existing applicant session
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch("/api/divyang/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await response.json().catch(() => ({}));

        if (active && response.ok && data.success && data.applicant) {
          setApplicant(data.applicant);
        }
      } catch {
        // Applicant is not logged in.
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  function updateForm(
    field: keyof ContactForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // Contact enquiry submission
  async function handleContactSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setContactMessage("");
    setContactSuccess(false);

    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      setContactMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!form.name.trim() || !form.fatherName.trim()) {
      setContactMessage("Please complete all required fields.");
      return;
    }

    if (!form.udidNumber.trim()) {
      setContactMessage("Please enter your UDID number.");
      return;
    }

    setContactLoading(true);

    try {
      const response = await fetch("/api/divyang/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          fatherName: form.fatherName.trim(),
          mobile: form.mobile.trim(),
          email: form.email.trim(),
          udidNumber: form.udidNumber.trim().toUpperCase(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to submit your enquiry. Please try again."
        );
      }

      setContactSuccess(true);
      setContactMessage(
        data.message || "Your enquiry has been submitted successfully."
      );
      setForm(initialForm);
    } catch (error) {
      setContactMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setContactLoading(false);
    }
  }

  // Applicant login: Mobile + UDID only. No OTP.
  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setLoginError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!udidNumber.trim()) {
      setLoginError("Please enter your UDID number.");
      return;
    }

    setLoginLoading(true);

    try {
      const response = await fetch("/api/divyang/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          mobile: mobile.trim(),
          udidNumber: udidNumber.trim().toUpperCase(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.applicant) {
        throw new Error(
          data.message || "Login failed. Please check your details."
        );
      }

      setApplicant(data.applicant);
      setLoginError("");
    } catch (error) {
      setLoginError(
        error instanceof Error
          ? error.message
          : "Unable to login. Please try again."
      );
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    setLogoutLoading(true);

    try {
      const response = await fetch("/api/divyang/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to logout. Please try again.");
      }

      setApplicant(null);
      setMobile("");
      setUdidNumber("");
      setLoginError("");
    } catch (error) {
      setLoginError(
        error instanceof Error ? error.message : "Logout failed."
      );
    } finally {
      setLogoutLoading(false);
    }
  }

  function statusStyle(status?: string) {
    const value = (status || "pending").toLowerCase();

    if (value === "approved" || value === "completed") {
      return "bg-green-50 text-green-700 border-green-200";
    }

    if (value === "rejected") {
      return "bg-red-50 text-red-700 border-red-200";
    }

    if (value === "under review") {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }

    return "bg-amber-50 text-amber-700 border-amber-200";
  }

  if (checkingSession) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-9 h-9 animate-spin text-blue-700 mx-auto" />
          <p className="mt-3 text-sm text-slate-500">
            Loading applicant portal...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f8fc] text-slate-800">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#092b57] via-[#10447c] to-[#126b91]">
        <div className="absolute -top-24 -right-20 w-96 h-96 rounded-full bg-white/5" />
        <div className="absolute -bottom-40 -left-20 w-[500px] h-[500px] rounded-full border border-white/10" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white/90">
              <Accessibility className="w-4 h-4" />
              Anand Jivan Foundation Trust
            </div>

            <h1 className="mt-7 text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-white">
              Divyang Assistance
              <span className="block text-cyan-300">
                Application Portal
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base md:text-lg leading-8 text-blue-100">
              A dedicated support platform for persons with disabilities.
              Submit your enquiry or access your applicant dashboard securely.
            </p>

            <div className="mt-8 flex flex-wrap gap-5 text-sm text-white/90">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-300" />
                Secure Applicant Access
              </span>
              <span className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-cyan-300" />
                Dedicated Assistance
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Applicant Dashboard */}
      {applicant ? (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 md:p-9 bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
                  <CheckCircle2 className="w-5 h-5" />
                  Applicant Dashboard
                </div>
                <h2 className="mt-3 text-2xl md:text-3xl font-bold text-slate-900">
                  Welcome, {applicant.fullName || "Applicant"}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  View your application details and current status.
                </p>
              </div>

              <button
                onClick={handleLogout}
                disabled={logoutLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {logoutLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
                Logout
              </button>
            </div>

            <div className="p-6 md:p-9">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <ClipboardList className="w-4 h-4" />
                    Application ID
                  </div>
                  <p className="mt-3 font-bold text-lg break-all text-slate-900">
                    {applicant.applicationId || "Not available"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <FileText className="w-4 h-4" />
                    Application Status
                  </div>
                  <div className="mt-3">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1.5 text-sm font-semibold capitalize ${statusStyle(
                        applicant.status
                      )}`}
                    >
                      {applicant.status || "Pending"}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Phone className="w-4 h-4" />
                    Registered Mobile
                  </div>
                  <p className="mt-3 font-bold text-lg text-slate-900">
                    {applicant.mobile || "Not available"}
                  </p>
                </div>
              </div>

              <h3 className="mt-10 mb-5 text-xl font-bold text-slate-900">
                Applicant Information
              </h3>

              <div className="grid sm:grid-cols-2 gap-5">
                <InfoItem label="Applicant Name" value={applicant.fullName} />
                <InfoItem label="Father Name" value={applicant.fatherName} />
                <InfoItem label="Email Address" value={applicant.email} />
                <InfoItem label="UDID Number" value={applicant.udidNumber} />
                <InfoItem
                  label="Disability Type"
                  value={applicant.disabilityType}
                />
                <InfoItem
                  label="Disability Percentage"
                  value={
                    applicant.disabilityPercentage !== undefined
                      ? `${applicant.disabilityPercentage}%`
                      : undefined
                  }
                />
              </div>

              <div className="mt-8 rounded-2xl bg-blue-50 border border-blue-100 p-5 flex gap-3">
                <ShieldCheck className="w-6 h-6 text-blue-700 shrink-0" />
                <div>
                  <p className="font-semibold text-blue-900">
                    Application information
                  </p>
                  <p className="mt-1 text-sm leading-6 text-blue-800">
                    Your application status is displayed according to the
                    latest information available in the AJFT system. For
                    assistance, contact info@ajftrust.org.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Contact form and Login */
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16">
          <div className="grid lg:grid-cols-5 gap-7 items-start">
            {/* Contact Form */}
            <div className="lg:col-span-3 rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 md:p-8 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                    <UserRound className="w-6 h-6 text-blue-700" />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                      Contact & Assistance Form
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Share your details to connect with our support team.
                    </p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleContactSubmit}
                className="p-6 md:p-8 space-y-5"
              >
                <div className="grid sm:grid-cols-2 gap-5">
                  <FormField label="Applicant Name" required>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => updateForm("name", e.target.value)}
                      placeholder="Enter applicant name"
                      required
                      maxLength={100}
                      autoComplete="name"
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Father Name" required>
                    <input
                      type="text"
                      value={form.fatherName}
                      onChange={(e) =>
                        updateForm("fatherName", e.target.value)
                      }
                      placeholder="Enter father's name"
                      required
                      maxLength={100}
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Mobile Number" required>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={form.mobile}
                      onChange={(e) =>
                        updateForm(
                          "mobile",
                          e.target.value.replace(/\D/g, "").slice(0, 10)
                        )
                      }
                      placeholder="10-digit mobile number"
                      required
                      maxLength={10}
                      autoComplete="tel"
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Email Address">
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateForm("email", e.target.value)}
                      placeholder="Enter email address"
                      maxLength={150}
                      autoComplete="email"
                      className="form-input"
                    />
                  </FormField>
                </div>

                <FormField label="UDID Number" required>
                  <input
                    type="text"
                    value={form.udidNumber}
                    onChange={(e) =>
                      updateForm(
                        "udidNumber",
                        e.target.value.toUpperCase()
                      )
                    }
                    placeholder="Enter your UDID number"
                    required
                    maxLength={30}
                    className="form-input uppercase"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Enter the UDID number printed on your disability
                    identity card.
                  </p>
                </FormField>

                {contactMessage && (
                  <div
                    className={`rounded-xl p-4 text-sm flex gap-2 ${
                      contactSuccess
                        ? "bg-green-50 border border-green-200 text-green-800"
                        : "bg-red-50 border border-red-200 text-red-700"
                    }`}
                  >
                    {contactSuccess ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0" />
                    )}
                    {contactMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={contactLoading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-xl bg-blue-700 px-7 py-4 text-white font-semibold shadow-lg shadow-blue-700/20 hover:bg-blue-800 transition disabled:opacity-60"
                >
                  {contactLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Enquiry
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>

                <p className="text-xs leading-5 text-slate-400">
                  By submitting this form, you agree that AJFT may contact
                  you regarding your enquiry.
                </p>
              </form>
            </div>

            {/* Applicant Login */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-br from-[#092b57] to-[#126b91] p-6 md:p-7 text-white">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                    <LockKeyhole className="w-6 h-6" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold">
                    Applicant Login
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-blue-100">
                    Access your application details and check your current
                    application status.
                  </p>
                </div>

                <form onSubmit={handleLogin} className="p-6 md:p-7 space-y-5">
                  <FormField label="Registered Mobile Number" required>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={mobile}
                      onChange={(e) =>
                        setMobile(
                          e.target.value.replace(/\D/g, "").slice(0, 10)
                        )
                      }
                      placeholder="Enter registered mobile"
                      maxLength={10}
                      required
                      autoComplete="tel"
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="UDID Number" required>
                    <input
                      type="text"
                      value={udidNumber}
                      onChange={(e) =>
                        setUdidNumber(e.target.value.toUpperCase())
                      }
                      placeholder="Enter your UDID number"
                      maxLength={30}
                      required
                      className="form-input uppercase"
                    />
                  </FormField>

                  {loginError && (
                    <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700 flex gap-2">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      {loginError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-4 text-white font-semibold hover:bg-blue-800 transition disabled:opacity-60"
                  >
                    {loginLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Login to Dashboard
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                    <ShieldCheck className="w-4 h-4 text-green-600" />
                    Login using Mobile Number and UDID only
                  </div>
                </form>
              </div>

              {/* Help Card */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6">
                <h3 className="font-bold text-lg text-slate-900">
                  Need Assistance?
                </h3>
                <p className="mt-2 text-sm text-slate-500 leading-6">
                  Our team is available to help you with your enquiry and
                  application-related questions.
                </p>

                <div className="mt-5 space-y-4">
                  <a
                    href="tel:+919155751363"
                    className="flex items-center gap-3 text-sm text-slate-700 hover:text-blue-700"
                  >
                    <span className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-blue-700" />
                    </span>
                    +91 9155751363
                  </a>

                  <a
                    href="mailto:info@ajftrust.org"
                    className="flex items-center gap-3 text-sm text-slate-700 hover:text-blue-700 break-all"
                  >
                    <span className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-blue-700" />
                    </span>
                    info@ajftrust.org
                  </a>

                  <div className="flex items-center gap-3 text-sm text-slate-700">
                    <span className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-blue-700" />
                    </span>
                    Darbhanga, Bihar, India
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
          <p>
            © {new Date().getFullYear()} Anand Jivan Foundation Trust.
            All rights reserved.
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-green-600" />
            Divyang Assistance Portal
          </p>
        </div>
      </footer>

      <style jsx global>{`
        .form-input {
          width: 100%;
          min-height: 50px;
          border: 1px solid #dbe3ee;
          border-radius: 12px;
          padding: 12px 15px;
          background: #fff;
          color: #172033;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .form-input::placeholder {
          color: #9aa7b8;
        }

        .form-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
      `}</style>
    </main>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block mb-2 text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold text-slate-800 break-words">
        {value || "Not available"}
      </p>
    </div>
  );
}
