import {
  FaCheck,
  FaHeadset,
  FaLaptop,
  FaLock,
  FaMobileScreen,
  FaScrewdriverWrench,
  FaShieldHalved,
  FaSnowflake,
  FaTv,
} from "react-icons/fa6";

const FEATURES = [
  "Track every repair from booking to completion",
  "Manage appointments and invoices in one place",
  "Chat directly with verified technicians",
];

const DEVICES = [
  { label: "Phones", icon: FaMobileScreen },
  { label: "Laptops", icon: FaLaptop },
  { label: "ACs", icon: FaSnowflake },
  { label: "TVs", icon: FaTv },
];

const TRUST_POINTS = [
  { label: "24/7 support", icon: FaHeadset },
  { label: "Secure sign-in", icon: FaLock },
  { label: "Verified pros", icon: FaShieldHalved },
];

/** Decorative promotional panel shown beside the sign-in form on desktop. */
export default function SignInPromo() {
  return (
    <aside className="relative hidden overflow-hidden rounded-3xl bg-linear-to-br from-brand-700 via-brand-600 to-indigo-700 p-8 text-white shadow-2xl shadow-brand-900/20 lg:sticky lg:top-24 lg:block lg:self-start lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-indigo-400/25 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-size-[3rem_3rem] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_72%)]" />
      </div>

      <div className="relative flex h-full flex-col">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-sm">
          <FaShieldHalved
            className="h-3.5 w-3.5 text-accent-300"
            aria-hidden="true"
          />
          Trusted by homeowners
        </span>

        <h2 className="mt-7 text-3xl leading-[1.15] font-bold tracking-tight xl:text-4xl">
          Welcome Back to FixMate
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-brand-100">
          Your trusted partner for reliable device and home appliance repairs.
        </p>

        <ul className="mt-7 space-y-3">
          {FEATURES.map((feature) => (
            <li
              key={feature}
              className="flex items-center gap-3 text-sm text-white/90"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/20">
                <FaCheck className="h-3 w-3" aria-hidden="true" />
              </span>
              {feature}
            </li>
          ))}
        </ul>

        <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <FaScrewdriverWrench
                className="h-6 w-6 text-white"
                aria-hidden="true"
              />
              <span className="absolute -right-1 -bottom-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-400 text-emerald-950 ring-2 ring-brand-700">
                <FaCheck className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                Verified technician network
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-brand-100">
                Background-checked professionals, ready when you need them.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2">
            {DEVICES.map((device) => {
              const Icon = device.icon;
              return (
                <div
                  key={device.label}
                  className="flex flex-col items-center gap-1.5 rounded-xl bg-white/10 px-2 py-2.5 ring-1 ring-white/10"
                >
                  <Icon
                    className="h-4 w-4 text-accent-300"
                    aria-hidden="true"
                  />
                  <span className="text-[10px] font-medium text-white/80">
                    {device.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-auto pt-8">
          <div className="grid grid-cols-3 gap-2 border-t border-white/15 pt-5">
            {TRUST_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <div
                  key={point.label}
                  className="flex flex-col items-center gap-1.5 text-center"
                >
                  <Icon
                    className="h-4 w-4 text-brand-200"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium text-white/80">
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
