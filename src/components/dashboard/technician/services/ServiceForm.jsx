"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaCircleInfo,
  FaCirclePlus,
  FaCloudArrowUp,
  FaImage,
  FaLocationDot,
  FaScrewdriverWrench,
  FaSpinner,
  FaTrashCan,
  FaWallet,
} from "react-icons/fa6";

import { SERVICE_CATEGORIES, SERVICE_LOCATIONS } from "@/lib/mock/technicianData";
import { formatCurrency } from "@/lib/technician/utils";

import {
  FormField,
  FormSection,
  Input,
  Select,
  Textarea,
} from "../ui/FormControls";
import ServiceImage from "../ui/ServiceImage";

const EMPTY_VALUES = {
  title: "",
  category: "",
  description: "",
  price: "",
  image: "",
  location: "",
  experience: "",
};

const FIELD_IDS = {
  title: "service-title",
  category: "service-category",
  description: "service-description",
  price: "service-price",
  image: "service-image-url",
  location: "service-location",
  experience: "service-experience",
};

function validate(values) {
  const errors = {};
  const description = values.description.trim();
  const price = Number(values.price);

  if (!values.title.trim()) {
    errors.title = "Please enter a service title.";
  } else if (values.title.trim().length < 5) {
    errors.title = "Use at least 5 characters so customers know what you offer.";
  }

  if (!values.category) {
    errors.category = "Choose the category that best fits this service.";
  }

  if (!description) {
    errors.description = "Please describe the service.";
  } else if (description.length < 30) {
    errors.description = "Add at least 30 characters describing what is included.";
  }

  if (!values.price) {
    errors.price = "Please enter a price.";
  } else if (!Number.isFinite(price) || price <= 0) {
    errors.price = "Enter a price greater than 0.";
  }

  if (!values.image.trim()) {
    errors.image = "Add an image URL or upload a service photo.";
  }

  if (!values.location.trim()) {
    errors.location = "Please enter the area where you provide this service.";
  }

  return errors;
}

