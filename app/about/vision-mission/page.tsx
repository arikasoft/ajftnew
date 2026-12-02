 "use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Heart,
  ShieldCheck,
  Target,
  Users,
  Sparkles,
} from "lucide-react";

/* ==========================================================
   AJFT — PERMANENT / STATIC MISSION
   All original page content is intentionally preserved.
========================================================== */

const TRUST_MISSION = Object.freeze({
  title: "Our Mission",
  description:
    "To contribute towards social and community development through purposeful charitable initiatives, partnerships and responsible service.",
  points: Object.freeze([
    "Identify meaningful community needs and respond through purposeful initiatives.",
    "Support education, development, well-being and social opportunities.",
    "Work collaboratively with communities, volunteers and partners.",
    "Encourage responsible and sustainable approaches to social development.",
  ]),
});

const TRUST_VISION = Object.freeze({
  title: "Our Vision",
  description:
    "To support the development of stronger, inclusive and empowered communities where people have greater opportunities to build a better future.",
  points: Object.freeze([
    "Stronger and more inclusive communities.",
    "Greater opportunities for individuals and families.",
    "Communities empowered to participate in their own development.",
    "A future built around dignity, opportunity and shared responsibility.",
  ]),
});

const VALUES = [
  {
    icon: Heart,
    title: "Compassion",
    text: "Serving people with dignity, empathy and care.",
  },
  {
    icon: ShieldCheck,
    title: "Integrity",
    text: "Maintaining responsible and transparent practices.",
  },
  {
    icon: Users,
    title: "Participation",
    text: "Working together with communities and partners.",
  },
  {
    icon: Target,
    title: "Purpose",
    text: "Focusing efforts on meaningful social outcomes.",
  },
] as const;

