
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type CertificateData = {
  certificateId: string;
  studentId: string;
  fullName: string;
  course: string;
  issuedAt: string | null;
  organization: string;
};

export default function CertificateVerifyPage() {
  const params = useParams<{ certificateId: string }>();
  const certificateId = params.certificateId;

  const [data, setData] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function verify() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/certificate/verify/${encodeURIComponent(certificateId)}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok || !result.valid) {
          throw new Error(result.message || "Certificate verification failed.");
        }

        setData(result.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to verify certificate."
        );
      } finally {
        setLoading(false);
      }
    }

    if (certificateId) void verify();
  }, [certificateId]);

  const issueDate = data?.issuedAt
    ? new Date(data.issuedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <main className="min-h-screen overflow-hidden bg-[#f3f6fa] text-slate-800">
      <header className="relative overflow-hidden bg-[#142d4e] px-5 pb-24 pt-8 text-white">
        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border-[35px] border-white/5" />
        <div className="absolute -left-24 bottom-[-170px] h-96 w-96 rounded-full border-[30px] border-[#c5a15a]/15" />

        <div className="relative mx-auto flex max-w-5xl items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2 shadow-lg">
            <img
              src="/logo.png"
              alt="AJFT Logo"
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e2c47e]">
              Anand Jivan Foundation Trust
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Official Certificate Verification Portal
            </p>
          </div>
        </div>

        <div className="relative mx-auto mt-12 max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#e2c47e]">
            Digital Verification System
          </p>
          <h1 className="mt-3 text-3xl font-black sm:text-5xl">
            Certificate Verification
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Verify the authenticity of a certificate issued by Anand Jivan
            Foundation Trust using its unique Certificate ID.
          </p>
        </div>

        <svg
          className="absolute bottom-0 left-0 h-16 w-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,65 C240,120 480,0 720,55 C960,110 1200,20 1440,65 L1440,120 L0,120 Z"
            fill="#f3f6fa"
          />
        </svg>
      </header>

      <section className="relative mx-auto -mt-5 max-w-5xl px-4 pb-16 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_25px_70px_rgba(15,23,42,0.10)] sm:p-10">
          {loading ? (
            <div className="py-16 text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-[#142d4e]" />
              <p className="mt-5 font-semibold text-slate-700">
                Verifying certificate...
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Please wait while we check the official records.
              </p>
            </div>
          ) : error ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-4xl text-red-600">
                ×
              </div>
              <h2 className="mt-5 text-2xl font-black text-red-700">
                Certificate Not Verified
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">
                {error}
              </p>
              <p className="mt-5 text-xs text-slate-400">
                Certificate ID: {certificateId}
              </p>
            </div>
          ) : data ? (
            <>
              <div className="flex flex-col items-center border-b border-slate-100 pb-8 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-emerald-100 bg-emerald-50 text-5xl text-emerald-600 shadow-inner">
                  ✓
                </div>
                <span className="mt-5 rounded-full bg-emerald-50 px-5 py-2 text-xs font-extrabold uppercase tracking-[0.15em] text-emerald-700">
                  Successfully Verified
                </span>
                <h2 className="mt-4 text-2xl font-black text-[#142d4e] sm:text-3xl">
                  Authentic Certificate
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  This certificate record was found in AJFT verification records.
                </p>
              </div>

              <div className="mt-8">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b18a3b]">
                      Verified Record
                    </p>
                    <h3 className="mt-1 text-xl font-extrabold text-[#142d4e]">
                      Certificate Details
                    </h3>
                  </div>
                  <span className="w-fit rounded-lg bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600">
                    DIGITAL RECORD
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Detail label="Certificate ID" value={data.certificateId} />
                  <Detail label="Student ID" value={data.studentId} />
                  <Detail label="Student Name" value={data.fullName} />
                  <Detail label="Course / Programme" value={data.course} />
                  <Detail label="Date Recorded" value={issueDate} />
                  <Detail label="Issuing Organisation" value={data.organization} />
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
                <p className="text-sm font-bold text-emerald-900">
                  Verification Statement
                </p>
                <p className="mt-2 text-sm leading-6 text-emerald-800">
                  The Certificate ID shown above matches an eligible certificate
                  record maintained by Anand Jivan Foundation Trust. This online
                  verification confirms the record available in the AJFT system.
                </p>
              </div>
            </>
          ) : null}
        </div>

        <footer className="mt-7 text-center">
          <p className="text-sm font-bold text-[#142d4e]">
            Anand Jivan Foundation Trust
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Official Digital Certificate Verification Portal
          </p>
          <p className="mt-3 text-[11px] text-slate-400">
            © {new Date().getFullYear()} AJFT. All rights reserved.
          </p>
        </footer>
      </section>
    </main>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 break-words text-sm font-bold text-slate-800">
        {value || "—"}
      </p>
    </div>
  );
}