export default function ServiceForm({
  mode = "create",
  initialValues,
  onSubmit,
  cancelHref = "/dashboard/technician/services",
}) {
  const [values, setValues] = useState(() => ({
    ...EMPTY_VALUES,
    ...initialValues,
    price:
      initialValues?.price !== undefined && initialValues?.price !== null
        ? String(initialValues.price)
        : "",
  }));
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState("");
  const [imageFileName, setImageFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEdit = mode === "edit";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setValues((previous) => ({ ...previous, [name]: value }));

    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: undefined }));
    }

    if (name === "image" && imageError) setImageError("");
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file.");
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setImageError("Please choose an image smaller than 1.5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setValues((previous) => ({
        ...previous,
        image: String(reader.result || ""),
      }));
      setImageFileName(file.name);
      setImageError("");
      setErrors((previous) => ({ ...previous, image: undefined }));
    };

    reader.onerror = () => {
      setImageError("We couldn't read that image. Please try another file.");
    };

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setValues((previous) => ({ ...previous, image: "" }));
    setImageFileName("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = validate(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstField = Object.keys(nextErrors)[0];
      document.getElementById(FIELD_IDS[firstField])?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      onSubmit?.({
        title: values.title.trim(),
        category: values.category,
        description: values.description.trim(),
        price: Number(values.price),
        image: values.image.trim(),
        location: values.location.trim(),
        experience: values.experience.trim(),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3">
        <div className="flex items-start gap-2.5">
          <FaCircleInfo
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
            aria-hidden="true"
          />
          <p className="text-sm leading-relaxed text-brand-900">
            <span className="font-semibold">
              {isEdit
                ? "Edited services go back into review."
                : "Every new service starts as pending."}
            </span>{" "}
            An admin must approve it before customers can see and book it.
          </p>
        </div>
      </div>

      <FormSection
        icon={FaScrewdriverWrench}
        title="Service details"
        description="Give customers a clear summary of what you offer."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id={FIELD_IDS.title}
            label="Service title"
            required
            error={errors.title}
            className="sm:col-span-2"
          >
            <Input
              id={FIELD_IDS.title}
              name="title"
              value={values.title}
              onChange={handleChange}
              placeholder="e.g. Split AC Installation & Service"
              error={errors.title}
              maxLength={90}
            />
          </FormField>

          <FormField
            id={FIELD_IDS.category}
            label="Category"
            required
            error={errors.category}
          >
            <Select
              id={FIELD_IDS.category}
              name="category"
              value={values.category}
              onChange={handleChange}
              error={errors.category}
            >
              <option value="">Select a category</option>
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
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
              placeholder="e.g. 5 years"
              error={errors.experience}
              maxLength={30}
            />
          </FormField>

          <FormField
            id={FIELD_IDS.description}
            label="Description"
            required
            error={errors.description}
            hint={`${values.description.trim().length}/30 min`}
            className="sm:col-span-2"
          >
            <Textarea
              id={FIELD_IDS.description}
              name="description"
              value={values.description}
              onChange={handleChange}
              placeholder="Explain what the service includes, the tools or parts you use, and anything the customer should prepare."
              error={errors.description}
              rows={5}
              maxLength={1200}
            />
          </FormField>
        </div>
      </FormSection>

      <FormSection
        icon={FaWallet}
        title="Pricing & service area"
        description="Set a clear starting price and the area you cover."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id={FIELD_IDS.price}
            label="Price"
            required
            hint="USD"
            error={errors.price}
          >
            <div className="relative">
              <span
                className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center text-sm font-medium text-slate-400"
                aria-hidden="true"
              >
                $
              </span>
              <Input
                id={FIELD_IDS.price}
                name="price"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={values.price}
                onChange={handleChange}
                placeholder="0"
                error={errors.price}
                className="pl-9"
              />
            </div>

            {values.price && Number(values.price) > 0 && (
              <p className="mt-1.5 text-xs text-slate-400">
                Customers will see {formatCurrency(Number(values.price))}.
              </p>
            )}
          </FormField>

          <FormField
            id={FIELD_IDS.location}
            label="Location"
            required
            hint="Area or city"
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
                list="service-locations"
                value={values.location}
                onChange={handleChange}
                placeholder="e.g. Dhanmondi, Dhaka"
                error={errors.location}
                className="pl-10"
                maxLength={80}
              />
            </div>
            <datalist id="service-locations">
              {SERVICE_LOCATIONS.map((location) => (
                <option key={location} value={location} />
              ))}
            </datalist>
          </FormField>
        </div>
      </FormSection>

      <FormSection
        icon={FaImage}
        title="Service image"
        description="Upload a clear photo or paste an image URL. This is shown to customers."
      >
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_13rem]">
          <div className="space-y-3">
            <label
              htmlFor="service-image-upload"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-5 py-7 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/40 focus-within:ring-2 focus-within:ring-brand-500/30 focus-within:ring-offset-2"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200">
                <FaCloudArrowUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="mt-3 text-sm font-semibold text-slate-900">
                Upload a service photo
              </span>
              <span className="mt-1 text-xs text-slate-500">
                JPG, PNG or WebP · up to 1.5 MB
              </span>
              <input
                id="service-image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>

            {imageFileName && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <p className="truncate text-xs text-slate-600">
                  {imageFileName}
                </p>
                <button
                  type="button"
                  onClick={removeImage}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  <FaTrashCan className="h-3 w-3" aria-hidden="true" />
                  Remove
                </button>
              </div>
            )}

            <FormField
              id={FIELD_IDS.image}
              label="Or use an image URL"
              required
              error={errors.image || imageError}
            >
              <Input
                id={FIELD_IDS.image}
                name="image"
                type="url"
                value={values.image.startsWith("data:") ? "" : values.image}
                onChange={(event) => {
                  setImageFileName("");
                  handleChange(event);
                }}
                placeholder="https://example.com/service.jpg"
                error={errors.image || imageError}
              />
            </FormField>

            {values.image.startsWith("data:") && (
              <p className="text-xs text-slate-400">
                A locally uploaded image is selected. Uploading is stored in
                this browser for preview purposes.
              </p>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-500">
              Preview
            </p>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <ServiceImage
                src={values.image}
                alt="Service preview"
                className="h-36 w-full"
                iconClassName="h-7 w-7"
              />
              <div className="p-3">
                <p className="line-clamp-1 text-xs font-semibold text-slate-900">
                  {values.title || "Service title"}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {values.location || "Service location"}
                </p>
                <p className="mt-1 text-sm font-bold text-brand-600">
                  {values.price && Number(values.price) > 0
                    ? formatCurrency(Number(values.price))
                    : "$0"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </FormSection>

      <div className="flex flex-col-reverse gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={cancelHref}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-5 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition-all hover:from-brand-700 hover:to-brand-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
        >
          {isSubmitting ? (
            <FaSpinner className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <FaCirclePlus className="h-4 w-4" aria-hidden="true" />
          )}
          {isEdit ? "Save & resubmit for review" : "Submit service for review"}
        </button>
      </div>
    </form>
  );
}
