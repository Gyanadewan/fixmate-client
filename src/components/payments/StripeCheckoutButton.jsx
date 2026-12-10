
"use client";

import { useState } from "react";
import {
  FiCreditCard,
  FiRefreshCw,
  FiAlertCircle,
} from "react-icons/fi";
import { apiRequest } from "@/lib/api-client";

export default function StripeCheckoutButton({ booking }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePayment() {
    try {
      setLoading(true);
      setError("");

      // Same-origin request: the Next.js rewrite proxies it to Express and
      // forwards the Better Auth cookie used by the payment endpoints.
      const data = await apiRequest("/api/payments/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId: booking._id || booking.id,
        }),
      });

      const checkoutUrl = data.checkoutUrl || data.url;

      if (!checkoutUrl) {
        throw new Error("Stripe checkout URL not found");
      }

      // Redirect to Stripe Checkout
      window.location.assign(checkoutUrl);

    } catch (err) {
      setError(err.message || "Payment failed");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        onClick={handlePayment}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <FiRefreshCw className="animate-spin" />
            Redirecting to Stripe...
          </>
        ) : (
          <>
            <FiCreditCard size={18} />
            Pay Now
          </>
        )}
      </button>

      {error && (
        <p className="flex items-center gap-2 text-sm text-red-600">
          <FiAlertCircle size={16} />
          {error}
        </p>
      )}
    </div>
  );
}
