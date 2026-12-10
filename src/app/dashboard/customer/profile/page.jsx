
"use client";

import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";

export default function CustomerProfilePage() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    if (!user) return;

    // Sync the editable fields once the Better Auth session resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfile({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || user.phoneNumber || "",
      address: user.address || "",
    });
  }, [user]);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });

    setSaved(false);
  };

  const handleCancel = () => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || user?.phoneNumber || "",
      address: user?.address || "",
    });
    setError("");
    setEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = profile.name.trim();

    if (!name) {
      setError("Please enter your full name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSaved(false);

      // Better Auth endpoint (declared in src/lib/auth.js additionalFields).
      const { error: updateError } = await authClient.updateUser({
        name,
        phone: profile.phone.trim(),
        address: profile.address.trim(),
      });

      if (updateError) {
        throw new Error(
          updateError.message || "Unable to update your profile."
        );
      }

      await refetch();

      setEditing(false);
      setSaved(true);
    } catch (err) {
      setError(err.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { name: "name", label: "Full Name", icon: FiUser },
    { name: "email", label: "Email Address", icon: FiMail },
    { name: "phone", label: "Phone Number", icon: FiPhone },
    { name: "address", label: "Address", icon: FiMapPin },
  ];

  if (isPending) {
    return <p className="p-6">Loading profile...</p>;
  }

  if (!user) {
    return <p className="p-6">Please sign in to view your profile.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage your personal information.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          <FiCheckCircle size={18} />
          Your profile has been updated.
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          <FiAlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8 flex flex-wrap items-center gap-4 border-b border-gray-100 pb-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-3xl font-bold text-indigo-600">
            {profile.name.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {profile.name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {profile.email}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 md:grid-cols-2">
            {fields.map((field) => {
              const Icon = field.icon;

              return (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    {field.label}
                  </label>

                  <div className="relative">
                    <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                    <input
                      type={field.name === "email" ? "email" : "text"}
                      name={field.name}
                      value={profile[field.name]}
                      onChange={handleChange}
                      disabled={!editing || field.name === "email"}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {!editing ? (
              <button
                type="button"
                onClick={() => {
                  setSaved(false);
                  setError("");
                  setEditing(true);
                }}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-60"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
