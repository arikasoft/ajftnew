
"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, CheckCircle2, Clock3, FileCheck2, FileText,
  GraduationCap, HeartHandshake, Loader2, Search, ShieldCheck, Sparkles, XCircle,
} from "lucide-react";

type Application = {
  applicationId: string;
  name: string;
  email?: string;
  phone?: string;
  area?: string;
  programme?: string;
  duration: string;
  startDate?: string;
  endDate?: string;
  status: string;
<<<<<<< HEAD
  physicalReceived?: boolean;
  physicalReceivedAt?: string;
=======

  physicalReceived?: boolean;
  physicalReceivedAt?: string;

>>>>>>> dc9d996 (Update AJFT internship and certificate system)
  approvedAt?: string;
  internId?: string;

  completedAt?: string;
<<<<<<< HEAD
  certificateEligible?: boolean;
  certificatePaymentStatus?: string;
  certificateId?: string;
  certificateDelivered?: boolean;
  certificateDeliveredAt?: string;
=======

  certificateEligible?: boolean;
  certificatePaymentStatus?: string;
  certificatePaymentReference?: string;
  certificatePaidAt?: string;

  certificateId?: string;
  certificateGeneratedAt?: string;

  certificateDelivered?: boolean;
  certificateDeliveredAt?: string;
  updatedAt?: string;
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
};

type JourneyStep = {
  key: string;
  title: string;
  description: string;
  complete: boolean;
};

<<<<<<< HEAD
const LATER_STATUSES = new Set([
  "PHYSICAL_RECEIVED", "APPROVED", "INTERNSHIP_ACTIVE", "COMPLETED",
  "CERTIFICATE_PENDING_PAYMENT", "PAYMENT_RECEIVED", "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED", "CERTIFICATE_PRINTED_DELIVERED",
]);

=======
const PHYSICAL_RECEIVED_STATUSES = new Set([
  "PHYSICAL_RECEIVED",
  "VERIFIED",
  "APPROVED",
  "ACTIVE",
  "INTERNSHIP_ACTIVE",
  "COMPLETED",
  "CERTIFICATE_ELIGIBLE",
  "PAYMENT_PENDING",
  "CERTIFICATE_PENDING_PAYMENT",
  "PAYMENT_RECEIVED",
  "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED",
  "CERTIFICATE_PRINTED_DELIVERED",
]);

const APPROVED_STATUSES = new Set([
  "APPROVED",
  "ACTIVE",
  "INTERNSHIP_ACTIVE",
  "COMPLETED",
  "CERTIFICATE_ELIGIBLE",
  "PAYMENT_PENDING",
  "CERTIFICATE_PENDING_PAYMENT",
  "PAYMENT_RECEIVED",
  "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED",
  "CERTIFICATE_PRINTED_DELIVERED",
]);

const ACTIVE_STATUSES = new Set([
  "ACTIVE",
  "INTERNSHIP_ACTIVE",
  "COMPLETED",
  "CERTIFICATE_ELIGIBLE",
  "PAYMENT_PENDING",
  "CERTIFICATE_PENDING_PAYMENT",
  "PAYMENT_RECEIVED",
  "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED",
  "CERTIFICATE_PRINTED_DELIVERED",
]);

const COMPLETED_STATUSES = new Set([
  "COMPLETED",
  "CERTIFICATE_ELIGIBLE",
  "PAYMENT_PENDING",
  "CERTIFICATE_PENDING_PAYMENT",
  "PAYMENT_RECEIVED",
  "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED",
  "CERTIFICATE_PRINTED_DELIVERED",
]);

const GENERATED_STATUSES = new Set([
  "CERTIFICATE_GENERATED",
  "CERTIFICATE_DELIVERED",
  "CERTIFICATE_PRINTED_DELIVERED",
]);

>>>>>>> dc9d996 (Update AJFT internship and certificate system)
function normalizeStatus(status?: string) {
  return String(status || "SUBMITTED").trim().toUpperCase();
}

