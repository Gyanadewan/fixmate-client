const TONES = {
  brand: {
    tile: "bg-brand-50 text-brand-600 ring-brand-100",
    glow: "from-brand-500/10",
  },
  amber: {
    tile: "bg-amber-50 text-amber-600 ring-amber-100",
    glow: "from-amber-500/10",
  },
  emerald: {
    tile: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    glow: "from-emerald-500/10",
  },
  violet: {
    tile: "bg-violet-50 text-violet-600 ring-violet-100",
    glow: "from-violet-500/10",
  },
  sky: {
    tile: "bg-sky-50 text-sky-600 ring-sky-100",
    glow: "from-sky-500/10",
  },
  rose: {
    tile: "bg-rose-50 text-rose-600 ring-rose-100",
    glow: "from-rose-500/10",
  },
};

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "brand",
  footnote,
  className = "",
}) {
  const palette = TONES[tone] ?? TONES.brand;

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/10 ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-linear-to-br ${palette.glow} to-transparent blur-2xl transition-opacity duration-300 group-hover:opacity-80`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            {value}
          </p>
        </div>

        {Icon && (
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 ${palette.tile}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
      </div>

      {(hint || footnote) && (
        <div className="relative mt-3.5 space-y-1">
          {hint && (
            <p className="text-xs font-medium text-slate-500">{hint}</p>
          )}
          {footnote && <p className="text-xs text-slate-400">{footnote}</p>}
        </div>
      )}
    </article>
  );
}
