"use client";

import { FaCircleExclamation } from "react-icons/fa6";

import { cn } from "@/lib/technician/utils";

const baseControl =
  "w-full rounded-xl border bg-slate-50/70 px-3.5 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60";

function controlClass(error, className) {
  return cn(
    baseControl,
    error
      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10"
      : "border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:ring-brand-500/10",
    className
  );
}

export function FieldError({ id, message }) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600"
    >
      <FaCircleExclamation
        className="mt-px h-3.5 w-3.5 shrink-0"
        aria-hidden="true"
      />
      {message}
    </p>
  );
}

export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  children,
  className = "",
}) {
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
          {required && (
            <span className="ml-0.5 text-rose-500" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>

      <div data-field-error={error ? "true" : undefined}>{children}</div>

      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function Input({ id, error, className = "", ...props }) {
  return (
    <input
      id={id}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={controlClass(error, `h-11 ${className}`)}
      {...props}
    />
  );
}

export function Select({ id, error, className = "", children, ...props }) {
  return (
    <select
      id={id}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={controlClass(error, `h-11 cursor-pointer ${className}`)}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ id, error, className = "", rows = 5, ...props }) {
  return (
    <textarea
      id={id}
      rows={rows}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={controlClass(
        error,
        `resize-y py-3 leading-relaxed ${className}`
      )}
      {...props}
    />
  );
}

export function FormSection({ title, description, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5 sm:p-6">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-sm leading-relaxed text-slate-500">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">{children}</div>
    </section>
  );
}