function getJourneySteps(application: Application): JourneyStep[] {
  const status = normalizeStatus(application.status);
<<<<<<< HEAD
  const physicalReceived = application.physicalReceived === true ||
    Boolean(application.physicalReceivedAt) || LATER_STATUSES.has(status);
  const approved = Boolean(application.approvedAt) || [
    "APPROVED", "INTERNSHIP_ACTIVE", "COMPLETED", "CERTIFICATE_PENDING_PAYMENT",
    "PAYMENT_RECEIVED", "CERTIFICATE_GENERATED", "CERTIFICATE_DELIVERED",
    "CERTIFICATE_PRINTED_DELIVERED",
  ].includes(status);
  const active = [
    "INTERNSHIP_ACTIVE", "COMPLETED", "CERTIFICATE_PENDING_PAYMENT",
    "PAYMENT_RECEIVED", "CERTIFICATE_GENERATED", "CERTIFICATE_DELIVERED",
    "CERTIFICATE_PRINTED_DELIVERED",
  ].includes(status);
  const completed = Boolean(application.completedAt) || [
    "COMPLETED", "CERTIFICATE_PENDING_PAYMENT", "PAYMENT_RECEIVED",
    "CERTIFICATE_GENERATED", "CERTIFICATE_DELIVERED",
    "CERTIFICATE_PRINTED_DELIVERED",
  ].includes(status);
  const certificateGenerated = Boolean(application.certificateId) || [
    "CERTIFICATE_GENERATED", "CERTIFICATE_DELIVERED",
    "CERTIFICATE_PRINTED_DELIVERED",
  ].includes(status);
  const certificateDelivered = application.certificateDelivered === true ||
    Boolean(application.certificateDeliveredAt) ||
    ["CERTIFICATE_DELIVERED", "CERTIFICATE_PRINTED_DELIVERED"].includes(status);

  return [
    { key: "SUBMITTED", title: "Application Submitted", description: "Online application received by AJFT.", complete: true },
    { key: "PHYSICAL_RECEIVED", title: "Physical Application", description: "Printed application received at AJFT office.", complete: physicalReceived },
    { key: "APPROVED", title: "Application Approved", description: "AJFT has approved the internship application.", complete: approved },
    { key: "INTERNSHIP_ACTIVE", title: "Internship Active", description: "Internship programme has started.", complete: active },
    { key: "COMPLETED", title: "Internship Completed", description: "Internship requirements have been completed.", complete: completed },
    { key: "CERTIFICATE_GENERATED", title: "Certificate Generated", description: "Internship certificate has been generated.", complete: certificateGenerated },
    { key: "CERTIFICATE_DELIVERED", title: "Certificate Printed & Delivered", description: "Printed certificate has been handed over or dispatched.", complete: certificateDelivered },
  ];
}

