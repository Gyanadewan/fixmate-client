
"use client";

import { useState } from "react";
import {
  FiCreditCard,
  FiRefreshCw,
  FiAlertCircle,
} from "react-icons/fi";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function StripeCheckoutButton({ booking }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePayment() {
    try {
      setLoading(true);
      setError("");

      // Get JWT token
      const tokenResponse = await fetch(
        `${API_URL}/api/auth/token`,
        {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        }
      );

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenData.token) {
        throw new Error(
          tokenData.message || "Authentication failed"
        );
      }

      // Create Stripe Checkout Session
      const response = await fetch(
        `${API_URL}/api/payments/create-checkout`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            bookingId: booking._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to create payment session"
        );
      }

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
