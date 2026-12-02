"use client";

import { useState } from "react";
import { FaCircleExclamation, FaEye, FaEyeSlash } from "react-icons/fa6";

/** Inline validation message shared by all form controls. */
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

/**
 * Labeled text input with an optional trailing control and error area.
 * Forwards every remaining prop to the underlying <input>.
 */
export function TextField({
  id,
  label,
  error,
  required = false,
  hint,
  trailing,
  className = "",
  inputClassName = "",
  ...inputProps
}) {
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium text-slate-700"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-rose-500" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>

      <div className="relative">
        <input
          id={id}
          required={required}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-11 w-full rounded-xl border bg-slate-50/70 px-3.5 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10"
              : "border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:ring-brand-500/10"
          } ${trailing ? "pr-11" : ""} ${inputClassName}`}
          {...inputProps}
        />
        {trailing}
      </div>

      <FieldError id={errorId} message={error} />
    </div>
  );
}

/** Password input with an accessible show/hide toggle. */
export function PasswordField({
  id,
  label,
  error,
  required = false,
  autoComplete = "new-password",
  ...inputProps
}) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      id={id}
      label={label}
      type={visible ? "text" : "password"}
      error={error}
      required={required}
      autoComplete={autoComplete}
      {...inputProps}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset"
        >
          {visible ? (
            <FaEyeSlash className="h-4 w-4" aria-hidden="true" />
          ) : (
            <FaEye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      }
    />
  );
}
