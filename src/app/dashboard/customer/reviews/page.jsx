

import { FiStar } from "react-icons/fi";

const reviews = [
  {
    id: 1,
    technician: "Rahim Ahmed",
    service: "AC Repair",
    rating: 5,
    comment: "Excellent service. Very professional technician.",
    date: "Dec 01, 2026",
  },
  {
    id: 2,
    technician: "Karim Hasan",
    service: "Plumbing Service",
    rating: 4,
    comment: "Good work and friendly behavior.",
    date: "Nov 25, 2026",
  },
];

export default function ReviewsPage() {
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

      <div className="grid gap-5 md:grid-cols-2">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
                {review.service}
              </span>

              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, index) => (
                  <FiStar
                    key={index}
                    size={15}
                    fill={index < review.rating ? "currentColor" : "none"}
                  />
                ))}
              </div>
            </div>

            <h2 className="mt-5 font-bold text-gray-800">
              {review.technician}
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              &ldquo;{review.comment}&rdquo;
            </p>

            <p className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-400">
              Reviewed on {review.date}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

