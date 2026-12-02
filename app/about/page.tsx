"use client";

import Image from "next/image";
import { useEffect } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";

/* ==========================================================
   STATIC TRUST INFORMATION
   ========================================================== */

const TRUST = {
  name: "Anand Jivan Foundation Trust",
  shortName: "AJFT",
  darpan: "BR/2023/0343963",
  pan: "AAJTA9323K",
  phone: "+91 9155751363",
  email: "info@ajftrust.org",
  address:
    "MABBI BELAUNA, POST - LALSHAHPUR, PANCHAYAT - SHAHBAJPUR, DARBHANGA, BIHAR - 846005, INDIA",
};

/* ==========================================================
   AREAS OF WORK
   ========================================================== */

const areasOfWork = [
  {
    number: "01",
    title: "Education",
    text: "Supporting meaningful learning opportunities and stronger educational environments.",
  },
  {
    number: "02",
    title: "Community Development",
    text: "Contributing to initiatives that strengthen local communities and social infrastructure.",
  },
  {
    number: "03",
    title: "Health & Well-being",
    text: "Supporting activities that promote health, dignity and community well-being.",
  },
  {
    number: "04",
    title: "Social Support",
    text: "Working towards practical assistance and support for people and communities.",
  },
  {
    number: "05",
    title: "Empowerment",
    text: "Encouraging participation, opportunity and greater community capacity.",
  },
  {
    number: "06",
    title: "Basic Infrastructure",
    text: "Supporting useful infrastructure and facilities where community needs are identified.",
  },
];

/* ==========================================================
   VALUES
   ========================================================== */

const values = [
  {
    icon: Heart,
    title: "Compassion",
    text: "We believe service begins with empathy, dignity and care.",
  },
  {
    icon: ShieldCheck,
    title: "Integrity",
    text: "We value responsible conduct, accountability and transparency.",
  },
  {
    icon: Users,
    title: "Participation",
    text: "We encourage collaboration with communities and partners.",
  },
  {
    icon: Target,
    title: "Purpose",
    text: "We focus our efforts on meaningful and practical outcomes.",
  },
];

/* ==========================================================
   PAGE
   ========================================================== */

