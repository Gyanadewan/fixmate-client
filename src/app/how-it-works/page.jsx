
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
} from "react-icons/fi";

const customerSteps = [
  {
    icon: FiUserPlus,
    number: "01",
    title: "Create Your Account",
    description:
      "Sign up for FixMate and create your personal account to get started.",
  },
  {
    icon: FiSearch,
    number: "02",
    title: "Find a Service",
    description:
      "Explore available repair services and choose the right technician for your needs.",
  },
  {
    icon: FiCalendar,
    number: "03",
    title: "Book Your Service",
    description:
      "Select your preferred service, provide details and submit your booking request.",
  },
  {
    icon: FiCheckCircle,
    number: "04",
    title: "Get It Fixed",
    description:
      "Connect with your technician and get your repair service completed.",
  },
];

const technicianSteps = [
  {
    icon: FiUserPlus,
    number: "01",
    title: "Join FixMate",
    description:
      "Create a technician account and build your professional profile.",
  },
  {
    icon: FiTool,
    number: "02",
    title: "Add Your Services",
    description:
      "List your repair services, pricing and expertise for customers.",
  },
  {
    icon: FiClipboard,
    number: "03",
    title: "Manage Bookings",
    description:
      "Receive booking requests and accept or manage customer appointments.",
  },
  {
    icon: FiCheckCircle,
    number: "04",
    title: "Complete Your Work",
    description:
      "Deliver quality repair services and grow your reputation.",
  },
];

const benefits = [
  {
    icon: FiShield,
    title: "Trusted Technicians",
    description: "Find skilled professionals for your repair needs.",
  },
  {
    icon: FiClock,
    title: "Easy Booking",
    description: "Book services without complicated processes.",
  },
  {
    icon: FiUsers,
    title: "Customer Focused",
    description: "A simple platform connecting customers and technicians.",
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
      "Yes! Register as a technician, complete your profile and submit your services for admin approval.",
  },
  {
    question: "Can I manage my bookings?",
    answer:
      "Yes. Customers and technicians can manage their bookings from their respective dashboards.",
  },
  {
    question: "Are all services available immediately?",
    answer:
      "Only services approved by the FixMate admin are visible to customers.",
  },
];

function StepCard({ step, index }) {
  const Icon = step.icon;

  return (
    <div className="group relative rounded-2xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:shadow-xl">
      <div className="mb-7 flex items-center justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
          <Icon />
        </div>
        <span className="text-4xl font-bold text-slate-100">
          {step.number}
        </span>
      </div>

      <h3 className="mb-3 text-xl font-bold text-slate-900">
        {step.title}
      </h3>

      <p className="text-sm leading-7 text-slate-500">
        {step.description}
      </p>
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <main className="overflow-hidden bg-white">

      {/* Hero Section */}
      <section className="relative bg-slate-950 px-5 py-24 text-white">
        <div className="absolute -left-32 top-0 h-80 w-80 rounded-full bg-indigo-600/20 blur-[100px]" />
        <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-purple-600/20 blur-[100px]" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/10 px-5 py-2 text-sm font-semibold text-indigo-300">
            SIMPLE. SMART. RELIABLE.
          </span>

          <h1 className="mt-7 text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">
            How <span className="text-indigo-400">FixMate</span> Works
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            Getting reliable repair services has never been easier.
            Discover how FixMate connects customers with skilled
            technicians in just a few simple steps.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/browse-services"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 font-semibold transition hover:bg-indigo-500"
            >
              Explore Services <FiArrowRight />
            </Link>

            <Link
              href="/sign-up"
              className="rounded-xl border border-white/20 px-7 py-4 font-semibold transition hover:bg-white/10"
            >
              Join FixMate
            </Link>
          </div>
        </div>
      </section>

      {/* Customer Journey */}
      <section className="px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <span className="font-semibold uppercase tracking-widest text-indigo-600">
              For Customers
            </span>
            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
              Get Your Problem Fixed
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-500">
              From finding a technician to getting your repair done,
              everything is simple with FixMate.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {customerSteps.map((step, index) => (
              <StepCard key={step.number} step={step} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Technician Journey */}
      <section className="bg-slate-50 px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <span className="font-semibold uppercase tracking-widest text-purple-600">
              For Technicians
            </span>
            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
              Grow Your Business With Us
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-500">
              Showcase your skills, connect with customers and
              grow your professional career with FixMate.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {technicianSteps.map((step, index) => (
              <StepCard key={step.number} step={step} index={index} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-7 py-4 font-semibold text-white transition hover:bg-purple-700"
            >
              Become a Technician <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="px-5 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <span className="font-semibold uppercase tracking-widest text-indigo-600">
              Why FixMate
            </span>
            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
              Why Choose FixMate?
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {benefits.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 p-8 text-center transition hover:shadow-lg"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl text-indigo-600">
                    <Icon />
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-3 leading-7 text-slate-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 px-5 py-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-12 text-center">
            <span className="font-semibold uppercase tracking-widest text-indigo-600">
              FAQ
            </span>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details
                key={index}
                className="group rounded-xl border border-slate-200 bg-white p-6"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                  {faq.question}
                  <span className="text-xl text-indigo-600 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-sm leading-7 text-slate-500">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-6xl rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 px-7 py-16 text-center text-white sm:px-14">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to Get Started?
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-indigo-100">
            Join FixMate today and experience a smarter way to
            find and provide reliable repair services.
          </p>
          <Link
            href="/sign-up"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-indigo-700 transition hover:bg-indigo-50"
          >
            Create Your Account <FiArrowRight />
          </Link>
        </div>
      </section>

    </main>
  );
}
