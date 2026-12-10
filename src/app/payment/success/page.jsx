"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { FiCheckCircle, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import { apiRequest } from "@/lib/api-client";

export default function PaymentSuccessPage() {
  const [loading, setLoading] = useState(true);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function verifyPayment() {
      try {
        const sessionId = new URLSearchParams(
          window.location.search
        ).get("session_id");

        if (!sessionId) {
          throw new Error("Stripe session ID not found");
        }

        // Verify payment through the same-origin Express proxy.
        const data = await apiRequest(
          `/api/payments/session/${encodeURIComponent(sessionId)}`
        );

        if (data.paymentStatus === "paid") {
          setPaid(true);
        } else {
          throw new Error("Payment has not been confirmed yet");
        }
      } catch (err) {
        setError(err.message || "Payment verification failed");
      } finally {
        setLoading(false);
      }
    }

    verifyPayment();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <FiRefreshCw className="animate-spin text-indigo-600" size={32} />
        <p className="ml-3">Verifying your payment...</p>
      </div>
    );
  }

  if (error || !paid) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <FiAlertCircle size={50} className="text-red-500" />

        <h1 className="mt-4 text-2xl font-bold">
          Payment Verification Failed
        </h1>

        <p className="mt-3 text-gray-500">
          {error || "Payment is not confirmed."}
        </p>

        <Link
          href="/dashboard/customer/my-bookings"
          className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-white"
        >
          My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-lg">
        <FiCheckCircle
          size={60}
          className="mx-auto text-green-600"
        />

        <h1 className="mt-6 text-2xl font-bold text-green-600">
          Payment Successful!
        </h1>

        <p className="mt-3 text-gray-600">
          Thank you for choosing FixMate!
          Your payment has been successfully received.
        </p>

        <p className="mt-3 text-sm text-gray-500">
          Your booking payment is confirmed.
          For any assistance, please contact FixMate Support.
        </p>

        <Link
          href="/dashboard/customer/my-bookings"
          className="mt-7 block rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          View My Bookings
        </Link>
      </div>
    </div>
  );
}