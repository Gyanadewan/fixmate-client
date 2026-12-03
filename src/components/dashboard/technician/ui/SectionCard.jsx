export default function SectionCard({
  title,
  description,
  action,
  icon: Icon,
  children,
  className = "",
  bodyClassName = "p-5 sm:p-6",
  headerClassName = "px-5 py-4 sm:px-6",
}) {
  const hasHeader = Boolean(title || description || action);

  return (
    <section
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5 ${className}`}
    >
      {hasHeader && (
        <header
          className={`flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 ${headerClassName}`}
        >
          <div className="flex min-w-0 items-start gap-3">
            {Icon && (
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-base font-semibold tracking-tight text-slate-900">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-0.5 text-sm leading-relaxed text-slate-500">
                  {description}
                </p>
              )}
            </div>
          </div>

          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}

      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
