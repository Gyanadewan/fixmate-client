
import Link from "next/link";
import {
  FiHome,
  FiSearch,
  FiTool,
  FiArrowRight,
} from "react-icons/fi";

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center px-4 py-12">

      {/* Background Decorations */}
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />

      <span className="absolute top-12 left-[10%] text-5xl opacity-20 rotate-12">
        🔧
      </span>

      <span className="absolute top-24 right-[12%] text-5xl opacity-20 -rotate-12">
        ⚙️
      </span>

      <span className="absolute bottom-20 left-[15%] text-5xl opacity-20">
        🛠️
      </span>

      <span className="absolute bottom-24 right-[12%] text-5xl opacity-20">
        💡
      </span>

      {/* Main Container */}
      <div className="relative z-10 mx-auto w-full max-w-2xl text-center">

        {/* Brand */}
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
            <FiTool size={23} />
          </span>

          <span className="text-2xl font-extrabold tracking-tight text-slate-900">
            Fix<span className="text-blue-600">Mate</span>
          </span>
        </Link>

        {/* Illustration */}
        <div className="relative mx-auto mb-8 flex h-56 w-56 items-center justify-center rounded-full bg-blue-100/70 sm:h-64 sm:w-64">

          <div className="absolute inset-3 rounded-full border-2 border-dashed border-blue-300 animate-spin [animation-duration:25s]" />

          <div className="flex h-40 w-40 flex-col items-center justify-center rounded-[2rem] border border-white bg-white shadow-xl shadow-blue-200/50 sm:h-48 sm:w-48">
            <span className="text-7xl sm:text-8xl">🔧</span>
            <span className="mt-2 text-xs font-extrabold tracking-[0.25em] text-blue-600">
              FIXMATE
            </span>
          </div>

          <span className="absolute -right-1 top-8 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-2xl shadow-md">
            ❓
          </span>

          <span className="absolute -bottom-1 left-5 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-2xl shadow-md">
            ⚡
          </span>
        </div>

        {/* Error Number */}
        <div className="mb-5">
          <h1 className="text-8xl font-black leading-none tracking-tight text-blue-600 sm:text-9xl">
            404
          </h1>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
            <FiTool size={16} />
            Oops! Page Not Found
          </div>
        </div>

        {/* Description */}
        <h2 className="text-2xl font-bold text-slate-800 sm:text-3xl">
          Looks Like You're Lost!
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-500 sm:text-base">
          Don't worry! Even the best devices need a little fixing.
          The page you're looking for doesn't exist, has been moved,
          or is temporarily unavailable.
        </p>

        <p className="mt-2 text-sm font-medium text-slate-600">
          Let's get you back on track!
        </p>

        {/* Navigation Links */}
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">

          <Link
            href="/"
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-blue-200 transition-all duration-300 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-xl"
          >
            <FiHome size={19} />
            Back to Home
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href="/services"
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-7 py-3.5 font-semibold text-blue-700 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500 hover:bg-blue-50"
          >
            <FiSearch size={19} />
            Explore Services
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>

        </div>

        {/* Helpful Section */}
        <div className="mx-auto mt-12 max-w-md rounded-2xl border border-blue-100 bg-white/70 p-5 shadow-sm backdrop-blur-sm">

          <div className="text-3xl">🧰</div>

          <h3 className="mt-3 font-bold text-slate-800">
            Need a Helping Hand?
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Find trusted technicians and get your home appliances
            repaired with FixMate.
          </p>

          <Link
            href="/services"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-800"
          >
            Find a Service
            <FiArrowRight size={16} />
          </Link>
        </div>

      </div>
    </main>
  );
}