function Info({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
=======

  // A later lifecycle status confirms that the earlier workflow stages
  // were completed. This also supports older records with missing timestamps.
  const physicalReceived =
    application.physicalReceived === true ||
    Boolean(application.physicalReceivedAt) ||
    PHYSICAL_RECEIVED_STATUSES.has(status);

  const approved =
    Boolean(application.approvedAt) ||
    APPROVED_STATUSES.has(status);

  const active = ACTIVE_STATUSES.has(status);

  const completed =
    Boolean(application.completedAt) ||
    COMPLETED_STATUSES.has(status);

  const certificateGenerated =
    Boolean(application.certificateId) ||
    Boolean(application.certificateGeneratedAt) ||
    GENERATED_STATUSES.has(status);

  const certificateDelivered =
    application.certificateDelivered === true ||
    Boolean(application.certificateDeliveredAt) ||
    ["CERTIFICATE_DELIVERED", "CERTIFICATE_PRINTED_DELIVERED"].includes(status);

  return [
    {
      key: "SUBMITTED",
      title: "Application Submitted",
      description: "Online application received by AJFT.",
      complete: true,
    },
    {
      key: "PHYSICAL_RECEIVED",
      title: "Physical Application",
      description: "Printed application received at AJFT office.",
      complete: physicalReceived,
    },
    {
      key: "APPROVED",
      title: "Application Approved",
      description: "AJFT has approved the internship application.",
      complete: approved,
    },
    {
      key: "INTERNSHIP_ACTIVE",
      title: "Internship Active",
      description: "Internship programme has started.",
      complete: active,
    },
    {
      key: "COMPLETED",
      title: "Internship Completed",
      description: "Internship requirements have been completed.",
      complete: completed,
    },
    {
      key: "CERTIFICATE_GENERATED",
      title: "Certificate Generated",
      description: "Internship certificate has been generated.",
      complete: certificateGenerated,
    },
    {
      key: "CERTIFICATE_DELIVERED",
      title: "Certificate Printed & Delivered",
      description: "Printed certificate has been handed over or dispatched.",
      complete: certificateDelivered,
    },
  ];
}

function Info({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
  return (
    <div className="rounded-xl bg-[#F7F5FF] p-4">
      <div className="flex items-center gap-2 text-[#7C3AED]">
        {icon}
<<<<<<< HEAD
        <span className="text-[9px] font-black uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-2 break-words text-xs font-bold text-[#172033]">{value}</p>
=======
        <span className="text-[9px] font-black uppercase tracking-wider">
          {label}
        </span>
      </div>
      <p className="mt-2 break-words text-xs font-bold text-[#172033]">
        {value}
      </p>
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
    </div>
  );
}

<<<<<<< HEAD
function Legend({ color, label }: { color: string; label: string }) {
  return <span className="inline-flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${color}`} />{label}</span>;
=======
function Legend({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function formatDate(value?: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
}

export default function InternshipStatusPage() {
  const [applicationId, setApplicationId] = useState("");
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setApplication(null);
<<<<<<< HEAD
    const cleanId = applicationId.trim().toUpperCase();
=======

    const cleanId = applicationId.trim().toUpperCase();

>>>>>>> dc9d996 (Update AJFT internship and certificate system)
    if (!cleanId) {
      setError("Please enter your Application ID.");
      return;
    }

    try {
      setLoading(true);
<<<<<<< HEAD
      const response = await fetch(
        `/api/internship/status?applicationId=${encodeURIComponent(cleanId)}`,
        { method: "GET", headers: { Accept: "application/json" }, cache: "no-store" }
      );
      const data = await response.json();
      if (!response.ok || !data.success || !data.application) {
        throw new Error(data.message || "Application not found.");
      }
      setApplication(data.application as Application);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to find application. Please try again.");
=======

      const response = await fetch(
        `/api/internship/status?applicationId=${encodeURIComponent(cleanId)}&t=${Date.now()}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success || !data.application) {
        throw new Error(data.message || "Application not found.");
      }

      setApplication(data.application as Application);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to find application. Please try again."
      );
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
    } finally {
      setLoading(false);
    }
  }

<<<<<<< HEAD
  const steps = useMemo(() => application ? getJourneySteps(application) : [], [application]);
  const completedCount = steps.filter((step) => step.complete).length;
  const progress = steps.length ? Math.round((completedCount / steps.length) * 100) : 0;
  const firstIncomplete = steps.findIndex((step) => !step.complete);

  return (
    <main className="min-h-screen bg-[#F7F5FF]">
      <section className="relative overflow-hidden bg-[#21164F]">
        <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-[#14B8A6]/15 blur-3xl" />
        <div className="relative mx-auto w-full max-w-[1500px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
          <Link href="/internship" className="inline-flex items-center gap-2 rounded-lg text-xs font-bold text-white/65 outline-none transition hover:text-white focus-visible:ring-2 focus-visible:ring-[#FBBF24]">
            <ArrowLeft size={14} /> Back to Internship
=======
  const steps = useMemo(
    () => (application ? getJourneySteps(application) : []),
    [application]
  );

  const completedCount = steps.filter((step) => step.complete).length;

  const progress = steps.length
    ? Math.round((completedCount / steps.length) * 100)
    : 0;

  const firstIncomplete = steps.findIndex((step) => !step.complete);

  const status = application
    ? normalizeStatus(application.status)
    : "";

  const paymentStatus = normalizeStatus(
    application?.certificatePaymentStatus || "PENDING"
  );

  const isPaymentReceived =
    ["PAID", "SUCCESS", "COMPLETED", "VERIFIED", "PAYMENT_RECEIVED"].includes(paymentStatus) ||
    status === "PAYMENT_RECEIVED" ||
    ["CERTIFICATE_GENERATED", "CERTIFICATE_DELIVERED", "CERTIFICATE_PRINTED_DELIVERED"].includes(status);

  const isCertificateEligible =
    application?.certificateEligible === true ||
    [
      "CERTIFICATE_ELIGIBLE",
      "PAYMENT_PENDING",
      "CERTIFICATE_PENDING_PAYMENT",
      "PAYMENT_RECEIVED",
      "CERTIFICATE_GENERATED",
      "CERTIFICATE_DELIVERED",
      "CERTIFICATE_PRINTED_DELIVERED",
    ].includes(status);

  return (
    <main className="min-h-screen bg-[#F7F5FF]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#21164F]">
        <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-[#14B8A6]/15 blur-3xl" />

        <div className="relative mx-auto w-full max-w-[1500px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
          <Link
            href="/internship"
            className="inline-flex items-center gap-2 rounded-lg text-xs font-bold text-white/65 outline-none transition hover:text-white focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
          >
            <ArrowLeft size={14} />
            Back to Internship
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
          </Link>

          <div className="mx-auto mt-5 max-w-4xl text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBBF24] text-[#21164F] shadow-lg">
              <Search size={22} />
            </div>
<<<<<<< HEAD
            <p className="mt-4 text-[10px] font-black uppercase tracking-[0.28em] text-[#5EEAD4]">Anand Jivan Foundation Trust</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">Track Your Application</h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/60">
              Enter your unique Application ID to view all seven stages of your internship journey.
            </p>
          </div>

          <form onSubmit={handleSearch} className="mx-auto mt-7 flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-white/10 bg-white/10 p-2 backdrop-blur-xl sm:flex-row">
            <label htmlFor="applicationId" className="sr-only">Application ID</label>
=======

            <p className="mt-4 text-[10px] font-black uppercase tracking-[0.28em] text-[#5EEAD4]">
              Anand Jivan Foundation Trust
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
              Track Your Application
            </h1>

            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/60">
              Enter your unique Application ID to view all seven stages of
              your internship journey.
            </p>
          </div>

          {/* SEARCH FORM */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-7 flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-white/10 bg-white/10 p-2 backdrop-blur-xl sm:flex-row"
          >
            <label htmlFor="applicationId" className="sr-only">
              Application ID
            </label>

>>>>>>> dc9d996 (Update AJFT internship and certificate system)
            <input
              id="applicationId"
              name="applicationId"
              value={applicationId}
              onChange={(event) => setApplicationId(event.target.value)}
              placeholder="AJFT-INT-2026-00001"
              autoComplete="off"
              spellCheck={false}
              className="h-12 min-w-0 flex-1 rounded-xl bg-white px-4 text-sm font-bold text-[#172033] outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
            />
<<<<<<< HEAD
            <button type="submit" disabled={loading} className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FBBF24] px-7 text-sm font-black text-[#21164F] transition hover:bg-[#FCD34D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
=======

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FBBF24] px-7 text-sm font-black text-[#21164F] transition hover:bg-[#FCD34D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Search size={16} />
              )}

>>>>>>> dc9d996 (Update AJFT internship and certificate system)
              {loading ? "Checking..." : "Check Status"}
            </button>
          </form>

<<<<<<< HEAD
          {error && <div role="alert" className="mx-auto mt-4 flex max-w-3xl items-center gap-2 rounded-xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm text-red-100"><XCircle size={16} />{error}</div>}
        </div>
      </section>

=======
          {error && (
            <div
              role="alert"
              className="mx-auto mt-4 flex max-w-3xl items-center gap-2 rounded-xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm text-red-100"
            >
              <XCircle size={16} />
              {error}
            </div>
          )}
        </div>
      </section>

      {/* APPLICATION DETAILS */}
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
      {application && (
        <section className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="rounded-3xl border border-[#E8E2FF] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div>
<<<<<<< HEAD
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#7C3AED]">Application Found</p>
                <h2 className="mt-2 text-2xl font-black text-[#172033] sm:text-3xl">{application.name}</h2>
                <p className="mt-1 font-mono text-xs font-bold text-[#7C3AED]">{application.applicationId}</p>
              </div>
              <span className="w-fit rounded-full bg-[#EDE9FE] px-4 py-2 text-[10px] font-black text-[#6D28D9]">{normalizeStatus(application.status).replaceAll("_", " ")}</span>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Info icon={<GraduationCap size={16} />} label="Internship Area" value={application.area || "Not specified"} />
              <Info icon={<Clock3 size={16} />} label="Duration" value={application.duration || "Not specified"} />
              <Info icon={<FileText size={16} />} label="Start Date" value={application.startDate || "To be confirmed"} />
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-[#E8E2FF] bg-white p-5 shadow-sm sm:p-7 lg:p-9">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#7C3AED]"><Sparkles size={19} /></div>
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#7C3AED]">Seven Stage Process</p>
                  <h2 className="text-xl font-black text-[#172033] sm:text-2xl">Internship Journey</h2>
                </div>
              </div>
              <p className="text-xs font-bold text-slate-500" aria-live="polite">{completedCount} of 7 stages completed · {progress}%</p>
            </div>

            <div className="mt-8 h-2 overflow-hidden rounded-full bg-[#EEEAF8]" role="progressbar" aria-label="Internship progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <div className="h-full rounded-full bg-gradient-to-r from-[#14B8A6] to-[#7C3AED] transition-all duration-500" style={{ width: `${progress}%` }} />
=======
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#7C3AED]">
                  Application Found
                </p>

                <h2 className="mt-2 text-2xl font-black text-[#172033] sm:text-3xl">
                  {application.name}
                </h2>

                <p className="mt-1 font-mono text-xs font-bold text-[#7C3AED]">
                  {application.applicationId}
                </p>
              </div>

              <span className="w-fit rounded-full bg-[#EDE9FE] px-4 py-2 text-[10px] font-black text-[#6D28D9]">
                {status.replaceAll("_", " ")}
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Info
                icon={<GraduationCap size={16} />}
                label="Internship Area"
                value={application.area || application.programme || "Not specified"}
              />

              <Info
                icon={<Clock3 size={16} />}
                label="Duration"
                value={application.duration || "Not specified"}
              />

              <Info
                icon={<FileText size={16} />}
                label="Start Date"
                value={application.startDate || "To be confirmed"}
              />
            </div>

            {application.endDate && (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <Info
                  icon={<Clock3 size={16} />}
                  label="Expected End Date"
                  value={application.endDate}
                />
              </div>
            )}
          </div>

          {/* INTERNSHIP JOURNEY */}
          <div className="mt-6 rounded-3xl border border-[#E8E2FF] bg-white p-5 shadow-sm sm:p-7 lg:p-9">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#7C3AED]">
                  <Sparkles size={19} />
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#7C3AED]">
                    Seven Stage Process
                  </p>

                  <h2 className="text-xl font-black text-[#172033] sm:text-2xl">
                    Internship Journey
                  </h2>
                </div>
              </div>

              <p className="text-xs font-bold text-slate-500" aria-live="polite">
                {completedCount} of 7 stages completed · {progress}%
              </p>
            </div>

            <div
              className="mt-8 h-2 overflow-hidden rounded-full bg-[#EEEAF8]"
              role="progressbar"
              aria-label="Internship progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#14B8A6] to-[#7C3AED] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7 lg:gap-2">
              {steps.map((step, index) => {
                const complete = step.complete;
<<<<<<< HEAD
                const current = !complete && firstIncomplete === index;
                return (
                  <div key={step.key} aria-current={current ? "step" : undefined} className="relative flex min-h-[145px] flex-row items-center gap-4 rounded-2xl border border-slate-100 bg-[#FBFAFF] p-4 text-left lg:min-h-[190px] lg:flex-col lg:justify-start lg:gap-3 lg:px-2 lg:py-5 lg:text-center">
                    <div className={[
                      "relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black shadow-sm lg:h-14 lg:w-14",
                      complete ? "border-[#0F9F8C] bg-[#14B8A6] text-white" : current ? "border-[#F59E0B] bg-[#FFF7DD] text-[#A16207]" : "border-slate-200 bg-white text-slate-400",
                    ].join(" ")}>
                      {complete ? <CheckCircle2 size={23} /> : <span>{index + 1}</span>}
                    </div>
                    <div className="min-w-0 lg:flex-1">
                      <p className={[
                        "text-sm font-black leading-5 lg:min-h-[42px] lg:text-xs",
                        complete ? "text-[#172033]" : current ? "text-[#A16207]" : "text-slate-400",
                      ].join(" ")}>{step.title}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500 lg:text-[10px] lg:leading-4">{step.description}</p>
                      <span className={[
                        "mt-3 inline-flex rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wide",
                        complete ? "bg-[#DDF8F1] text-[#087F6D]" : current ? "bg-[#FFF1C2] text-[#925B00]" : "bg-slate-100 text-slate-400",
                      ].join(" ")}>{complete ? "Completed" : current ? "In Progress" : "Pending"}</span>
=======
                const current =
                  !complete && firstIncomplete === index;

                return (
                  <div
                    key={step.key}
                    aria-current={current ? "step" : undefined}
                    className="relative flex min-h-[145px] flex-row items-center gap-4 rounded-2xl border border-slate-100 bg-[#FBFAFF] p-4 text-left lg:min-h-[190px] lg:flex-col lg:justify-start lg:gap-3 lg:px-2 lg:py-5 lg:text-center"
                  >
                    <div
                      className={[
                        "relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black shadow-sm lg:h-14 lg:w-14",
                        complete
                          ? "border-[#0F9F8C] bg-[#14B8A6] text-white"
                          : current
                            ? "border-[#F59E0B] bg-[#FFF7DD] text-[#A16207]"
                            : "border-slate-200 bg-white text-slate-400",
                      ].join(" ")}
                    >
                      {complete ? (
                        <CheckCircle2 size={23} />
                      ) : (
                        <span>{index + 1}</span>
                      )}
                    </div>

                    <div className="min-w-0 lg:flex-1">
                      <p
                        className={[
                          "text-sm font-black leading-5 lg:min-h-[42px] lg:text-xs",
                          complete
                            ? "text-[#172033]"
                            : current
                              ? "text-[#A16207]"
                              : "text-slate-400",
                        ].join(" ")}
                      >
                        {step.title}
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500 lg:text-[10px] lg:leading-4">
                        {step.description}
                      </p>

                      <span
                        className={[
                          "mt-3 inline-flex rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wide",
                          complete
                            ? "bg-[#DDF8F1] text-[#087F6D]"
                            : current
                              ? "bg-[#FFF1C2] text-[#925B00]"
                              : "bg-slate-100 text-slate-400",
                        ].join(" ")}
                      >
                        {complete
                          ? "Completed"
                          : current
                            ? "In Progress"
                            : "Pending"}
                      </span>
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-slate-100 pt-5 text-[10px] font-bold text-slate-500">
              <Legend color="bg-[#14B8A6]" label="Completed" />
              <Legend color="bg-[#FBBF24]" label="Current Stage" />
              <Legend color="bg-slate-300" label="Pending" />
            </div>
          </div>

<<<<<<< HEAD
          {application.certificateEligible && (
            <div className="mt-6 rounded-3xl border border-[#D8F3EC] bg-[#EEFDF9] p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#14B8A6] text-white"><FileCheck2 size={22} /></div>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#0F766E]">Certificate</p>
                    <h2 className="mt-1 text-xl font-black text-[#172033]">Your Internship is Complete</h2>
                    <p className="mt-2 text-xs leading-5 text-slate-600">Your certificate is eligible for processing after the applicable certificate processing fee.</p>
                    {application.certificateId && <p className="mt-2 text-xs font-bold text-[#0F766E]">Certificate ID: {application.certificateId}</p>}
                  </div>
                </div>
                {application.certificatePaymentStatus === "PENDING" && (
                  <Link href={`/internship/certificate/payment?applicationId=${encodeURIComponent(application.applicationId)}`} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 text-xs font-black text-white shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] focus-visible:ring-offset-2">
                    Process Certificate <ArrowRight size={14} />
                  </Link>
                )}
=======
          {/* CERTIFICATE SECTION */}
          {isCertificateEligible && (
            <div className="mt-6 rounded-3xl border border-[#D8F3EC] bg-[#EEFDF9] p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#14B8A6] text-white">
                    <FileCheck2 size={22} />
                  </div>

                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#0F766E]">
                      Certificate
                    </p>

                    <h2 className="mt-1 text-xl font-black text-[#172033]">
                      Your Internship is Complete
                    </h2>

                    <p className="mt-2 text-xs leading-5 text-slate-600">
                      Your certificate is eligible for processing after the
                      applicable certificate processing fee.
                    </p>

                    {application.certificateId && (
                      <p className="mt-2 text-xs font-bold text-[#0F766E]">
                        Certificate ID: {application.certificateId}
                      </p>
                    )}

                    {application.certificateGeneratedAt && (
                      <p className="mt-1 text-xs text-slate-600">
                        Generated on:{" "}
                        {formatDate(application.certificateGeneratedAt)}
                      </p>
                    )}

                    {application.certificatePaidAt && (
                      <p className="mt-1 text-xs text-slate-600">
                        Payment verified on:{" "}
                        {formatDate(application.certificatePaidAt)}
                      </p>
                    )}

                    {application.certificateDeliveredAt && (
                      <p className="mt-1 text-xs font-bold text-[#0F766E]">
                        Delivered on:{" "}
                        {formatDate(application.certificateDeliveredAt)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2">
                  {!isPaymentReceived &&
                    paymentStatus !== "REFUNDED" &&
                    !application.certificateId && (
                      <Link
                        href={`/internship/certificate/payment?applicationId=${encodeURIComponent(application.applicationId)}`}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 text-xs font-black text-white shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] focus-visible:ring-offset-2"
                      >
                        Process Certificate
                        <ArrowRight size={14} />
                      </Link>
                    )}

                  {isPaymentReceived && !application.certificateId && (
                    <span className="rounded-xl bg-white px-5 py-3 text-center text-xs font-bold text-[#0F766E]">
                      Payment Received – Certificate Processing
                    </span>
                  )}

                  {application.certificateId && (
                    <span className="rounded-xl bg-white px-5 py-3 text-center text-xs font-bold text-[#0F766E]">
                      Certificate Generated
                    </span>
                  )}

                  {application.certificateDelivered && (
                    <span className="rounded-xl bg-[#DDF8F1] px-5 py-3 text-center text-xs font-bold text-[#087F6D]">
                      Certificate Delivered
                    </span>
                  )}
                </div>
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
              </div>
            </div>
          )}

<<<<<<< HEAD
=======
          {/* INTERN ID */}
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
          {application.internId && (
            <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <ShieldCheck size={21} className="text-[#7C3AED]" />
<<<<<<< HEAD
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#7C3AED]">Intern ID</p>
                  <p className="font-mono text-sm font-black text-[#172033]">{application.internId}</p>
=======

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#7C3AED]">
                    Intern ID
                  </p>

                  <p className="font-mono text-sm font-black text-[#172033]">
                    {application.internId}
                  </p>
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
                </div>
              </div>
            </div>
          )}
<<<<<<< HEAD
        </section>
      )}

      {!application && !loading && !error && (
        <section className="mx-auto max-w-4xl px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#7C3AED] shadow-sm"><HeartHandshake size={28} /></div>
          <h2 className="mt-6 text-2xl font-black text-[#172033]">Your Journey Starts Here</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">Enter your Application ID above to track your application, approval, internship progress and certificate status.</p>
          <Link href="/internship/apply" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-xs font-black text-white transition hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] focus-visible:ring-offset-2">
            Apply for Internship <ArrowRight size={14} />
=======

          {/* APPLICATION DATES */}
          <div className="mt-6 rounded-3xl border border-[#E8E2FF] bg-white p-6 sm:p-8">
            <h3 className="text-sm font-black text-[#172033]">
              Application Information
            </h3>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Physical Application
                </p>
                <p className="mt-1 text-xs font-bold text-slate-700">
                  {formatDate(application.physicalReceivedAt)}
                </p>
              </div>

              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Approval Date
                </p>
                <p className="mt-1 text-xs font-bold text-slate-700">
                  {formatDate(application.approvedAt)}
                </p>
              </div>

              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Internship Completion
                </p>
                <p className="mt-1 text-xs font-bold text-slate-700">
                  {formatDate(application.completedAt)}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* EMPTY STATE */}
      {!application && !loading && !error && (
        <section className="mx-auto max-w-4xl px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#7C3AED] shadow-sm">
            <HeartHandshake size={28} />
          </div>

          <h2 className="mt-6 text-2xl font-black text-[#172033]">
            Your Journey Starts Here
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
            Enter your Application ID above to track your application,
            approval, internship progress and certificate status.
          </p>

          <Link
            href="/internship/apply"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-xs font-black text-white transition hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] focus-visible:ring-offset-2"
          >
            Apply for Internship
            <ArrowRight size={14} />
>>>>>>> dc9d996 (Update AJFT internship and certificate system)
          </Link>
        </section>
      )}
    </main>
  );
}
