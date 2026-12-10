
"use client";

import Link from "next/link";
import {
  FiXCircle,
  FiRefreshCw,
  FiCalendar,
  FiHome,
} from "react-icons/fi";

export default function PaymentCancelPage() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-lg">

        {/* Cancel Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
          <FiXCircle size={42} className="text-red-600" />
        </div>

        {/* Heading */}
        <h1 className="mt-6 text-2xl font-bold text-gray-800">
          Payment Cancelled
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          Your payment was not completed. Don&apos;t worry,
          your booking is still available.
          You can try making the payment again.
        </p>

        {/* Payment Status */}
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-700">
            Payment Status: Unpaid
          </p>
          <p className="mt-1 text-xs text-amber-600">
            No successful payment has been confirmed.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-7 space-y-3">

          <Link
            href="/dashboard/customer/my-bookings"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
          >
            <FiRefreshCw size={18} />
            Try Payment Again
          </Link>

          <Link
            href="/dashboard/customer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <FiHome size={18} />
            Customer Dashboard
          </Link>

        </div>

      </div>
    </div>
  );
}
