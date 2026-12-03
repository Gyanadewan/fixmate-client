"use client";

import { FaCircleCheck, FaTriangleExclamation } from "react-icons/fa6";

import Modal from "./Modal";

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
}) {
  const isDanger = tone === "danger";
  const Icon = isDanger ? FaTriangleExclamation : FaCircleCheck;
  const confirmClass = isDanger
    ? "bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500 shadow-rose-600/25"
    : "bg-brand-600 hover:bg-brand-700 focus-visible:ring-brand-500 shadow-brand-600/25";
  const iconClass = isDanger
    ? "bg-rose-50 text-rose-600 ring-rose-100"
    : "bg-brand-50 text-brand-600 ring-brand-100";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className={`inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${confirmClass}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ${iconClass}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="text-sm leading-relaxed text-slate-600">{description}</p>
      </div>
    </Modal>
  );
}
