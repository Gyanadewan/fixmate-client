"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaCheck,
  FaGoogle,
  FaHouseUser,
  FaScrewdriverWrench,
  FaSpinner,
} from "react-icons/fa6";
import Logo from "@/components/shared/Logo";
import { FieldError, PasswordField, TextField } from "./FormField";

const ACCOUNT_TYPES = [
  {
    value: "customer",
    label: "Customer",
    description: "Find and book trusted repair services.",
    icon: FaHouseUser,
  },
  {
    value: "technician",
    label: "Technician",
    description: "Offer your repair services and manage bookings.",
    icon: FaScrewdriverWrench,
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[\d\s()-]{7,18}$/;

const EMPTY_VALUES = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  phone: "",
  terms: false,
};

function validate(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Please enter your full name.";
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = "Your name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Please create a password.";
  } else if (values.password.length < 8) {
    errors.password = "Use at least 8 characters.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (!values.phone.trim()) {
    errors.phone = "Please enter your phone number.";
  } else if (!PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.terms) {
    errors.terms = "You must accept the terms to continue.";
  }

  return errors;
}

/**
 * Sign-up form UI. Authentication is not connected yet, so the form only
 * performs client-side validation until `onSubmit` is wired to Better Auth.
 *
 * `onSubmit` receives:
 *   { fullName, email, password, phone, role }
 *
 * Only "customer" and "technician" roles are allowed. Admin accounts are
 * created through the database/seed process, never through this form.
 */
export default function SignUpForm({
  initialRole = "customer",
  onSubmit,
}) {
  const safeInitialRole = initialRole === "technician" ? "technician" : "customer";
  const [values, setValues] = useState(EMPTY_VALUES);
  const [role, setRole] = useState(safeInitialRole);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, type, checked, value } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setValues((previous) => ({ ...previous, [name]: nextValue }));

    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: undefined }));
    }
    if (notice) setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setNotice("");
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }

    setErrors({});
    setNotice("");

    // No auth provider is connected yet — say so instead of faking a signup.
    if (!onSubmit) {
      setNotice(
        "Account creation isn’t connected yet. Authentication will be enabled soon."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone.trim(),
        role,
      });
    } catch (error) {
      setNotice(
        error?.message || "We couldn’t create your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="signup-heading"
      className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8"
    >
      <Logo className="mb-6" />

      <header>
        <h1
          id="signup-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Create Your Account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Join FixMate and get reliable repair services.
        </p>
      </header>

      <form className="mt-7 space-y-4" onSubmit={handleSubmit} noValidate>
        <TextField
          id="fullName"
          name="fullName"
          label="Full Name"
          placeholder="e.g. Alex Morgan"
          autoComplete="name"
          value={values.fullName}
          onChange={handleChange}
          error={errors.fullName}
          required
        />

        <TextField
          id="email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordField
            id="password"
            name="password"
            label="Password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
          <PasswordField
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            placeholder="Repeat your password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
          />
        </div>

        <TextField
          id="phone"
          name="phone"
          type="tel"
          label="Phone Number"
          placeholder="+1 (555) 000-0000"
          autoComplete="tel"
          inputMode="tel"
          value={values.phone}
          onChange={handleChange}
          error={errors.phone}
          required
        />

        <fieldset>
          <legend className="text-sm font-medium text-slate-700">
            Account Type
            <span className="ml-0.5 text-rose-500" aria-hidden="true">
              *
            </span>
          </legend>

          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {ACCOUNT_TYPES.map((accountType) => {
              const Icon = accountType.icon;
              const selected = role === accountType.value;

              return (
                <label
                  key={accountType.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-all focus-within:ring-2 focus-within:ring-brand-500/30 focus-within:ring-offset-2 ${
                    selected
                      ? "border-brand-500 bg-brand-50/70 shadow-sm shadow-brand-600/10"
                      : "border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={accountType.value}
                    checked={selected}
                    onChange={() => setRole(accountType.value)}
                    className="sr-only"
                  />
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${
                      selected
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          selected ? "text-brand-900" : "text-slate-900"
                        }`}
                      >
                        {accountType.label}
                      </span>
                      <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border transition-colors ${
                          selected
                            ? "border-brand-600 bg-brand-600"
                            : "border-slate-300 bg-white"
                        }`}
                        aria-hidden="true"
                      >
                        {selected && (
                          <FaCheck className="h-2.5 w-2.5 text-white" />
                        )}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                      {accountType.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div>
          <div className="flex items-start gap-2.5">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              checked={values.terms}
              onChange={handleChange}
              required
              aria-invalid={errors.terms ? "true" : undefined}
              aria-describedby={errors.terms ? "terms-error" : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            />
            <div className="text-sm leading-relaxed text-slate-600">
              <label htmlFor="terms" className="cursor-pointer">
                I agree to FixMate’s
              </label>{" "}
              <Link
                href="/terms"
                className="font-semibold text-brand-600 underline-offset-2 hover:underline"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-semibold text-brand-600 underline-offset-2 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </div>
          </div>
          <FieldError id="terms-error" message={errors.terms} />
        </div>

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-sm text-brand-800"
          >
            {notice}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-all hover:from-brand-700 hover:to-indigo-700 hover:shadow-brand-700/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 disabled:active:scale-100"
        >
          {isSubmitting ? (
            <>
              <FaSpinner className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            <>
              Create Account
              <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
        </button>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <span className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-3 text-xs font-medium tracking-wider text-slate-400 uppercase">
              or
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setNotice(
              "Google sign-up will be available once authentication is connected."
            )
          }
          className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          <FaGoogle className="h-4 w-4 text-[#4285F4]" aria-hidden="true" />
          Sign up with Google
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-brand-600 underline-offset-2 hover:text-brand-700 hover:underline"
        >
          Sign In
        </Link>
      </p>
    </section>
  );
}