export default function VisionMissionPage() {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -45px 0px" }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="ajft-vm min-h-screen overflow-hidden text-[#202A36]">
      <style jsx global>{`
        .ajft-vm {
          --ink: #202a36;
          --muted: #697583;
          --plum: #4d315f;
          --plum-deep: #2d1e3b;
          --copper: #bd7655;
          --gold: #c9a66b;
          --paper: #f7f3ed;
          --line: rgba(63, 49, 69, 0.12);
          background: var(--paper);
        }
        .ajft-vm .vm-serif { font-family: Georgia, "Times New Roman", serif; }
        .ajft-vm [data-reveal] {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1);
          transition-delay: var(--reveal-delay, 0ms);
        }
        .ajft-vm [data-reveal].is-visible { opacity: 1; transform: translateY(0); }
        .ajft-vm .vm-orb { animation: vm-float 9s ease-in-out infinite; }
        .ajft-vm .vm-orb-two { animation: vm-float 11s ease-in-out infinite reverse; }
        .ajft-vm .vm-shimmer {
          background: linear-gradient(110deg, transparent 25%, rgba(255,255,255,.14) 45%, transparent 65%);
          background-size: 220% 100%;
          animation: vm-shine 7s ease-in-out infinite;
        }
        .ajft-vm .vm-card {
          transition: transform .45s cubic-bezier(.2,.7,.2,1), box-shadow .45s ease, border-color .45s ease;
        }
        .ajft-vm .vm-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 24px 55px rgba(45,30,59,.13);
          border-color: rgba(189,118,85,.45);
        }
        .ajft-vm .vm-link { transition: transform .25s ease, background .25s ease, box-shadow .25s ease; }
        .ajft-vm .vm-link:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(20,15,28,.16); }
        @keyframes vm-float { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(0,-18px,0); } }
        @keyframes vm-shine { 0%,65%,100% { background-position: 120% 0; } 35% { background-position: -120% 0; } }
        @media (prefers-reduced-motion: reduce) {
          .ajft-vm *, .ajft-vm *::before, .ajft-vm *::after {
            animation-duration: .01ms !important; animation-iteration-count: 1 !important;
            scroll-behavior: auto !important; transition-duration: .01ms !important;
          }
          .ajft-vm [data-reveal] { opacity: 1; transform: none; }
        }
      `}</style>

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#2D1E3B] px-5 pb-20 pt-16 text-white sm:pb-24 sm:pt-20 lg:pb-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_15%,rgba(189,118,85,.30),transparent_34%),radial-gradient(ellipse_at_85%_85%,rgba(201,166,107,.18),transparent_32%),linear-gradient(125deg,#2D1E3B_0%,#493052_55%,#263846_100%)]" />
        <div className="vm-orb absolute -left-20 top-12 -z-10 h-64 w-64 rounded-full border border-white/10 bg-white/[0.025] blur-[1px]" />
        <div className="vm-orb-two absolute -right-16 bottom-0 -z-10 h-80 w-80 rounded-full border border-[#C9A66B]/20 bg-[#C9A66B]/[0.05]" />
        <div className="vm-shimmer pointer-events-none absolute inset-0 -z-10 opacity-50" />
        <div className="relative mx-auto max-w-6xl">
          <div className="grid items-end gap-10 lg:grid-cols-[1.2fr_.8fr]">
            <div data-reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D9BC8C]/35 bg-white/[0.07] px-4 py-2 text-[10px] font-semibold uppercase tracking-[.22em] text-[#E5C99A]">
                <Sparkles size={13} /> Anand Jivan Foundation Trust
              </div>
              <h1 className="vm-serif mt-7 max-w-3xl text-5xl font-medium leading-[1.04] tracking-[-.035em] text-white sm:text-6xl lg:text-7xl">
                Vision <span className="font-normal italic text-[#D9B887]">&</span> Mission
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
                Our direction, purpose and commitment towards meaningful community development.
              </p>
              <div className="mt-9 h-px w-28 bg-gradient-to-r from-[#D9B887] to-transparent" />
            </div>
            <div data-reveal style={{ "--reveal-delay": "140ms" } as React.CSSProperties} className="relative hidden lg:block">
              <div className="ml-auto max-w-sm rounded-[2rem] border border-white/15 bg-white/[0.07] p-7 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between text-[#E2C99F]">
                  <Eye size={24} strokeWidth={1.4} />
                  <span className="text-[9px] uppercase tracking-[.25em]">Our direction</span>
                </div>
                <p className="vm-serif mt-12 text-3xl leading-snug text-white">
                  Purpose that guides our work.
                </p>
                <p className="mt-4 text-xs leading-6 text-white/55">
                  A clear direction. A responsible approach. A shared commitment.
                </p>
                <div className="mt-8 flex gap-2">
                  <span className="h-1 w-12 rounded-full bg-[#C9A66B]" />
                  <span className="h-1 w-5 rounded-full bg-white/25" />
                  <span className="h-1 w-5 rounded-full bg-white/25" />
                </div>
              </div>
              <div className="absolute -bottom-7 -left-5 h-20 w-20 rounded-full border border-[#C9A66B]/40" />
            </div>
          </div>
        </div>
      </section>

      {/* TRUST INFORMATION */}
      <section className="relative z-10 -mt-7 px-4 sm:px-5">
        <div data-reveal className="mx-auto grid max-w-6xl gap-px overflow-hidden rounded-2xl border border-white/70 bg-[#E7DED2] shadow-[0_18px_50px_rgba(45,30,59,.09)] sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["DARPAN ID", "BR/2023/0343963"],
            ["PAN", "AAJTA9323K"],
            ["PHONE", "+91 9155751363"],
            ["EMAIL", "info@ajftrust.org"],
          ].map(([label, value]) => (
            <div key={label} className="bg-[#FFFCF8] px-5 py-4 text-center sm:text-left">
              <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#A17A57]">{label}</p>
              <p className="mt-1.5 break-words text-xs font-semibold tracking-wide text-[#34283D]">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="px-5 py-16 sm:py-20">
        <div data-reveal className="mx-auto max-w-3xl text-center">
          <p className="text-[10px] font-bold uppercase tracking-[.28em] text-[#B66E50]">Our Direction</p>
          <h2 className="vm-serif mt-4 text-3xl font-medium tracking-tight text-[#30233B] sm:text-4xl">
            Purpose that guides our work
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#697583]">
            Our vision describes the future we aspire to contribute towards, while our mission guides the practical work and partnerships through which we seek to create positive change.
          </p>
          <div className="mx-auto mt-7 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-[#C9A66B]" />
            <span className="h-2 w-2 rotate-45 bg-[#B66E50]" />
            <span className="h-px w-12 bg-[#C9A66B]" />
          </div>
        </div>
      </section>

      {/* MISSION & VISION */}
      <section className="px-5 pb-16 sm:pb-20">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
          <article data-reveal className="vm-card overflow-hidden rounded-[2rem] border border-[#E9DED3] bg-[#FFFCF8] shadow-[0_15px_45px_rgba(45,30,59,.07)]">
            <div className="relative isolate overflow-hidden bg-[#A95F49] px-7 py-9 text-white sm:px-9 sm:py-11">
              <div className="absolute -right-12 -top-16 -z-10 h-56 w-56 rounded-full border border-white/15" />
              <div className="absolute -right-4 -top-8 -z-10 h-40 w-40 rounded-full bg-white/[0.06]" />
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
                <Target size={25} strokeWidth={1.5} />
              </div>
              <p className="mt-8 text-[9px] font-bold uppercase tracking-[.25em] text-white/65">What We Do</p>
              <h2 className="vm-serif mt-2 text-3xl font-medium">{TRUST_MISSION.title}</h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-white/80">{TRUST_MISSION.description}</p>
            </div>
            <div className="p-7 sm:p-9">
              <p className="text-[9px] font-bold uppercase tracking-[.22em] text-[#B66E50]">Mission in Action</p>
              <div className="mt-6 space-y-5">
                {TRUST_MISSION.points.map((point, index) => (
                  <div key={point} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4E9E2] text-[10px] font-bold text-[#9F5D49]">{String(index + 1).padStart(2, "0")}</span>
                    <p className="pt-1 text-sm leading-6 text-[#687482]">{point}</p>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article data-reveal style={{ "--reveal-delay": "130ms" } as React.CSSProperties} className="vm-card overflow-hidden rounded-[2rem] border border-[#E9DED3] bg-[#FFFCF8] shadow-[0_15px_45px_rgba(45,30,59,.07)]">
            <div className="relative isolate overflow-hidden bg-[#405D59] px-7 py-9 text-white sm:px-9 sm:py-11">
              <div className="absolute -right-12 -top-16 -z-10 h-56 w-56 rounded-full border border-white/15" />
              <div className="absolute -right-4 -top-8 -z-10 h-40 w-40 rounded-full bg-white/[0.06]" />
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-[#C9A66B] text-[#2D3E3A]">
                <Eye size={25} strokeWidth={1.5} />
              </div>
              <p className="mt-8 text-[9px] font-bold uppercase tracking-[.25em] text-[#E7D5B3]">What We Aspire</p>
              <h2 className="vm-serif mt-2 text-3xl font-medium">{TRUST_VISION.title}</h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-white/80">{TRUST_VISION.description}</p>
            </div>
            <div className="p-7 sm:p-9">
              <p className="text-[9px] font-bold uppercase tracking-[.22em] text-[#8B7250]">Vision for the Future</p>
              <div className="mt-6 space-y-5">
                {TRUST_VISION.points.map((point, index) => (
                  <div key={point} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8EFEB] text-[10px] font-bold text-[#405D59]">{String(index + 1).padStart(2, "0")}</span>
                    <p className="pt-1 text-sm leading-6 text-[#687482]">{point}</p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* PERMANENT INFORMATION NOTICE */}
      <section className="px-5 pb-16">
        <div data-reveal className="mx-auto flex max-w-6xl items-start gap-4 rounded-2xl border border-[#DCD5C9] bg-[#EEE9DF] p-5 sm:p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#405D59] text-white">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#3D514C]">Official Trust Information</p>
            <p className="mt-2 text-xs leading-6 text-[#697583]">
              The Mission and Vision displayed on this page are maintained as fixed website content and are not connected to the Trust&apos;s database, administration panel or public editing system.
            </p>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="relative overflow-hidden bg-[#EAE4DA] px-5 py-16 sm:py-20">
        <div className="absolute -right-24 top-0 h-72 w-72 rounded-full border border-[#BDAA91]/30" />
        <div className="absolute -right-12 top-12 h-48 w-48 rounded-full border border-[#BDAA91]/25" />
        <div className="relative mx-auto max-w-6xl">
          <div data-reveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.28em] text-[#A7654E]">Our Foundation</p>
              <h2 className="vm-serif mt-3 text-3xl font-medium text-[#30233B] sm:text-4xl">Values Behind Our Work</h2>
            </div>
            <p className="max-w-xs text-xs leading-6 text-[#72756F]">The principles that shape our approach and guide our work.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }, index) => (
              <article key={title} data-reveal style={{ "--reveal-delay": `${index * 100}ms` } as React.CSSProperties} className="vm-card rounded-[1.6rem] border border-[#D9D0C3] bg-[#FFFCF8] p-6 shadow-[0_8px_25px_rgba(45,30,59,.04)]">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEE4DA] text-[#A7654E]">
                  <Icon size={21} strokeWidth={1.6} />
                </div>
                <h3 className="vm-serif mt-7 text-xl font-medium text-[#30233B]">{title}</h3>
                <p className="mt-3 text-xs leading-6 text-[#727B80]">{text}</p>
                <div className="mt-6 h-px w-10 bg-[#C9A66B]" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* COMMITMENT */}
      <section className="relative isolate overflow-hidden bg-[#30243A] px-5 py-20 text-center text-white sm:py-24">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_120%,rgba(189,118,85,.30),transparent_55%),linear-gradient(120deg,#30243A,#405D59)]" />
        <div className="vm-orb absolute -left-16 top-0 -z-10 h-52 w-52 rounded-full border border-white/10" />
        <div className="vm-orb-two absolute -right-16 bottom-0 -z-10 h-64 w-64 rounded-full border border-[#C9A66B]/20" />
        <div data-reveal className="mx-auto max-w-4xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C9A66B] text-[#30243A] shadow-lg shadow-black/20">
            <Heart size={23} fill="currentColor" />
          </div>
          <p className="mt-6 text-[10px] font-bold uppercase tracking-[.28em] text-[#E4C99B]">Our Commitment</p>
          <h2 className="vm-serif mt-4 text-3xl font-medium tracking-tight sm:text-5xl">Turning purpose into action.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/65">
            We seek to work responsibly with communities, supporters and partners so that our efforts contribute towards practical and meaningful social outcomes.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/about" className="vm-link inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 text-xs font-semibold text-white hover:bg-white/15">
              About Our Trust <ArrowRight size={14} />
            </Link>
            <Link href="/programs" className="vm-link inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#C9A66B] px-6 text-xs font-bold text-[#30243A] hover:bg-[#D9BC8C]">
              Explore Our Work <ArrowRight size={14} />
            </Link>
            <Link href="/donate" className="vm-link inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#F7F3ED] px-6 text-xs font-bold text-[#30243A] hover:bg-white">
              Support Our Work <Heart size={14} fill="currentColor" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
