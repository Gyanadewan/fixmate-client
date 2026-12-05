"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  FaCircleCheck,
  FaMagnifyingGlass,
  FaSpinner,
  FaUserShield,
  FaUsers,
} from "react-icons/fa6";

import { RoleBadge, UserAvatar } from "@/components/shared/UserMenu";
import { formatDate } from "@/lib/technician/utils";

import { useAdminData } from "../AdminDataProvider";
import AdminErrorNotice from "../AdminErrorNotice";
import EmptyState from "../../technician/ui/EmptyState";
import PageHeader from "../../technician/ui/PageHeader";

const ROLE_FILTERS = [
  { value: "all", label: "All users" },
  { value: "customer", label: "Customers" },
  { value: "technician", label: "Technicians" },
  { value: "admin", label: "Admins" },
];

const ROLE_OPTIONS = ["customer", "technician", "admin"];

export default function AdminUsersContent() {
  const { users, currentUser, loading, error, updateUserRole, refresh } =
    useAdminData();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState("");

  const counts = useMemo(() => {
    const result = { all: users.length, customer: 0, technician: 0, admin: 0 };

    users.forEach((user) => {
      const role = String(user.role || "customer").toLowerCase();
      if (result[role] !== undefined) result[role] += 1;
    });

    return result;
  }, [users]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((user) => {
      const role = String(user.role || "customer").toLowerCase();

      if (filter !== "all" && role !== filter) return false;
      if (!term) return true;

      return [user.name, user.email, role]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [filter, search, users]);

  async function handleRoleChange(user, role) {
    if (role === (user.role || "customer")) return;

    setBusyId(user.id);

    try {
      await updateUserRole(user.id, role);
      toast.success(`${user.name || user.email} is now a ${role}.`);
    } catch (error) {
      toast.error(error.message || "Failed to update the user role.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Accounts"
        title="Users"
        description="Review every FixMate account and update roles when access needs to change."
        actions={
          <button
            type="button"
            onClick={refresh}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            Refresh
          </button>
        }
      />

      <AdminErrorNotice message={error} />

      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:p-5">
        <div className="relative">
          <FaMagnifyingGlass
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email, or role"
            aria-label="Search users"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {ROLE_FILTERS.map((item) => {
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={active}
                className={`inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  active
                    ? "bg-brand-600 text-white shadow-sm shadow-brand-600/25"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20" : "bg-white text-slate-500"
                  }`}
                >
                  {counts[item.value]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FaUsers}
          title="No users found"
          description={
            users.length === 0
              ? "No FixMate accounts exist yet."
              : "Try a different search or role filter."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
          <ul className="divide-y divide-slate-100">
            {filtered.map((user) => {
              const role = String(user.role || "customer").toLowerCase();
              const isSelf = currentUser?.id === user.id;

              return (
                <li
                  key={user.id}
                  className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      user={{ name: user.name, image: user.image }}
                      className="ring-slate-100"
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {user.name || "Unnamed user"}
                        </p>
                        {isSelf && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            <FaUserShield
                              className="h-2.5 w-2.5"
                              aria-hidden="true"
                            />
                            You
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <RoleBadge role={role} />
                        <span>Joined {formatDate(user.createdAt)}</span>
                        {user.emailVerified ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600">
                            <FaCircleCheck
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            Verified
                          </span>
                        ) : (
                          <span>Email not verified</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <label
                      htmlFor={`role-${user.id}`}
                      className="text-xs font-medium text-slate-500"
                    >
                      Role
                    </label>
                    <select
                      id={`role-${user.id}`}
                      value={role}
                      onChange={(event) =>
                        handleRoleChange(user, event.target.value)
                      }
                      disabled={isSelf || busyId === user.id}
                      className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                    >
                      {ROLE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option.charAt(0).toUpperCase() + option.slice(1)}
                        </option>
                      ))}
                    </select>

                    {busyId === user.id && (
                      <FaSpinner
                        className="h-4 w-4 animate-spin text-brand-600"
                        aria-label="Updating role"
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
