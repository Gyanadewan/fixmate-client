
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { FiStar, FiMessageSquare } from "react-icons/fi";

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function ReviewsPage() {
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    async function fetchReviews() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/reviews/my-reviews",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error || "Failed to fetch reviews."
          );
        }

        setReviews(
          Array.isArray(data)
            ? data
            : data.reviews || []
        );
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchReviews();
  }, [isPending, user, router]);

  if (isPending || !user) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="text-sm text-gray-500">
          Checking your account...
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">
          My Reviews
        </h1>

        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            Loading your reviews...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Reviews
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Your feedback and technician ratings.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-600">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!error && reviews.length === 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
          <FiMessageSquare
            size={35}
            className="mx-auto text-gray-400"
          />

          <h2 className="mt-4 font-bold text-gray-800">
            No reviews yet
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Your submitted reviews will appear here.
          </p>
        </div>
      )}

      {/* Reviews */}
      {!error && reviews.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {reviews.map((review) => {
            const id = review._id || review.id;

            const technician =
              review.technicianName ||
              review.technician?.name ||
              "Unknown Technician";

            const service =
              review.serviceTitle ||
              review.service?.title ||
              review.service?.name ||
              "Unknown Service";

            const rating = Math.min(
              5,
              Math.max(0, Number(review.rating) || 0)
            );

            const comment =
              review.comment ||
              review.feedback ||
              "No comment provided.";

            const date =
              review.createdAt ||
              review.date;

            return (
              <div
                key={id}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
                    {service}
                  </span>

                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <FiStar
                        key={index}
                        size={15}
                        fill={
                          index < rating
                            ? "currentColor"
                            : "none"
                        }
                      />
                    ))}
                  </div>
                </div>

                <h2 className="mt-5 font-bold text-gray-800">
                  {technician}
                </h2>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  &ldquo;{comment}&rdquo;
                </p>

                <p className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-400">
                  Reviewed on {formatDate(date)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
