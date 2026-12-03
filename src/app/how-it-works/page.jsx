"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FiUserPlus,
  FiSearch,
  FiCalendar,
  FiCheckCircle,
  FiTool,
  FiClipboard,
  FiShield,
  FiClock,
  FiArrowRight,
  FiCheck,
  FiUsers,
  FiStar,
  FiPlus,
} from "react-icons/fi";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const customerSteps = [
  {
    icon: FiUserPlus,
    title: "Create Your Account",
    description:
      "Sign up for FixMate in under a minute and set up your personal account.",
    tag: "Free sign up",
  },
  {
    icon: FiSearch,
    title: "Find a Service",
    description:
      "Explore repair services and choose the right technician for your needs.",
    tag: "Approved services only",
  },
  {
    icon: FiCalendar,
    title: "Book Your Service",
    description:
      "Select a service, add the details and submit your booking request.",
    tag: "Simple booking form",
  },
  {
    icon: FiCheckCircle,
    title: "Get It Fixed",
    description:
      "Connect with your technician and get your repair completed.",
    tag: "Track from dashboard",
  },
];

const technicianSteps = [
  {
    icon: FiUserPlus,
    title: "Join FixMate",
    description:
      "Create a technician account and build your professional profile.",
  },
  {
    icon: FiTool,
    title: "Add Your Services",
    description:
      "List your repair services, pricing and expertise. Admin approval makes them visible to customers.",
  },
  {
    icon: FiClipboard,
    title: "Manage Bookings",
    description:
      "Receive booking requests, then accept or manage appointments from your dashboard.",
  },
  {
    icon: FiCheckCircle,
    title: "Complete Your Work",
    description:
      "Deliver quality repair work and grow your reputation with every job.",
  },
];

const benefits = [
  {
    icon: FiShield,
    title: "Trusted Technicians",
    description:
      "Every service is reviewed by the FixMate admin before customers can see it.",
  },
  {
    icon: FiClock,
    title: "Easy Booking",
    description:
      "Book a repair in a few clicks, without calls or complicated steps.",
  },
  {
    icon: FiUsers,
    title: "Built for Both Sides",
    description:
      "Separate dashboards help customers and technicians manage their bookings.",
  },
];

