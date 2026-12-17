"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import {
  FiCheckCircle,
  FiLoader,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSend,
} from "react-icons/fi";
import { apiRequest } from "@/lib/api-client";

const contactLimits = {
  name: { min: 2, max: 80 },
  email: { max: 120 },
  subject: { min: 3, max: 120 },
  message: { min: 10, max: 2000 },
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyContactForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function validateContactForm(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < contactLimits.name.min || name.length > contactLimits.name.max) {
    errors.name = `Name must be between ${contactLimits.name.min} and ${contactLimits.name.max} characters.`;
  }

  if (!emailPattern.test(email) || email.length > contactLimits.email.max) {
    errors.email = "Please enter a valid email address.";
  }

  if (
    subject.length < contactLimits.subject.min ||
    subject.length > contactLimits.subject.max
  ) {
    errors.subject = `Subject must be between ${contactLimits.subject.min} and ${contactLimits.subject.max} characters.`;
  }

  if (
    message.length < contactLimits.message.min ||
    message.length > contactLimits.message.max
  ) {
    errors.message = `Message must be between ${contactLimits.message.min} and ${contactLimits.message.max} characters.`;
  }

  return errors;
}

export default function ContactPage() {
  const [contactForm, setContactForm] = useState(emptyContactForm);
  const [contactErrors, setContactErrors] = useState({});
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState("");

  const handleContactChange = (event) => {
    const { name, value } = event.target;

    setContactForm((previous) => ({ ...previous, [name]: value }));
    setContactErrors((previous) => {
      if (!previous[name]) return previous;

      const next = { ...previous };
      delete next[name];
      return next;
    });
    setContactSuccess("");
  };

  const handleContactSubmit = async (event) => {
    event.preventDefault();

    if (contactSubmitting) return;

    const values = {
      name: contactForm.name.trim(),
      email: contactForm.email.trim(),
      subject: contactForm.subject.trim(),
      message: contactForm.message.trim(),
    };

    const errors = validateContactForm(contactForm);
    setContactErrors(errors);

    const firstError = Object.values(errors)[0];

    if (firstError) {
      toast.error(firstError);
      return;
    }

    setContactSubmitting(true);
    setContactSuccess("");

    try {
      const data = await apiRequest("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      setContactForm((previous) => ({
        ...previous,
        subject: "",
        message: "",
      }));
      setContactSuccess(
        data?.message ||
          "Thanks for reaching out! Our team will get back to you soon."
      );
      toast.success("Message sent successfully.");
    } catch (error) {
      if (error.payload?.errors) {
        setContactErrors(error.payload.errors);
      }

      toast.error(
        error.message || "Unable to send your message. Please try again."
      );
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Contact Us */}
      <section id="contact" className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-5">

            {/* Contact Details */}
            <div className="lg:col-span-2">
              <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
                Contact Us
              </span>

              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                We&apos;d love to hear from you
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                Have a question about a repair, found an issue, or want to
                share feedback? Send us a message and our team will get back
                to you by email.
              </p>

              <ul className="mt-6 space-y-4">
                <li className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FiMail size={19} />
                  </span>
                  <a
                    href="mailto:support@fixmate.com"
                    className="break-all text-sm font-semibold text-slate-600 transition hover:text-blue-600"
                  >
                    support@fixmate.com
                  </a>
                </li>

                <li className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FiPhone size={19} />
                  </span>
                  <a
                    href="tel:+8801882345696"
                    className="text-sm font-semibold text-slate-600 transition hover:text-blue-600"
                  >
                    +880 1882345696
                  </a>
                </li>

                <li className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FiMapPin size={19} />
                  </span>
                  <span className="text-sm font-semibold text-slate-600">
                    Dhaka, Bangladesh
                  </span>
                </li>
              </ul>
            </div>

            {/* Contact Form */}
            <form
              onSubmit={handleContactSubmit}
              noValidate
              className="lg:col-span-3"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={contactForm.name}
                    onChange={handleContactChange}
                    placeholder="Your name"
                    autoComplete="name"
                    maxLength={contactLimits.name.max}
                    disabled={contactSubmitting}
                    aria-invalid={Boolean(contactErrors.name)}
                    className={`w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                      contactErrors.name
                        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-50"
                        : "border-slate-200 focus:border-blue-500 focus:ring-blue-50"
                    }`}
                  />
                  {contactErrors.name && (
                    <p className="mt-1 text-xs font-medium text-rose-500">
                      {contactErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={contactForm.email}
                    onChange={handleContactChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    maxLength={contactLimits.email.max}
                    disabled={contactSubmitting}
                    aria-invalid={Boolean(contactErrors.email)}
                    className={`w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                      contactErrors.email
                        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-50"
                        : "border-slate-200 focus:border-blue-500 focus:ring-blue-50"
                    }`}
                  />
                  {contactErrors.email && (
                    <p className="mt-1 text-xs font-medium text-rose-500">
                      {contactErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={contactForm.subject}
                  onChange={handleContactChange}
                  placeholder="How can we help?"
                  maxLength={contactLimits.subject.max}
                  disabled={contactSubmitting}
                  aria-invalid={Boolean(contactErrors.subject)}
                  className={`w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                    contactErrors.subject
                      ? "border-rose-300 focus:border-rose-400 focus:ring-rose-50"
                      : "border-slate-200 focus:border-blue-500 focus:ring-blue-50"
                  }`}
                />
                {contactErrors.subject && (
                  <p className="mt-1 text-xs font-medium text-rose-500">
                    {contactErrors.subject}
                  </p>
                )}
              </div>

              <div className="mt-4">
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={contactForm.message}
                  onChange={handleContactChange}
                  placeholder="Write your message here..."
                  rows={5}
                  maxLength={contactLimits.message.max}
                  disabled={contactSubmitting}
                  aria-invalid={Boolean(contactErrors.message)}
                  className={`w-full resize-none rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                    contactErrors.message
                      ? "border-rose-300 focus:border-rose-400 focus:ring-rose-50"
                      : "border-slate-200 focus:border-blue-500 focus:ring-blue-50"
                  }`}
                />
                {contactErrors.message && (
                  <p className="mt-1 text-xs font-medium text-rose-500">
                    {contactErrors.message}
                  </p>
                )}
              </div>

              {contactSuccess && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                >
                  <FiCheckCircle className="mt-0.5 shrink-0" />
                  {contactSuccess}
                </div>
              )}

              <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <span className="text-xs text-slate-400">
                  We usually reply within one business day.
                </span>

                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {contactSubmitting ? (
                    <FiLoader className="animate-spin" size={18} />
                  ) : (
                    <FiSend size={18} />
                  )}
                  {contactSubmitting ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
