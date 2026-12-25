"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const CERTIFICATE_FEE = 2950;
const AJFT_LOGO_URL =
  process.env.NEXT_PUBLIC_AJFT_LOGO_URL || "/logo.png";

function CertificatePaymentContent() {
  const searchParams = useSearchParams();
  const applicationId = searchParams.get("applicationId") || "";

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [application, setApplication] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!applicationId) {
      setError("Application ID is missing. Please open the payment link received from AJFT.");
      setLoading(false);
      return;
    }
    void loadApplication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationId]);

  async function loadApplication() {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(
        `/api/internship/certificate/payment?applicationId=${encodeURIComponent(applicationId)}`,
        { cache: "no-store" }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load application details.");
      }
      setApplication(data.application);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load application details.");
    } finally {
      setLoading(false);
    }
  }

  function loadRazorpay() {
    return new Promise<boolean>((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function startPayment() {
    try {
      setProcessing(true);
      setError("");

      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Payment gateway could not be loaded. Please try again.");

      const response = await fetch("/api/internship/certificate/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create payment order.");
      }

      // The server-created Razorpay order is authoritative.
      // Keep the frontend fee and backend order amount configured to the same value.
      if (Number(data.amount) !== CERTIFICATE_FEE * 100) {
        throw new Error(
          `The payment amount configured on the server does not match ₹${CERTIFICATE_FEE.toLocaleString("en-IN")}. Please contact AJFT support before paying.`
        );
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "Anand Jivan Foundation Trust",
        description: "Internship Certificate Processing & Issuance Fee",
        order_id: data.orderId,
        prefill: {
          name: application?.student?.name || "",
          email: application?.student?.email || "",
          contact: application?.student?.phone || "",
        },
        notes: { applicationId },
        theme: { color: "#17365d" },
        handler: async function (paymentResponse: any) {
          await verifyPayment(paymentResponse);
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          },
        },
      };

      const RazorpayConstructor = (
        window as unknown as {
          Razorpay?: new (options: object) => { open: () => void };
        }
      ).Razorpay;

      if (!RazorpayConstructor) throw new Error("Razorpay Checkout is unavailable. Please refresh and try again.");
      new RazorpayConstructor(options).open();
    } catch (err) {
      setProcessing(false);
      setError(err instanceof Error ? err.message : "Payment could not be started.");
    }
  }

  async function verifyPayment(paymentResponse: any) {
    try {
      const response = await fetch("/api/internship/certificate/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId,
          razorpay_order_id: paymentResponse.razorpay_order_id,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_signature: paymentResponse.razorpay_signature,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Payment verification failed.");
      }
      window.location.href = `/internship/certificate/success?applicationId=${encodeURIComponent(applicationId)}`;
    } catch (err) {
      setProcessing(false);
      setError(err instanceof Error ? err.message : "Payment verification failed.");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#17365d]" />
          <p className="text-sm font-semibold text-slate-700">Verifying application details...</p>
          <p className="mt-1 text-xs text-slate-500">Please wait while we securely retrieve your record.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f3f5f8] text-slate-800">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-12">
        <header className="mb-7 flex flex-col items-center justify-between gap-5 rounded-3xl border border-slate-200 bg-white px-6 py-5 shadow-sm sm:flex-row sm:px-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-2">
              <img
                src={AJFT_LOGO_URL}
                alt="Anand Jivan Foundation Trust logo"
                className="max-h-full max-w-full object-contain"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
              <span className="sr-only">AJFT</span>
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#b18a3b]">
                Anand Jivan Foundation Trust
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                Internship & Certificate Portal
              </p>
            </div>
          </div>
          <div className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
            Secure Payment Gateway
          </div>
        </header>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
          <div className="relative overflow-hidden bg-[#142d4e] px-6 py-9 text-white sm:px-10 sm:py-12">
            <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[34px] border-white/5" />
            <div className="absolute -bottom-32 right-44 h-64 w-64 rounded-full border-[24px] border-[#c5a15a]/10" />
            <div className="relative max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#e3c47f]">
                Official Certificate Payment
              </p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Internship Certificate
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">
                Review your application information and complete the certificate processing and issuance fee through our secure online payment facility.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-8 lg:p-10">
            {error && (
              <div role="alert" className="mb-7 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm leading-6 text-red-800">
                <p className="font-bold">Unable to continue</p>
                <p className="mt-1">{error}</p>
              </div>
            )}

            {application ? (
              <div className="grid gap-7 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18a3b]">Applicant record</p>
                      <h2 className="mt-1 text-xl font-extrabold text-[#142d4e]">Application Details</h2>
                    </div>
                    <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">AJFT</div>
                  </div>

                  <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                    <Detail label="Application ID" value={application.applicationId} />
                    <Detail label="Student Name" value={application.student?.name} />
                    <Detail label="Email Address" value={application.student?.email} />
                    <Detail label="Mobile Number" value={application.student?.phone} />
                    <Detail label="Internship Programme" value={application.internship?.area} />
                    <Detail label="Duration" value={application.internship?.duration} />
                    <Detail label="Current Status" value={application.status} />
                  </div>

                  <div className="mt-7 rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Important information</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Please verify the applicant details before proceeding. Payment confirmation is subject to successful verification by the payment gateway and AJFT system.
                    </p>
                  </div>
                </div>

                <aside className="h-fit overflow-hidden rounded-2xl border border-[#d9c28e] bg-[#fffdf8]">
                  <div className="bg-[#f4ecd9] px-6 py-5">
                    <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#8b6b2f]">Fee summary</p>
                    <h2 className="mt-1 text-xl font-extrabold text-[#142d4e]">Certificate Fee</h2>
                  </div>
                  <div className="p-6 sm:p-7">
                    <p className="text-sm font-medium text-slate-600">Internship Certificate Processing & Issuance</p>
                    <div className="mt-3 flex items-end gap-2">
                      <span className="pb-1 text-xl font-bold text-[#8b6b2f]">₹</span>
                      <span className="text-5xl font-black tracking-tight text-[#142d4e]">{CERTIFICATE_FEE.toLocaleString("en-IN")}</span>
                      <span className="pb-2 text-xs font-semibold text-slate-500">INR</span>
                    </div>
                    <div className="my-6 border-t border-dashed border-[#d9c28e]" />
                    <ul className="space-y-3 text-sm text-slate-700">
                      <li className="flex gap-3"><span className="font-bold text-emerald-700">✓</span> Application record linked to payment</li>
                      <li className="flex gap-3"><span className="font-bold text-emerald-700">✓</span> Secure Razorpay checkout</li>
                      <li className="flex gap-3"><span className="font-bold text-emerald-700">✓</span> Online payment verification</li>
                      <li className="flex gap-3"><span className="font-bold text-emerald-700">✓</span> Certificate processing after verification</li>
                    </ul>
                    <button
                      onClick={startPayment}
                      disabled={processing || !application}
                      className="mt-7 flex w-full items-center justify-center rounded-xl bg-[#142d4e] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#142d4e]/15 transition hover:bg-[#1c426f] focus:outline-none focus:ring-4 focus:ring-[#142d4e]/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {processing ? "Please wait..." : `Proceed to Secure Payment · ₹${CERTIFICATE_FEE.toLocaleString("en-IN")}`}
                    </button>
                    <p className="mt-4 text-center text-[11px] leading-5 text-slate-500">
                      Do not refresh or close the payment window while a transaction is in progress.
                    </p>
                  </div>
                </aside>
              </div>
            ) : (
              !error && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
                  Application details could not be displayed. Please contact AJFT support.
                </div>
              )
            )}
          </div>
        </section>

        <footer className="mt-6 flex flex-col items-center justify-between gap-2 px-2 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} Anand Jivan Foundation Trust. All rights reserved.</p>
          <p>Payment processing powered by Razorpay.</p>
        </footer>
      </div>
    </main>
  );
}

export default function CertificatePaymentPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
          <div className="rounded-2xl border border-slate-200 bg-white px-8 py-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-600">Loading certificate payment portal...</p>
          </div>
        </main>
      }
    >
      <CertificatePaymentContent />
    </Suspense>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-slate-800">{value || "—"}</p>
    </div>
  );
}
