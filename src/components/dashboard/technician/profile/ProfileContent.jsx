"use client";

import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCamera,
  FiEdit3,
  FiSave,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
  FiShield,
  FiImage,
} from "react-icons/fi";

function profileFromUser(user) {
  return {
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    image: user?.image || "",
  };
}

async function uploadImageToImgBB(file) {
  // Only variables prefixed with NEXT_PUBLIC_ are available in the browser.
 const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

console.log("ImgBB API Key Loaded:", !!apiKey);

if (!apiKey) {
  throw new Error("ImgBB API key is missing.");
}

  const formData = new FormData();
  formData.append("image", file);

  const uploadResponse = await fetch(
    `https://api.imgbb.com/1/upload?key=${apiKey}`,
    {
      method: "POST",
      body: formData,
    }
  );

  const uploadData = await uploadResponse.json().catch(() => null);

  if (!uploadResponse.ok || !uploadData?.success) {
    throw new Error(uploadData?.error?.message || "Image upload failed.");
  }

  return uploadData.data.url;
}

export default function CustomerProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // Loading
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  // Not Logged In
  if (!user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">
          Please sign in to view your profile.
        </p>
      </div>
    );
  }

  // Keying by account id resets the form when a different account signs in,
  // without an effect that mirrors session data into component state.
  return (
    <CustomerProfileContent
      key={user.id || user.email}
      user={user}
    />
  );
}

