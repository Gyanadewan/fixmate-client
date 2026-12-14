
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaArrowRotateLeft,
  FaBriefcase,
  FaCircleCheck,
  FaCircleExclamation,
  FaCircleInfo,
  FaClock,
  FaEnvelope,
  FaFloppyDisk,
  FaGlobe,
  FaIdCard,
  FaLocationDot,
  FaPenToSquare,
  FaPhone,
  FaShieldHalved,
  FaSpinner,
  FaTriangleExclamation,
  FaUser,
} from "react-icons/fa6";

import { RoleBadge } from "@/components/shared/UserMenu";
import { authClient } from "@/lib/auth-client";
import { formatDate, getInitials } from "@/lib/technician/utils";

import { useTechnicianData } from "../TechnicianDataProvider";
import ConfirmDialog from "../ui/ConfirmDialog";
import PageHeader from "../ui/PageHeader";
import {
  FormField,
  FormSection,
  Input,
  Textarea,
} from "../ui/FormControls";

const FIELD_IDS = {
  name: "profile-name",
  phone: "profile-phone",
  location: "profile-location",
  specialties: "profile-specialties",
  experience: "profile-experience",
  availability: "profile-availability",
  website: "profile-website",
  bio: "profile-bio",
  image: "profile-image",
};

function toForm(profile) {
  return {
    name: profile?.name || "",
    email: profile?.email || "",
    image: profile?.image || "",
    phone: profile?.phone || "",
    location: profile?.location || "",
    bio: profile?.bio || "",
    specialties: profile?.specialties || "",
    experience: profile?.experience || "",
    availability: profile?.availability || "",
    website: profile?.website || "",
  };
}

function validate(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your full name.";
  } else if (values.name.trim().length < 2) {
    errors.name = "Your name must be at least 2 characters.";
  }

  if (values.website.trim() && !/^https?:\/\/\S+$/i.test(values.website.trim())) {
    errors.website = "Enter a full URL starting with http:// or https://.";
  }

  return errors;
}