const faqs = [
  {
    question: "How do I book a repair service?",
    answer:
      "Create an account, browse available services, select a technician and submit your booking request.",
  },
  {
    question: "Can I become a technician on FixMate?",
    answer:
      "Yes. Register as a technician, complete your profile and submit your services for admin approval.",
  },
  {
    question: "Can I manage my bookings?",
    answer:
      "Yes. Customers and technicians can manage their bookings from their own dashboards.",
  },
  {
    question: "Are all services available immediately?",
    answer:
      "Only services approved by the FixMate admin are visible to customers.",
  },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/* Fires once when an element scrolls into view */
function useInView(threshold = 0.15) {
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

/* Fade + slide-up wrapper */
function Reveal({ children, delay = 0, className = "" }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionHeading({ badge, title, text, tone = "indigo", light = false }) {
  const badgeTone =
    tone === "purple"
      ? "border-purple-100 bg-purple-50 text-purple-700"
      : "border-indigo-100 bg-indigo-50 text-indigo-700";

  return (
    <Reveal className="mx-auto mb-14 max-w-2xl text-center">
      <span
        className={`inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-semibold ${badgeTone}`}
      >
        {badge}
      </span>
      <h2
        className={`mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl ${
          light ? "text-white" : "text-slate-900"
        }`}
      >
        {title}
      </h2>
      {text && (
        <p className="mt-4 leading-7 text-slate-500">{text}</p>
      )}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-slate-950 px-5 pb-24 pt-24 text-white sm:pt-28">
      {/* Background */}
      <div className="fm-float absolute -left-32 top-0 h-96 w-96 rounded-full bg-indigo-600/25 blur-[110px]" />
      <div
        className="fm-float absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-purple-600/25 blur-[110px]"
        style={{ animationDelay: "-3s" }}
      />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        {/* Text */}
        <div className="text-center lg:text-left">
          <span
            className="fm-rise inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-5 py-2 text-sm font-semibold text-indigo-300"
            style={{ animationDelay: "0ms" }}
          >
            <span className="relative flex h-2 w-2">
              <span className="fm-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-400" />
            </span>
            Simple, smart and reliable
          </span>

          <h1
            className="fm-rise mt-7 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl"
            style={{ animationDelay: "120ms" }}
          >
            How{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              FixMate
            </span>{" "}
            Works
          </h1>

          <p
            className="fm-rise mx-auto mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg lg:mx-0"
            style={{ animationDelay: "240ms" }}
          >
            Getting reliable repair services has never been easier. See how
            FixMate connects customers with skilled technicians in a few simple
            steps.
          </p>

          <div
            className="fm-rise mt-9 flex flex-wrap justify-center gap-4 lg:justify-start"
            style={{ animationDelay: "360ms" }}
          >
            <Link
              href="/browse-services"
              className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-7 py-4 font-semibold shadow-lg shadow-indigo-600/30 transition hover:shadow-xl hover:shadow-indigo-600/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Explore Services
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/sign-up"
              className="rounded-xl border border-white/20 px-7 py-4 font-semibold transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Join FixMate
            </Link>
          </div>
        </div>

        {/* Booking preview card */}
        <div
          className="fm-rise relative mx-auto w-full max-w-md"
          style={{ animationDelay: "300ms" }}
        >
          <div className="fm-float rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-2xl">
                <FiTool />
              </div>
              <div className="flex-1">
                <p className="font-bold">Repair booking</p>
                <div className="mt-1 flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} className="fill-current text-sm" />
                  ))}
                  <span className="ml-2 text-xs text-slate-400">
                    Verified technician
                  </span>
                </div>
              </div>
            </div>

            <ul className="mt-7 space-y-5">
              {[
                { label: "Booking request sent", state: "done" },
                { label: "Technician accepted", state: "done" },
                { label: "Repair in progress", state: "active" },
                { label: "Job completed", state: "todo" },
              ].map((item) => (
                <li key={item.label} className="flex items-center gap-4">
                  <span
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                      item.state === "done"
                        ? "bg-emerald-500 text-white"
                        : item.state === "active"
                        ? "bg-indigo-500 text-white"
                        : "border border-white/20 text-slate-500"
                    }`}
                  >
                    {item.state === "active" && (
                      <span className="fm-ping absolute inset-0 rounded-full bg-indigo-400/60" />
                    )}
                    {item.state === "done" && <FiCheck />}
                    {item.state === "active" && <FiTool className="relative" />}
                  </span>
                  <span
                    className={
                      item.state === "todo"
                        ? "text-slate-500"
                        : "font-medium text-slate-100"
                    }
                  >
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Floating badge */}
          <div
            className="fm-float absolute -right-3 -top-5 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-xl sm:-right-8"
            style={{ animationDelay: "-2s" }}
          >
            <FiShield className="text-emerald-500" />
            Admin approved
          </div>
        </div>
      </div>
    </section>
  );
}

function CustomerJourney() {
  const [ref, inView] = useInView(0.2);

  return (
    <section id="customers" ref={ref} className="relative px-5 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          badge="For customers"
          title="Get your problem fixed"
          text="From finding a technician to getting your repair done, everything is simple with FixMate."
        />

        <div className="relative">
          {/* Animated timeline line (desktop) */}
          <div className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-[3px] rounded-full bg-slate-200 lg:block">
            {inView && (
              <div className="fm-line h-full w-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500" />
            )}
          </div>

          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {customerSteps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className={`flex flex-col items-center transition-all duration-700 ease-out ${
                    inView
                      ? "translate-y-0 opacity-100"
                      : "translate-y-10 opacity-0"
                  }`}
                  style={{ transitionDelay: `${i * 150 + 150}ms` }}
                >
                  {/* Node */}
                  <div className="relative z-10 mb-6">
                    <span
                      className="fm-ping absolute inset-0 rounded-full bg-indigo-500/40"
                      style={{ animationDelay: `${i * 0.5}s` }}
                    />
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-lg font-extrabold text-white shadow-lg shadow-indigo-500/30 ring-4 ring-white">
                      {i + 1}
                    </div>
                  </div>

                  {/* Card */}
                  <div className="group relative h-full w-full">
                    <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-400 opacity-0 blur-[2px] transition-opacity duration-500 group-hover:opacity-100" />
                    <div className="relative h-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:shadow-indigo-200/60">
                      <div className="fm-shine pointer-events-none absolute inset-y-0 -left-full w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent" />
                      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 opacity-70 transition-transform duration-500 group-hover:scale-150" />

                      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 text-3xl text-indigo-600 ring-1 ring-indigo-100 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:from-indigo-600 group-hover:to-purple-600 group-hover:text-white group-hover:ring-transparent">
                        <Icon />
                      </div>

                      <h3 className="relative mt-6 text-xl font-bold text-slate-900">
                        {step.title}
                      </h3>
                      <p className="relative mt-3 text-sm leading-7 text-slate-500">
                        {step.description}
                      </p>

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
      </div>
    </section>
  );
}

function TechnicianJourney() {
  return (
    <section
      id="technicians"
      className="relative overflow-hidden bg-slate-50 px-5 py-24 sm:py-28"
    >
      <div className="fm-float absolute -right-24 top-10 h-80 w-80 rounded-full bg-purple-200/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        {/* Sticky intro */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <span className="inline-flex items-center rounded-full border border-purple-100 bg-purple-50 px-4 py-1.5 text-sm font-semibold text-purple-700">
              For technicians
            </span>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Grow your business with us
            </h2>
            <p className="mt-4 max-w-md leading-7 text-slate-500">
              Showcase your skills, connect with customers and grow your
              professional career with FixMate.
            </p>
            <Link
              href="/sign-up"
              className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-7 py-4 font-semibold text-white shadow-lg shadow-purple-500/30 transition hover:shadow-xl hover:shadow-purple-500/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
            >
              Become a Technician
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        {/* Vertical stepper */}
        <ol className="relative">
          {technicianSteps.map((step, i) => {
            const Icon = step.icon;
            const last = i === technicianSteps.length - 1;
            return (
              <li key={step.title} className="relative flex gap-5 pb-8 last:pb-0 sm:gap-7">
                {/* Rail */}
                <div className="flex flex-col items-center">
                  <Reveal delay={i * 100}>
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-2xl text-white shadow-lg shadow-purple-500/30">
                      <Icon />
                    </div>
                  </Reveal>
                  {!last && (
                    <div className="mt-2 w-0.5 flex-1 rounded-full bg-gradient-to-b from-purple-300 to-purple-100" />
                  )}
                </div>

                {/* Card */}
                <Reveal delay={i * 100 + 80} className="flex-1">
                  <div className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-purple-200 hover:shadow-xl hover:shadow-purple-100/70 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xl font-bold text-slate-900">
                        {step.title}
                      </h3>
                      <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-600">
                        Step {i + 1}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-500">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Benefits() {
  return (
    <section className="px-5 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading badge="Why FixMate" title="Why choose FixMate?" />

        <div className="grid gap-7 md:grid-cols-3">
          {benefits.map((item, i) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={i * 120}>
                <div className="group relative h-full overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-100/70">
                  <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-indigo-500 to-purple-500 transition-transform duration-500 group-hover:scale-x-100" />
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-3xl text-white shadow-lg shadow-indigo-500/25 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                    <Icon />
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-3 leading-7 text-slate-500">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section className="bg-slate-50 px-5 py-24 sm:py-28">
      <div className="mx-auto max-w-3xl">
        <SectionHeading badge="FAQ" title="Frequently asked questions" />

        <div className="space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={faq.question} delay={i * 80}>
                <div
                  className={`rounded-2xl border bg-white transition-all duration-300 ${
                    isOpen
                      ? "border-indigo-200 shadow-lg shadow-indigo-100/60"
                      : "border-slate-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl p-6 text-left font-semibold text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    {faq.question}
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? "rotate-45 bg-indigo-600 text-white"
                          : "bg-indigo-50 text-indigo-600"
                      }`}
                    >
                      <FiPlus />
                    </span>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-6 text-sm leading-7 text-slate-500">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="px-5 py-20 sm:py-24">
      <Reveal>
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-indigo-600 to-purple-600 px-7 py-16 text-center text-white shadow-2xl shadow-indigo-500/30 sm:px-14 sm:py-20">
          <div className="fm-float absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div
            className="fm-float absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-white/10"
            style={{ animationDelay: "-3s" }}
          />

          <div className="relative">
            <h2 className="text-3xl font-extrabold sm:text-5xl">
              Ready to get started?
            </h2>
            <p className="mx-auto mt-5 max-w-xl leading-7 text-indigo-100">
              Join FixMate today and experience a smarter way to find and
              provide reliable repair services.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                href="/sign-up"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600"
              >
                Create Your Account
                <FiArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/browse-services"
                className="rounded-xl border border-white/40 px-8 py-4 font-bold transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Browse Services
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function HowItWorksPage() {
  return (
    <main className="overflow-hidden bg-white">
      {/* Component-scoped animations */}
      <style>{`
        @keyframes fm-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        @keyframes fm-ping-ring { 0% { transform: scale(1); opacity: .5 } 100% { transform: scale(1.7); opacity: 0 } }
        @keyframes fm-shine { 0% { transform: translateX(-120%) skewX(-20deg) } 100% { transform: translateX(260%) skewX(-20deg) } }
        @keyframes fm-line { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @keyframes fm-rise { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: translateY(0) } }
        .fm-float { animation: fm-float 7s ease-in-out infinite }
        .fm-ping { animation: fm-ping-ring 2.4s ease-out infinite }
        .fm-line { transform-origin: left; animation: fm-line 1.8s .3s cubic-bezier(.65,0,.35,1) both }
        .fm-rise { opacity: 0; animation: fm-rise .8s ease-out forwards }
        .group:hover .fm-shine { animation: fm-shine .9s ease }
        @media (prefers-reduced-motion: reduce) {
          .fm-float, .fm-ping, .fm-line, .group:hover .fm-shine { animation: none !important }
          .fm-rise { animation: none !important; opacity: 1 }
        }
      `}</style>

      <Hero />
      <CustomerJourney />
      <TechnicianJourney />
      <Benefits />
      <Faq />
      <Cta />
    </main>
  );
}