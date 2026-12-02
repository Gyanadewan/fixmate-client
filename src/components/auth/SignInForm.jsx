"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaCircleExclamation,
  FaGoogle,
  FaSpinner,
} from "react-icons/fa6";
import Logo from "@/components/shared/Logo";
import { PasswordField, TextField } from "./FormField";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Please enter your password.";
  }

  return errors;
}

/**
 * Sign-in form UI.
 *
 * Better Auth is not installed in this project yet, so the form performs
 * client-side validation only and reports that sign-in is not connected.
 * When the auth client is available, pass handlers from the page:
 *
 *   <SignInForm
 *     onSignIn={({ email, password, rememberMe }) =>
 *       authClient.signIn.email({ email, password, rememberMe, callbackURL: "/" })
 *     }
 *     onGoogleSignIn={() =>
 *       authClient.signIn.social({ provider: "google", callbackURL: "/" })
 *     }
 *   />
 *
 * Errors thrown by those handlers are shown in the form's alert area.
 */
export default function SignInForm({ onSignIn, onGoogleSignIn }) {
  const [values, setValues] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const isBusy = isSubmitting || isGoogleLoading;

  function handleChange(event) {
    const { name, type, checked, value } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setValues((previous) => ({ ...previous, [name]: nextValue }));

    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: undefined }));
    }
    if (formError) setFormError("");
    if (notice) setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("");
      setNotice("");
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }

    setErrors({});
    setFormError("");
    setNotice("");

    // No auth provider is connected yet — say so instead of faking a login.
    if (!onSignIn) {
      setNotice(
        "Sign-in isn’t connected yet. Better Auth will be enabled soon."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onSignIn({
        email: values.email.trim(),
        password: values.password,
        rememberMe: values.rememberMe,
      });
    } catch (error) {
      setFormError(
        error?.message ||
          "We couldn’t sign you in. Check your email and password and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setFormError("");
    setNotice("");

    if (!onGoogleSignIn) {
      setNotice(
        "Google sign-in will be available once authentication is connected."
      );
      return;
    }

    setIsGoogleLoading(true);
    try {
      await onGoogleSignIn();
    } catch (error) {
      setFormError(
        error?.message || "Google sign-in failed. Please try again."
      );
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="signin-heading"
      className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8"
    >
      <Logo className="mb-6" />

      <header>
        <h1
          id="signin-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          Welcome Back
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Sign in to access your account.
        </p>
      </header>

      <form className="mt-7 space-y-4" onSubmit={handleSubmit} noValidate>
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

        <PasswordField
          id="password"
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          required
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label
            htmlFor="rememberMe"
            className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
          >
            <input
              id="rememberMe"
              name="rememberMe"
              type="checkbox"
              checked={values.rememberMe}
              onChange={handleChange}
              className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            />
            Remember Me
          </label>

          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-brand-600 underline-offset-2 hover:text-brand-700 hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            <FaCircleExclamation
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{formError}</span>
          </div>
        )}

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
          disabled={isBusy}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-all hover:from-brand-700 hover:to-indigo-700 hover:shadow-brand-700/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 disabled:active:scale-100"
        >
          {isSubmitting ? (
            <>
              <FaSpinner className="h-4 w-4 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            <>
              Sign In
              <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
        </button>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <span className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-3 text-xs font-medium tracking-wider text-slate-400">
              OR CONTINUE WITH
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isBusy}
          className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isGoogleLoading ? (
            <FaSpinner className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <FaGoogle className="h-4 w-4 text-[#4285F4]" aria-hidden="true" />
          )}
          {isGoogleLoading ? "Connecting…" : "Sign in with Google"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Don’t have an account?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-brand-600 underline-offset-2 hover:text-brand-700 hover:underline"
        >
          Sign Up
        </Link>
      </p>
    </section>
  );
}
