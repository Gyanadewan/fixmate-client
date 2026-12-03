
 "use client"

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  FiUserPlus,
  FiSearch,
  FiCalendar,
  FiTool,
  FiArrowRight,
  FiCheckCircle,
  FiShield,
  FiClock,
} from "react-icons/fi";
 
const steps = [
  {
    number: "01",
    icon: FiUserPlus,
    title: "Create Account",
    description:
      "Join FixMate in under a minute and get access to reliable repair services.",
    tag: "Free sign up",
  },
  {
    number: "02",
    icon: FiSearch,
    title: "Find a Service",
    description:
      "Browse services and compare verified technicians by rating and price.",
    tag: "Verified experts",
  },
  {
    number: "03",
    icon: FiCalendar,
    title: "Book a Service",
    description:
      "Pick a time, describe the problem and send your booking request.",
    tag: "Choose your time",
  },
  {
    number: "04",
    icon: FiTool,
    title: "Get It Fixed",
    description:
      "Your technician arrives, fixes the issue and you rate the service.",
    tag: "Quality assured",
  },
];
 
/* Fires once when the section scrolls into view */
function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
 
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
 
  return [ref, inView];
}
 
export default function HowItWorks() {
  const [ref, inView] = useInView();
 
  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-slate-50 px-5 py-20 sm:py-28"
    >
      {/* Component-scoped animations */}
      <style>{`
        @keyframes fm-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        @keyframes fm-ping-ring { 0% { transform: scale(1); opacity: .5 } 100% { transform: scale(1.7); opacity: 0 } }
        @keyframes fm-shine { 0% { transform: translateX(-120%) skewX(-20deg) } 100% { transform: translateX(260%) skewX(-20deg) } }
        @keyframes fm-line { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        .fm-float { animation: fm-float 7s ease-in-out infinite }
        .fm-ping { animation: fm-ping-ring 2.4s ease-out infinite }
        .fm-line { transform-origin: left; animation: fm-line 1.8s .4s cubic-bezier(.65,0,.35,1) both }
        .group:hover .fm-shine { animation: fm-shine .9s ease }
        @media (prefers-reduced-motion: reduce) {
          .fm-float, .fm-ping, .fm-line, .group:hover .fm-shine { animation: none !important }
        }
      `}</style>
 
      {/* Soft animated background */}
      <div className="fm-float pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />
      <div
        className="fm-float pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-purple-200/40 blur-3xl"
        style={{ animationDelay: "-3s" }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
 
      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <div
          className={`mx-auto mb-16 max-w-2xl text-center transition-all duration-700 ${
            inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-indigo-600 shadow-sm">
            <FiCheckCircle />
            Simple Process
          </span>
 
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            How{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              FixMate
            </span>{" "}
            Works
          </h2>
 
          <p className="mt-5 leading-7 text-slate-500">
            Getting your repair problems solved has never been easier. Follow
            these four steps and connect with trusted repair professionals.
          </p>
        </div>
 
        {/* Steps */}
        <div className="relative">
          {/* Animated timeline line (desktop) */}
          <div className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-[3px] rounded-full bg-slate-200 lg:block">
            {inView && (
              <div className="fm-line h-full w-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500" />
            )}
          </div>
 
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => {
              const Icon = step.icon;
              const delay = `${i * 150 + 200}ms`;
 
              return (
                <div
                  key={step.number}
                  className={`flex flex-col items-center transition-all duration-700 ease-out ${
                    inView
                      ? "translate-y-0 opacity-100"
                      : "translate-y-10 opacity-0"
                  }`}
                  style={{ transitionDelay: delay }}
                >
                  {/* Timeline node */}
                  <div className="relative z-10 mb-6">
                    <span
                      className="fm-ping absolute inset-0 rounded-full bg-indigo-500/40"
                      style={{ animationDelay: `${i * 0.5}s` }}
                    />
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-lg font-extrabold text-white shadow-lg shadow-indigo-500/30 ring-4 ring-slate-50">
                      {step.number}
                    </div>
                  </div>
 
                  {/* Card */}
                  <div className="group relative h-full w-full">
                    {/* Hover glow border */}
                    <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-400 opacity-0 blur-[2px] transition-opacity duration-500 group-hover:opacity-100" />
 
                    <div className="relative h-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:shadow-indigo-200/60">
                      {/* Shine sweep */}
                      <div className="fm-shine pointer-events-none absolute inset-y-0 -left-full w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent" />
 
                      {/* Corner gradient */}
                      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 opacity-70 transition-transform duration-500 group-hover:scale-150" />
 
                      {/* Icon */}
                      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 text-3xl text-indigo-600 ring-1 ring-indigo-100 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:from-indigo-600 group-hover:to-purple-600 group-hover:text-white group-hover:ring-transparent">
                        <Icon />
                      </div>
 
                      {/* Text */}
                      <h3 className="relative mt-6 text-xl font-bold text-slate-900">
                        {step.title}
                      </h3>
                      <p className="relative mt-3 text-sm leading-7 text-slate-500">
                        {step.description}
                      </p>
 
                      {/* Tag */}
                      <div className="relative mt-6 flex items-center gap-2 border-t border-dashed border-slate-200 pt-5 text-xs font-semibold text-indigo-600">
                        <FiCheckCircle className="text-sm" />
                        {step.tag}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
 
        {/* Trust strip + CTA */}
        <div
          className={`mt-16 flex flex-col items-center gap-6 transition-all duration-700 ${
            inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
          style={{ transitionDelay: "900ms" }}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-2">
              <FiShield className="text-indigo-600" /> Verified technicians
            </span>
            <span className="inline-flex items-center gap-2">
              <FiClock className="text-indigo-600" /> Quick response
            </span>
            <span className="inline-flex items-center gap-2">
              <FiCheckCircle className="text-indigo-600" /> Satisfaction focused
            </span>
          </div>
 
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Link
              href="/services"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-7 py-3.5 font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-xl hover:shadow-indigo-500/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              Get Started
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
 
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 font-bold text-indigo-600 transition hover:gap-3 hover:text-purple-600"
            >
              Explore How It Works
              <FiArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}