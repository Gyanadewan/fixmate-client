"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  FaEnvelope,
  FaMagnifyingGlass,
  FaRotateRight,
  FaSpinner,
  FaTrashCan,
  FaTriangleExclamation,
} from "react-icons/fa6";

import { apiRequest } from "@/lib/api-client";
import { formatDateTime, getInitials } from "@/lib/technician/utils";

import { useAdminData } from "../AdminDataProvider";
import AdminErrorNotice from "../AdminErrorNotice";
import EmptyState from "../../technician/ui/EmptyState";
import Modal from "../../technician/ui/Modal";
import PageHeader from "../../technician/ui/PageHeader";

function resolveMessageId(rawMessage) {
  if (!rawMessage || typeof rawMessage !== "object") return "";

  const candidates = [rawMessage._id, rawMessage.id, rawMessage.messageId];

  for (const candidate of candidates) {
    if (candidate === null || candidate === undefined) continue;

    if (typeof candidate === "string") {
      const value = candidate.trim();
      if (value) return value;
      continue;
    }

    if (typeof candidate === "object") {
      // Handle `{ $oid: "..." }` payloads.
      if (typeof candidate.$oid === "string" && candidate.$oid.trim()) {
        return candidate.$oid.trim();
      }

      // Handle Mongo ObjectId instances (their default string form is valid).
      if (typeof candidate.toHexString === "function") {
        const value = String(candidate.toHexString()).trim();
        if (value) return value;
      }

      // Never send "[object Object]" to the API.
      continue;
    }

    const value = String(candidate).trim();
    if (value) return value;
  }

  return "";
}

function normalizeMessage(rawMessage) {
  if (!rawMessage || typeof rawMessage !== "object") return null;

  const name = String(rawMessage.name || rawMessage.fullName || "").trim();
  const email = String(rawMessage.email || "").trim();
  const subject = String(rawMessage.subject || "").trim();
  const message = String(
    rawMessage.message || rawMessage.content || ""
  ).trim();
  const createdAt =
    rawMessage.createdAt ||
    rawMessage.created_at ||
    rawMessage.date ||
    rawMessage.submittedAt ||
    null;

  return {
    id: resolveMessageId(rawMessage),
    name: name || "Unknown sender",
    email,
    subject: subject || "No subject",
    message,
    createdAt,
    status: String(rawMessage.status || "new").toLowerCase(),
  };
}

export default function AdminMessagesContent() {
  const { currentUser } = useAdminData();
  const isAdmin =
    String(currentUser?.role || "").toLowerCase() === "admin";

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const cancelledRef = useRef(false);

  const loadMessages = useCallback(
    () =>
      Promise.resolve().then(async () => {
        setLoading(true);
        setError(null);

        try {
          const data = await apiRequest("/api/contact");

          const list = Array.isArray(data)
            ? data
            : Array.isArray(data?.messages)
              ? data.messages
              : Array.isArray(data?.data)
                ? data.data
                : [];

          if (!cancelledRef.current) {
            setMessages(list.map(normalizeMessage).filter(Boolean));
          }
        } catch (requestError) {
          if (cancelledRef.current) return;

          setError(
            requestError.message || "Failed to load contact messages."
          );
        } finally {
          if (!cancelledRef.current) setLoading(false);
        }
      }),
    []
  );

  useEffect(() => {
    cancelledRef.current = false;
    loadMessages();

    return () => {
      cancelledRef.current = true;
    };
  }, [loadMessages]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return messages;

    return messages.filter((entry) =>
      [entry.name, entry.email, entry.subject, entry.message]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [messages, search]);

  const requestDelete = (entry) => {
    if (deletingId) return;
    setPendingDelete(entry);
  };

  const cancelDelete = () => {
    if (deletingId) return;
    setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deletingId) return;

    const target = pendingDelete;
    const messageId = String(target.id || "").trim();

    // Without a real ID the DELETE URL would hit the collection route and fail.
    if (!messageId) {
      setPendingDelete(null);
      toast.error(
        "This message has no valid ID, so it cannot be deleted. Refresh the list and try again."
      );
      return;
    }

    setDeletingId(messageId);

    try {
      await apiRequest(`/api/contact/${encodeURIComponent(messageId)}`, {
        method: "DELETE",
      });

      setMessages((previous) =>
        previous.filter((entry) => entry.id !== messageId)
      );
      setPendingDelete(null);
      toast.success("Contact message deleted.");
    } catch (requestError) {
      // Keep the message in the list so the admin can retry.
      toast.error(
        requestError.message ||
          "Unable to delete the contact message. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communication"
        title="Contact messages"
        description="Review the messages customers and technicians send through the public contact form."
        actions={
          <button
            type="button"
            onClick={loadMessages}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaRotateRight
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        }
      />

      <AdminErrorNotice message={error} />

      {error && !loading && (
        <button
          type="button"
          onClick={loadMessages}
          className="text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
        >
          Try again
        </button>
      )}

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5 sm:p-5">
        <div className="relative">
          <FaMagnifyingGlass
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email, subject, or message"
            aria-label="Search contact messages"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading contact messages">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FaEnvelope}
          title={
            messages.length === 0
              ? "No contact messages yet"
              : "No matching messages"
          }
          description={
            messages.length === 0
              ? "New messages from the public contact form will appear here."
              : "Try a different search term."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
          <ul className="divide-y divide-slate-100">
            {filtered.map((entry) => {
              const isDeleting = deletingId === entry.id;

              return (
                <li
                  key={entry.id}
                  className="flex flex-col gap-4 px-5 py-5 sm:px-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-xs font-bold text-brand-700 ring-1 ring-brand-100"
                        aria-hidden="true"
                      >
                        {getInitials(entry.name)}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {entry.subject}
                          </p>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-600 uppercase">
                            {entry.status}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {entry.name}
                          {entry.email ? ` · ${entry.email}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <span className="hidden text-xs text-slate-400 sm:block">
                        {formatDateTime(entry.createdAt)}
                      </span>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => requestDelete(entry)}
                          disabled={isDeleting}
                          aria-label={`Delete message from ${entry.name}`}
                          className="inline-flex h-9 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isDeleting ? (
                            <FaSpinner
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <FaTrashCan
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          {isDeleting ? "Deleting…" : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
                    {entry.message || "No message content."}
                  </p>

                  <p className="text-xs text-slate-400 sm:hidden">
                    {formatDateTime(entry.createdAt)}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <Modal
        open={Boolean(pendingDelete)}
        onClose={cancelDelete}
        title="Delete contact message?"
        description="This action cannot be undone. The message will be permanently removed."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={cancelDelete}
              disabled={Boolean(deletingId)}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              disabled={Boolean(deletingId)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm shadow-rose-600/25 transition-colors hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {deletingId ? (
                <FaSpinner
                  className="h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {deletingId ? "Deleting…" : "Delete message"}
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
            <FaTriangleExclamation
              className="h-4 w-4"
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <p className="text-sm leading-relaxed text-slate-600">
              You are about to delete the message{" "}
              <span className="font-semibold text-slate-900">
                “{pendingDelete?.subject}”
              </span>{" "}
              from{" "}
              <span className="font-semibold text-slate-900">
                {pendingDelete?.name}
              </span>
              .
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