function ProfileAvatar({ name, image, className = "" }) {
  const [failedSrc, setFailedSrc] = useState("");
  const showImage = Boolean(image) && failedSrc !== image;

  if (showImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- profile images are user-provided URLs
      <img
        src={image}
        alt=""
        onError={() => setFailedSrc(image)}
        onLoad={() => setFailedSrc("")}
        className={`shrink-0 rounded-2xl object-cover ring-4 ring-white ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-2xl bg-linear-to-br from-brand-500 to-brand-700 font-bold text-white ring-4 ring-white ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}

export default function ProfileContent() {
  const {
    profile,
    sessionUser,
    updateProfile,
    resetMockData,
  } = useTechnicianData();

  const router = useRouter();

  const [draft, setDraft] = useState(null);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  // The form derives from the provider until the technician makes an edit.
  // This keeps it in sync with localStorage hydration without an effect.
  const { data: session } = authClient.useSession();

  const values = draft ?? {
    ...toForm(profile),
    name: session?.user?.name || profile?.name || "",
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setDraft((previous) => ({ ...(previous ?? values), [name]: value }));

    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: undefined }));
    }

    if (notice) setNotice(null);
  };

  const completionFields = [
    values.name,
    values.image,
    values.phone,
    values.location,
    values.specialties,
    values.experience,
    values.availability,
    values.bio,
  ];

  const completion = Math.round(
    (completionFields.filter((value) => String(value).trim()).length /
      completionFields.length) *
      100
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      document.getElementById(FIELD_IDS[Object.keys(nextErrors)[0]])?.focus();
      return;
    }

    setSaving(true);
    setNotice(null);

    const cleanValues = {
      ...values,
      name: values.name.trim(),
      email: profile.email,
      image: values.image.trim(),
      phone: values.phone.trim(),
      location: values.location.trim(),
      bio: values.bio.trim(),
      specialties: values.specialties.trim(),
      experience: values.experience.trim(),
      availability: values.availability.trim(),
      website: values.website.trim(),
    };

    updateProfile(cleanValues);

    const nameChanged = cleanValues.name !== (sessionUser?.name || "");
    const imageChanged = cleanValues.image !== (sessionUser?.image || "");
    let syncFailed = false;

    if (nameChanged || imageChanged) {
      try {
        const payload = {};
        if (nameChanged) payload.name = cleanValues.name;
        if (imageChanged) payload.image = cleanValues.image;

        const { error } = await authClient.updateUser(payload);

        if (error) throw new Error(error.message);

        router.refresh();
      } catch {
        syncFailed = true;
      }
    }

    setNotice(
      syncFailed
        ? {
            tone: "warning",
            message:
              "Your details were saved for this preview, but your account name or photo could not be synced. Please try again later.",
          }
        : {
            tone: "success",
            message: "Profile updated successfully.",
          }
    );

    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Profile Settings"
        description="Keep your technician profile and contact details up to date."
      />

      <div className="rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3">
        <p className="flex items-start gap-2.5 text-sm leading-relaxed text-brand-900">
          <FaCircleInfo
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
            aria-hidden="true"
          />
          <span>
            <span className="font-semibold">
              Your name and photo sync with your FixMate account.
            </span>{" "}
            Professional details are saved in this browser for the dashboard
            preview until the technician profile API is connected.
          </span>
        </p>
      </div>

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
            notice.tone === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {notice.tone === "success" ? (
            <FaCircleCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
          ) : (
            <FaTriangleExclamation
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
          )}
          {notice.message}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <FormSection
            icon={FaUser}
            title="Personal information"
            description="This is how customers and FixMate admins identify you."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id={FIELD_IDS.name}
                label="Full name"
                required
                error={errors.name}
              >
                <Input
                  id={FIELD_IDS.name}
                  name="name"
                  autoComplete="name"
                  value={values.name}
                  onChange={handleChange}
                  error={errors.name}
                  placeholder="Your full name"
                />
              </FormField>

              <FormField
                id="profile-email"
                label="Email address"
                hint="Managed by your account"
              >
                <div className="relative">
                  <FaEnvelope
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    id="profile-email"
                    name="email"
                    type="email"
                    value={values.email}
                    readOnly
                    disabled
                    className="pl-10"
                  />
                </div>
              </FormField>

              <FormField
                id={FIELD_IDS.phone}
                label="Phone number"
                error={errors.phone}
              >
                <div className="relative">
                  <FaPhone
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    id={FIELD_IDS.phone}
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={handleChange}
                    error={errors.phone}
                    placeholder="+880 1XXX-XXXXXX"
                    className="pl-10"
                  />
                </div>
              </FormField>

              <FormField
                id={FIELD_IDS.location}
                label="Service location"
                error={errors.location}
              >
                <div className="relative">
                  <FaLocationDot
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    id={FIELD_IDS.location}
                    name="location"
                    value={values.location}
                    onChange={handleChange}
                    error={errors.location}
                    placeholder="e.g. Dhaka, Bangladesh"
                    className="pl-10"
                  />
                </div>
              </FormField>

              <FormField
                id={FIELD_IDS.image}
                label="Profile photo URL"
                hint="Optional"
                error={errors.image}
                className="sm:col-span-2"
              >
                <Input
                  id={FIELD_IDS.image}
                  name="image"
                  type="url"
                  value={values.image}
                  onChange={handleChange}
                  error={errors.image}
                  placeholder="https://example.com/photo.jpg"
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            icon={FaBriefcase}
            title="Professional information"
            description="Help customers understand your expertise and availability."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id={FIELD_IDS.specialties}
                label="Specialties"
                error={errors.specialties}
                hint="Comma separated"
              >
                <Input
                  id={FIELD_IDS.specialties}
                  name="specialties"
                  value={values.specialties}
                  onChange={handleChange}
                  placeholder="e.g. AC repair, electrical, CCTV"
                />
              </FormField>

              <FormField
                id={FIELD_IDS.experience}
                label="Experience"
                hint="Optional"
                error={errors.experience}
              >
                <Input
                  id={FIELD_IDS.experience}
                  name="experience"
                  value={values.experience}
                  onChange={handleChange}
                  placeholder="e.g. 8 years"
                />
              </FormField>

              <FormField
                id={FIELD_IDS.availability}
                label="Availability"
                error={errors.availability}
              >
                <div className="relative">
                  <FaClock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    id={FIELD_IDS.availability}
                    name="availability"
                    value={values.availability}
                    onChange={handleChange}
                    placeholder="e.g. Mon–Sat, 9 AM–7 PM"
                    className="pl-10"
                  />
                </div>
              </FormField>

              <FormField
                id={FIELD_IDS.website}
                label="Website"
                hint="Optional"
                error={errors.website}
              >
                <div className="relative">
                  <FaGlobe
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    id={FIELD_IDS.website}
                    name="website"
                    type="url"
                    value={values.website}
                    onChange={handleChange}
                    error={errors.website}
                    placeholder="https://your-site.com"
                    className="pl-10"
                  />
                </div>
              </FormField>

              <FormField
                id={FIELD_IDS.bio}
                label="About you"
                hint={`${values.bio.trim().length}/600`}
                error={errors.bio}
                className="sm:col-span-2"
              >
                <Textarea
                  id={FIELD_IDS.bio}
                  name="bio"
                  value={values.bio}
                  onChange={handleChange}
                  placeholder="Share your background, certifications, and the kind of work you enjoy."
                  rows={5}
                  maxLength={600}
                />
              </FormField>
            </div>
          </FormSection>

          <div className="flex flex-col-reverse gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Changes to your name or photo are also sent to your FixMate
              account.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-5 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-all hover:from-brand-700 hover:to-brand-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
            >
              {saving ? (
                <FaSpinner className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <FaFloppyDisk className="h-4 w-4" aria-hidden="true" />
              )}
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>

        <aside className="space-y-5">
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
            <div className="h-20 bg-linear-to-r from-brand-600 to-indigo-600" />

            <div className="px-5 pb-5">
              <div className="-mt-10 flex items-end justify-between gap-3">
                <ProfileAvatar
                  name={values.name}
                  image={values.image}
                  className="h-20 w-20 text-2xl"
                />

                <RoleBadge role={sessionUser?.role || "technician"} />
              </div>

              <h2 className="mt-3 truncate text-lg font-bold tracking-tight text-slate-900">
                {values.name || "Technician"}
              </h2>
              <p className="truncate text-sm text-slate-500">
                {values.email || "—"}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                    sessionUser?.emailVerified
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                      : "bg-amber-50 text-amber-700 ring-amber-200"
                  }`}
                >
                  {sessionUser?.emailVerified ? (
                    <FaCircleCheck className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <FaCircleExclamation
                      className="h-3 w-3"
                      aria-hidden="true"
                    />
                  )}
                  {sessionUser?.emailVerified
                    ? "Email verified"
                    : "Email unverified"}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  <FaIdCard className="h-3 w-3" aria-hidden="true" />
                  {sessionUser?.createdAt
                    ? `Joined ${formatDate(sessionUser.createdAt)}`
                    : "Technician"}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-slate-600">
                    Profile completeness
                  </span>
                  <span className="font-semibold text-slate-900">
                    {completion}%
                  </span>
                </div>

                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-brand-600 to-brand-400 transition-all duration-500"
                    style={{ width: `${completion}%` }}
                  />
                </div>

                <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                  Add your phone, location, specialties, and bio so customers
                  can get to know you.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <FaShieldHalved className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold text-slate-900">
                Public visibility
              </h2>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Customers can only discover you through services that an admin
              has approved. Your email address is never shown publicly.
            </p>

            <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <FaCircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Contact details stay private
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-slate-500 ring-1 ring-slate-200">
                <FaArrowRotateLeft className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold text-slate-900">
                Preview data
              </h2>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              This dashboard uses temporary mock services, bookings, and profile
              details stored in your browser. Reset them to restore the demo
              dataset.
            </p>

            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-slate-900"
            >
              <FaPenToSquare className="h-3 w-3" aria-hidden="true" />
              Reset preview data
            </button>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetMockData();
          window.location.reload();
        }}
        title="Reset all preview data?"
        description="Your mock services, bookings, activities, and professional profile details will return to the original demo dataset. This does not change your FixMate account name or email."
        confirmLabel="Reset preview data"
        cancelLabel="Keep my data"
      />
    </div>
  );
}