function CustomerProfileContent({ user }) {
  // Committed (displayed) profile data. Updated only after a successful save.
  const [profile, setProfile] = useState(() => profileFromUser(user));
  // Local, editable copy of the form values. `null` means "not editing".
  const [draft, setDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(user.image || "");
  const [removeImage, setRemoveImage] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const fileInputRef = useRef(null);
  const previewBlobRef = useRef("");

  const isEditing = draft !== null;
  const formValues = draft ?? profile;

  const releasePreviewBlob = () => {
    if (previewBlobRef.current) {
      URL.revokeObjectURL(previewBlobRef.current);
      previewBlobRef.current = "";
    }
  };

  // Release any object URL created for the local preview on unmount.
  useEffect(() => {
    return () => {
      if (previewBlobRef.current) {
        URL.revokeObjectURL(previewBlobRef.current);
        previewBlobRef.current = "";
      }
    };
  }, []);

  // Start Editing
  const handleStartEdit = () => {
    setMessage({ type: "", text: "" });
    setDraft({ ...profile });
  };

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setDraft((prev) => ({
      ...(prev ?? profile),
      [name]: value,
    }));
  };

  // Select Profile Image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage({
        type: "error",
        text: "Please select JPG, PNG or WEBP image.",
      });

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({
        type: "error",
        text: "Image size must be less than 5MB.",
      });

      e.target.value = "";
      return;
    }

    releasePreviewBlob();
    const previewUrl = URL.createObjectURL(file);
    previewBlobRef.current = previewUrl;

    setImageFile(file);
    setImagePreview(previewUrl);
    setRemoveImage(false);
    setMessage({ type: "", text: "" });
  };

  // Remove Profile Image
  const handleRemoveImage = () => {
    releasePreviewBlob();
    setImageFile(null);
    setImagePreview("");
    setRemoveImage(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setMessage({ type: "", text: "" });
  };

  // Cancel Editing
  const handleCancel = () => {
    releasePreviewBlob();
    setDraft(null);
    setImageFile(null);
    setImagePreview(profile.image || "");
    setRemoveImage(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setMessage({ type: "", text: "" });
  };

  // Save Profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    const values = draft ?? profile;

    if (!values.name.trim()) {
      setMessage({
        type: "error",
        text: "Full name is required.",
      });
      return;
    }

    setIsSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const updates = {
        name: values.name.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
      };

      let nextImage = profile.image || "";
      let imageChanged = false;
      let imageError = "";

      // Upload Image to ImgBB. A photo failure must not block the text updates.
      if (imageFile) {
        try {
          nextImage = await uploadImageToImgBB(imageFile);
          updates.image = nextImage;
          imageChanged = true;
        } catch (uploadError) {
          imageError = uploadError.message || "Profile photo upload failed.";
        }
      } else if (removeImage) {
        nextImage = "";
        updates.image = "";
        imageChanged = true;
      }

      // Update Better Auth User. A successful update also refreshes the
      // Better Auth session automatically, so no manual refetch() is needed.
      const { error } = await authClient.updateUser(updates);

      if (error) {
        throw new Error(error.message || "Profile update failed.");
      }

      const savedProfile = {
        ...profile,
        name: updates.name,
        email: profile.email || user.email || "",
        phone: updates.phone,
        address: updates.address,
        image: imageChanged ? nextImage : profile.image,
      };

      setProfile(savedProfile);
      setDraft(null);
      releasePreviewBlob();
      setImageFile(null);
      setRemoveImage(false);
      setImagePreview(savedProfile.image);
      if (fileInputRef.current) fileInputRef.current.value = "";

      if (imageError) {
        setMessage({
          type: "error",
          text: `Profile details saved, but your photo could not be uploaded: ${imageError}`,
        });
      } else {
        setMessage({
          type: "success",
          text: "Your profile has been updated successfully!",
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Something went wrong.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const avatarLetter = profile.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <FiUser />
            Customer Account
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your personal information and account settings.
          </p>
        </div>

        {/* Notification */}
        {message.text && (
          <div
            className={`mb-6 flex items-center gap-3 rounded-xl border p-4 ${
              message.type === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.type === "success" ? (
              <FiCheckCircle className="shrink-0" size={20} />
            ) : (
              <FiAlertCircle className="shrink-0" size={20} />
            )}

            <p className="text-sm font-medium">{message.text}</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Profile Summary */}
          <div className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="h-28 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600" />

            <div className="px-6 pb-7">
              <div className="-mt-14 flex flex-col items-center text-center">

                {/* Profile Image */}
                <div className="relative">
                  <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-indigo-100 shadow-lg">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-4xl font-bold text-indigo-600">
                        {avatarLetter}
                      </span>
                    )}
                  </div>

                  {/* Camera Button */}
                  <label
                    htmlFor="profileImage"
                    className="absolute bottom-1 right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-md transition hover:bg-indigo-700"
                    title="Upload profile image"
                  >
                    <FiCamera size={17} />
                  </label>

                  <input
                    ref={fileInputRef}
                    id="profileImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    disabled={isSaving}
                    className="hidden"
                  />
                </div>

                <h2 className="mt-4 text-xl font-bold text-slate-900">
                  {profile.name || "Your Name"}
                </h2>

                <p className="mt-1 break-all text-sm text-slate-500">
                  {user.email}
                </p>

                <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700">
                  <FiShield size={14} />
                  Customer Account
                </span>
              </div>

              {/* Image Actions */}
              <div className="mt-7 space-y-3">

                <label
                  htmlFor="profileImage"
                  className={`flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 ${
                    isSaving
                      ? "pointer-events-none cursor-not-allowed opacity-50"
                      : "cursor-pointer"
                  }`}
                >
                  <FiCamera size={17} />
                  Upload Profile Photo
                </label>

                {imagePreview && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={!isEditing || isSaving}
                    className="w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove Photo
                  </button>
                )}

                <p className="text-center text-xs leading-5 text-slate-400">
                  JPG, PNG or WEBP. Maximum file size 5MB.
                </p>
              </div>

              {/* Account Details */}
              <div className="mt-6 border-t border-slate-100 pt-5">

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Account Role</span>

                  <span className="font-semibold capitalize text-slate-800">
                    {user.role || "Customer"}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Account Status</span>

                  <span className="flex items-center gap-1.5 font-semibold text-green-600">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Active
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

              {/* Card Header */}
              <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Personal Information
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Update your personal details below.
                  </p>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <FiEdit3 size={16} />
                    Edit Profile
                  </button>
                )}
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 sm:p-8">

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

                  {/* Full Name */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Full Name
                    </label>

                    <div className="relative">
                      <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                      <input
                        type="text"
                        name="name"
                        value={formValues.name}
                        onChange={handleChange}
                        disabled={!isEditing || isSaving}
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-80"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Email Address
                    </label>

                    <div className="relative">
                      <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                      <input
                        type="email"
                        value={formValues.email}
                        disabled
                        className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-3.5 pl-11 pr-4 text-sm text-slate-500 outline-none"
                      />
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      Email address cannot be changed here.
                    </p>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Phone Number
                    </label>

                    <div className="relative">
                      <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                      <input
                        type="tel"
                        name="phone"
                        value={formValues.phone}
                        onChange={handleChange}
                        disabled={!isEditing || isSaving}
                        placeholder="Enter your phone number"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-80"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Address
                    </label>

                    <div className="relative">
                      <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                      <input
                        type="text"
                        name="address"
                        value={formValues.address}
                        onChange={handleChange}
                        disabled={!isEditing || isSaving}
                        placeholder="Enter your address"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-80"
                      />
                    </div>
                  </div>
                </div>

                {/* Account Security */}
                <div className="mt-8 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">

                  <div className="flex items-start gap-3">
                    <FiShield
                      className="mt-0.5 shrink-0 text-indigo-600"
                      size={19}
                    />

                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">
                        Your Account Security
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Your account information is protected. Keep your contact details up to date so technicians can reach you when needed.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                {isEditing && (
                  <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">

                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      <FiX size={17} />
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSaving ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <FiSave size={17} />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Bottom Info */}
            <div className="mt-5 flex items-center gap-2 px-2 text-xs text-slate-400">
              <FiImage size={15} />
              Your profile photo helps technicians recognize your account.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