export default function AboutPage() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    document.documentElement.classList.add("ajft-motion-ready");
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -45px 0px" },
    );

    targets.forEach((element, index) => {
      if (element.dataset.reveal === "card") {
        element.style.setProperty("--reveal-delay", `${(index % 4) * 90}ms`);
      }
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("ajft-motion-ready");
    };
  }, []);

  return (
    <main className="overflow-hidden bg-[#F4F1EA] text-[#202D2B]">
      {/* HERO */}
      <section data-reveal="section" className="relative isolate min-h-[510px] overflow-hidden bg-[#173B35] text-white lg:min-h-[590px]">
        <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#fff_0.7px,transparent_0.7px)] [background-size:17px_17px]" />
        <div className="absolute -right-32 -top-40 h-[560px] w-[560px] rounded-full border border-[#D6B875]/25" />
        <div className="absolute -right-12 -top-20 h-[400px] w-[400px] rounded-full border border-[#D6B875]/20" />
        <div className="absolute -bottom-48 left-[34%] h-[420px] w-[420px] rounded-full bg-[#D6B875]/10 blur-3xl" />

        <div className="relative mx-auto grid min-h-[510px] max-w-[1440px] items-center gap-10 px-6 py-16 sm:px-10 lg:min-h-[590px] lg:grid-cols-[1.05fr_.95fr] lg:px-16 lg:py-20">
          <div data-reveal="card" className="relative z-10 max-w-3xl">
            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-full border border-[#D6B875]/60 bg-[#D6B875] text-[#173B35] shadow-[0_12px_35px_rgba(0,0,0,.18)]">
              <Heart size={25} fill="currentColor" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.34em] text-[#E7CC91] sm:text-xs">
              {TRUST.name}
            </p>
            <h1 className="mt-5 max-w-2xl font-serif text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-[#FFFDF7] sm:text-6xl lg:text-7xl">
              About Our Trust
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              Building stronger communities through compassion,
              responsible service and meaningful opportunities.
            </p>
            <div className="mt-10 flex items-center gap-4">
              <span className="h-px w-14 bg-[#D6B875]" />
              <span className="h-2 w-2 rounded-full bg-[#D6B875]" />
              <span className="h-px w-14 bg-[#D6B875]/40" />
            </div>
          </div>

          <div data-reveal="card" className="relative mx-auto hidden h-[390px] w-full max-w-[520px] lg:block">
            <div className="absolute right-5 top-2 h-[350px] w-[350px] rounded-full border border-[#D6B875]/45" />
            <div className="absolute right-14 top-11 h-[270px] w-[270px] rounded-full border border-white/20" />
            <div className="absolute right-[105px] top-[102px] flex h-[190px] w-[190px] items-center justify-center rounded-full bg-[#D6B875] text-[#173B35] shadow-[0_30px_80px_rgba(0,0,0,.22)]">
              <Heart size={76} strokeWidth={1.1} fill="currentColor" />
            </div>
            <div className="absolute bottom-2 left-0 h-24 w-24 rounded-full border border-[#D6B875]/40" />
            <div className="absolute bottom-12 left-12 h-3 w-3 rounded-full bg-[#D6B875]" />
          </div>
        </div>
      </section>

      {/* TRUST INFORMATION */}
      <section data-reveal="section" className="relative z-10 border-b border-[#DCD8CE] bg-[#FBFAF6]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-[#E4E0D7] px-6 sm:grid-cols-4 sm:divide-y-0 sm:px-10 lg:px-16">
          <TrustMeta label="DARPAN ID" value={TRUST.darpan} />
          <TrustMeta label="PAN" value={TRUST.pan} />
          <TrustMeta label="PHONE" value={TRUST.phone} />
          <TrustMeta label="EMAIL" value={TRUST.email} />
        </div>
      </section>

      {/* WHO WE ARE */}
      <section data-reveal="section" className="px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-32">
        <div className="mx-auto grid max-w-[1280px] gap-14 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:gap-24">
          <div>
            <SectionEyebrow>Who We Are</SectionEyebrow>
            <h2 className="mt-5 max-w-3xl font-serif text-4xl font-semibold leading-[1.1] tracking-[-0.035em] text-[#173B35] sm:text-5xl lg:text-[3.65rem]">
              Service with purpose.
              <br />
              <span className="text-[#B77C4B]">Action with responsibility.</span>
            </h2>
            <div className="mt-8 max-w-2xl space-y-5 text-sm leading-8 text-[#66716B] sm:text-[15px]">
              <p>
                Anand Jivan Foundation Trust is a social
                organisation committed to meaningful
                charitable and community development
                initiatives.
              </p>
              <p>
                The Trust seeks to contribute towards
                communities through practical initiatives,
                partnerships, participation and responsible
                service.
              </p>
              <p>
                Our work is guided by the belief that
                sustainable social progress grows through
                compassion, opportunity and collective action.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/about/vision-mission"
                className="group inline-flex min-h-12 items-center gap-3 bg-[#173B35] px-6 text-xs font-bold text-white transition hover:bg-[#28594F]"
              >
                Vision & Mission
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/governance"
                className="group inline-flex min-h-12 items-center gap-3 border border-[#B9B8AC] px-6 text-xs font-bold text-[#173B35] transition hover:border-[#173B35] hover:bg-white"
              >
                Our Governance
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div data-reveal="card" className="relative border-l-[5px] border-[#B77C4B] bg-[#E9E4D8] px-7 py-9 sm:px-10 sm:py-12 lg:ml-5">
            <div className="absolute -right-3 -top-3 h-16 w-16 border-r border-t border-[#B77C4B]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#A66E42]">
              Our Approach
            </p>
            <h3 className="mt-5 font-serif text-4xl font-semibold tracking-tight text-[#173B35] sm:text-5xl">
              People first.
            </h3>
            <p className="mt-5 text-sm leading-7 text-[#69736C]">
              We aim to understand community needs and
              support initiatives that can create practical
              value for people and communities.
            </p>
            <div className="mt-8 space-y-0">
              {[
                "Community-focused work",
                "Responsible use of resources",
                "Collaboration and participation",
                "Meaningful social outcomes",
              ].map((item) => (
                <div data-reveal="card" key={item} className="flex items-center gap-3 border-b border-[#D3CDBF] py-4 last:border-0">
                  <CheckCircle2 size={17} className="shrink-0 text-[#A66E42]" />
                  <span className="text-xs font-semibold text-[#344B43] sm:text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LEADERSHIP */}
      <section data-reveal="section" className="bg-[#E8E4D9] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 flex flex-col gap-4 border-b border-[#CFC9BB] pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionEyebrow>Leadership</SectionEyebrow>
              <h2 className="mt-4 font-serif text-4xl font-semibold tracking-[-0.03em] text-[#173B35] sm:text-5xl">
                Managing Trustee & CEO
              </h2>
            </div>
            <div className="h-1 w-20 bg-[#B77C4B]" />
          </div>

          <div data-reveal="card" className="grid overflow-hidden bg-[#FBFAF6] shadow-[0_25px_70px_rgba(37,48,42,.10)] lg:grid-cols-[.82fr_1.18fr]">
            <div className="relative min-h-[430px] overflow-hidden bg-[#D3D8CF] sm:min-h-[560px]">
              <Image
                src="/images/guddu-kumar.jpg"
                alt="Mr. Guddu Kumar - Managing Trustee & CEO"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center transition duration-700 hover:scale-[1.025]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102D26]/90 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 p-7 sm:p-9">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E7CC91]">
                  Anand Jivan Foundation Trust
                </p>
                <h3 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-4xl">
                  Mr. Guddu Kumar
                </h3>
                <p className="mt-2 text-sm font-semibold text-white/75">
                  Managing Trustee & CEO
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-center px-7 py-10 sm:px-10 sm:py-14 lg:px-14">
              <div className="flex flex-wrap gap-2">
                <span className="border border-[#C7D8D0] bg-[#EAF0E9] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#315C4D]">
                  Trust Leadership
                </span>
                <span className="border border-[#E3CDB9] bg-[#F7EDE3] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#A66E42]">
                  Managing Trustee & CEO
                </span>
              </div>
              <h3 className="mt-7 font-serif text-4xl font-semibold tracking-tight text-[#173B35] sm:text-5xl">
                Leading with purpose.
              </h3>
              <div className="mt-6 max-w-2xl space-y-5 text-sm leading-8 text-[#66716B] sm:text-[15px]">
                <p>
                  Mr. Guddu Kumar serves as the Managing
                  Trustee & CEO of Anand Jivan Foundation
                  Trust and supports the organisation&apos;s
                  administration, governance and
                  community-focused activities.
                </p>
                <p>
                  His role includes supporting responsible
                  organisational development, partnerships,
                  programme direction and community
                  engagement.
                </p>
              </div>

              <div className="mt-9 grid gap-3 sm:grid-cols-2">
                <a href="tel:+919155751363" className="group flex min-w-0 items-center gap-3 border border-[#DEDCCF] p-4 transition hover:border-[#315C4D] hover:bg-[#F4F3EC]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#E5ECE4] text-[#315C4D]"><Phone size={18} /></span>
                  <span className="min-w-0">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-[#92988E]">Phone</span>
                    <span className="mt-1 block truncate text-xs font-bold text-[#173B35]">{TRUST.phone}</span>
                  </span>
                </a>
                <a href="mailto:guddusirg1@gmail.com" className="group flex min-w-0 items-center gap-3 border border-[#DEDCCF] p-4 transition hover:border-[#B77C4B] hover:bg-[#F4F3EC]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5E9DD] text-[#A66E42]"><Mail size={18} /></span>
                  <span className="min-w-0">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-[#92988E]">Direct Email</span>
                    <span className="mt-1 block truncate text-xs font-bold text-[#173B35]">guddusirg1@gmail.com</span>
                  </span>
                </a>
              </div>
              <div className="mt-8 border-t border-[#E1DED4] pt-6">
                <Link href="/governance/team" className="group inline-flex items-center gap-2 text-xs font-bold text-[#315C4D] transition hover:text-[#A66E42]">
                  View Leadership & Team
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section data-reveal="section" className="px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-12 max-w-2xl">
            <SectionEyebrow>What Guides Us</SectionEyebrow>
            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-[-0.03em] text-[#173B35] sm:text-5xl">
              Our Core Values
            </h2>
          </div>
          <div className="grid gap-px border border-[#D8D4C9] bg-[#D8D4C9] sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }, index) => (
              <div data-reveal="card" key={title} className="group relative min-h-[250px] bg-[#FBFAF6] p-7 transition duration-300 hover:bg-[#E9E4D8] sm:p-8">
                <span className="absolute right-7 top-7 font-serif text-3xl text-[#D5D0C4]">0{index + 1}</span>
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C7D4C8] text-[#315C4D] transition group-hover:border-[#315C4D] group-hover:bg-[#315C4D] group-hover:text-white">
                  <Icon size={22} strokeWidth={1.7} />
                </div>
                <h3 className="mt-7 text-base font-bold text-[#173B35]">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#758078]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AREAS OF WORK */}
      <section data-reveal="section" className="bg-[#173B35] px-6 py-20 text-white sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[.72fr_1.28fr] lg:items-start lg:gap-20">
          <div className="lg:sticky lg:top-24">
            <SectionEyebrow light>Areas of Work</SectionEyebrow>
            <h2 className="mt-5 font-serif text-4xl font-semibold tracking-[-0.03em] text-[#FFFDF7] sm:text-5xl">
              Where we focus
            </h2>
            <p className="mt-6 max-w-md text-sm leading-8 text-white/60">
              Our activities may respond to identified
              community needs and available resources.
            </p>
            <Link href="/programs" className="group mt-9 inline-flex min-h-12 items-center gap-3 border border-[#D6B875] px-6 text-xs font-bold text-[#E7CC91] transition hover:bg-[#D6B875] hover:text-[#173B35]">
              Explore Programs
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="grid gap-0 sm:grid-cols-2">
            {areasOfWork.map((area) => (
              <div data-reveal="card" key={area.number} className="group border-b border-white/15 py-7 sm:px-6 sm:py-8 [&:nth-child(odd)]:sm:border-r [&:nth-child(odd)]:sm:pl-0 [&:nth-child(even)]:sm:pr-0">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl text-[#D6B875]">{area.number}</span>
                  <ArrowRight size={17} className="text-white/35 transition group-hover:translate-x-1 group-hover:text-[#D6B875]" />
                </div>
                <h3 className="mt-5 text-base font-bold text-white">{area.title}</h3>
                <p className="mt-3 max-w-sm text-xs leading-6 text-white/55">{area.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REGISTRATION */}
      <section data-reveal="section" className="px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10">
            <SectionEyebrow>Registration</SectionEyebrow>
            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-[-0.03em] text-[#173B35] sm:text-5xl">
              Trust Information
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div data-reveal="card" className="relative overflow-hidden bg-[#B77C4B] p-8 text-white sm:p-10">
              <div className="absolute -bottom-16 -right-16 h-64 w-64 rounded-full border border-white/25" />
              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40"><MapPin size={21} /></div>
                <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.25em] text-white/75">Registered Office</p>
                <h3 className="mt-3 max-w-md font-serif text-3xl font-semibold leading-tight">{TRUST.name}</h3>
                <p className="mt-5 max-w-lg text-sm leading-7 text-white/80">{TRUST.address}</p>
                <a href="tel:+919155751363" className="mt-7 inline-flex items-center gap-3 border border-white/40 px-4 py-3 text-xs font-bold transition hover:bg-white hover:text-[#A66E42]">
                  <Phone size={15} />
                  {TRUST.phone}
                </a>
              </div>
            </div>

            <div data-reveal="card" className="border border-[#D8D4C9] bg-[#FBFAF6] p-8 sm:p-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A66E42]">Registration Details</p>
              <h3 className="mt-3 font-serif text-3xl font-semibold text-[#173B35]">Trust Information</h3>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <InfoBox label="DARPAN ID" value={TRUST.darpan} />
                <InfoBox label="PAN" value={TRUST.pan} />
                <InfoBox label="Phone" value={TRUST.phone} />
                <InfoBox label="Email" value={TRUST.email} />
              </div>
              <Link href="/transparency" className="group mt-7 inline-flex items-center gap-2 text-xs font-bold text-[#315C4D] transition hover:text-[#A66E42]">
                View Transparency
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK NAVIGATION */}
      <section data-reveal="section" className="border-y border-[#D8D4C9] bg-[#E9E4D8] px-6 py-14 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickLink href="/about/vision-mission" title="Vision & Mission" />
            <QuickLink href="/governance" title="Governance" />
            <QuickLink href="/governance/team" title="Our Team" />
            <QuickLink href="/programs" title="Our Programs" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section data-reveal="section" className="relative overflow-hidden bg-[#FBFAF6] px-6 py-20 text-center sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="absolute left-1/2 top-0 h-px w-40 -translate-x-1/2 bg-[#B77C4B]" />
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E9E4D8] text-[#A66E42]"><Heart size={22} fill="currentColor" /></div>
          <h2 className="mt-7 font-serif text-4xl font-semibold leading-tight tracking-[-0.03em] text-[#173B35] sm:text-5xl">
            Be part of meaningful change.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#758078]">
            Learn more about our work or support our
            community-focused initiatives.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/programs" className="group inline-flex min-h-12 items-center justify-center gap-3 bg-[#173B35] px-7 text-xs font-bold text-white transition hover:bg-[#28594F]">
              Explore Our Work
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/donate" className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#B77C4B] px-7 text-xs font-bold text-white transition hover:bg-[#9F683D]">
              Support Our Work
              <Heart size={14} fill="currentColor" />
            </Link>
            <Link href="/contact" className="inline-flex min-h-12 items-center justify-center border border-[#B9B8AC] bg-transparent px-7 text-xs font-bold text-[#173B35] transition hover:border-[#173B35] hover:bg-[#F1EEE6]">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      <style jsx global>{`
        html.ajft-motion-ready [data-reveal="section"],
        html.ajft-motion-ready [data-reveal="card"] {
          opacity: 0;
          transform: translate3d(0, 34px, 0);
          transition: opacity 850ms cubic-bezier(.2,.7,.2,1),
                      transform 850ms cubic-bezier(.2,.7,.2,1);
          transition-delay: var(--reveal-delay, 0ms);
          will-change: opacity, transform;
        }
        html.ajft-motion-ready [data-reveal="section"].is-visible,
        html.ajft-motion-ready [data-reveal="card"].is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
        [data-reveal="card"] { transition-property: transform, box-shadow, background-color, opacity; }
        main > section:first-child::before {
          content: "";
          position: absolute;
          inset: -40% -20%;
          pointer-events: none;
          background: linear-gradient(115deg, transparent 38%, rgba(231,204,145,.08) 50%, transparent 62%);
          transform: translateX(-65%);
          animation: ajft-shimmer 12s ease-in-out infinite;
        }
        main > section:first-child > div > div:last-child > div:first-child,
        main > section:first-child > div > div:last-child > div:nth-child(2) {
          animation: ajft-orbit 28s linear infinite;
          transform-origin: center;
        }
        main > section:first-child > div > div:last-child > div:nth-child(2) { animation-direction: reverse; animation-duration: 22s; }
        main > section:first-child > div > div:last-child > div:nth-child(3) {
          animation: ajft-float 5s ease-in-out infinite;
        }
        @keyframes ajft-shimmer {
          0%, 20% { transform: translateX(-65%); }
          75%, 100% { transform: translateX(65%); }
        }
        @keyframes ajft-orbit { to { rotate: 360deg; } }
        @keyframes ajft-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -12px; } }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; transition-duration: .01ms !important; }
        }
      `}</style>
    </main>
  );
}

/* ==========================================================
   SECTION EYEBROW
   ========================================================== */

function SectionEyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`text-[10px] font-bold uppercase tracking-[0.28em] ${light ? "text-[#E7CC91]" : "text-[#A66E42]"}`}>
      {children}
    </p>
  );
}

/* ==========================================================
   TRUST META
   ========================================================== */

function TrustMeta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 px-4 py-5 first:pl-0 sm:px-6 sm:py-6">
      <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#9A9A8F]">{label}</p>
      <p className="mt-2 break-words text-[10px] font-bold text-[#173B35] sm:text-xs">{value}</p>
    </div>
  );
}

/* ==========================================================
   INFO BOX
   ========================================================== */

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-[#D8D4C9] py-3">
      <p className="text-[8px] font-bold uppercase tracking-[0.17em] text-[#92988E]">{label}</p>
      <p className="mt-2 break-words text-xs font-bold leading-5 text-[#173B35]">{value}</p>
    </div>
  );
}

/* ==========================================================
   QUICK LINK
   ========================================================== */

function QuickLink({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href} className="group flex min-h-[68px] items-center justify-between gap-4 border-b border-[#CFC9BB] px-2 py-4 transition hover:border-[#A66E42]">
      <span className="text-xs font-bold text-[#173B35]">{title}</span>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#CFC9BB] text-[#315C4D] transition group-hover:border-[#173B35] group-hover:bg-[#173B35] group-hover:text-white">
        <ArrowRight size={15} />
      </span>
    </Link>
  );
}
