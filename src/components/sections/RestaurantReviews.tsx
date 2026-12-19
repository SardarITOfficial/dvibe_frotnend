import { getLocale, getTranslations } from "next-intl/server";
import { FaQuoteLeft } from "react-icons/fa";

import { getRestaurantReviews } from "@/lib/api/reviews";

const MAX_RATING = 5;

type RestaurantReviewsProps = { restaurantId: string };

export default async function RestaurantReviews({
  restaurantId,
}: RestaurantReviewsProps) {
  const [t, locale, data] = await Promise.all([
    getTranslations("RestaurantProfile"),
    getLocale(),
    getRestaurantReviews(restaurantId),
  ]);

  if (!data || data.reviews.length === 0) return null;

  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });

  return (
    <section
      aria-labelledby="restaurant-reviews-heading"
      className="pb-12 font-hero"
    >
      <div className="container mx-auto flex flex-col gap-4 px-4">
        <div className="flex flex-col gap-1">
          <h2
            id="restaurant-reviews-heading"
            className="text-3xl font-bold leading-[1.125] text-accent sm:text-4xl"
          >
            {t("reviewsTitle")}
          </h2>
          <p className="text-base text-muted">
            {t("reviewsSummary", {
              average: data.summary.average.toFixed(1),
              count: data.summary.count,
            })}
          </p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.reviews.map((review) => (
            <li
              key={review.id}
              className="relative flex h-full flex-col items-center gap-4 rounded-xl border border-border bg-background p-5 pt-10 text-center shadow-sm"
            >
              <FaQuoteLeft
                aria-hidden
                size={20}
                className="absolute left-4 top-4 text-accent/20"
              />
              {review.comment && (
                <p className="flex-1 text-sm leading-relaxed text-muted">
                  {review.comment}
                </p>
              )}
              <div className="mt-auto flex w-full flex-col items-center gap-2">
                <p
                  role="img"
                  aria-label={t("reviewsStarLabel", { count: review.rating })}
                  className="text-sun"
                >
                  {"★".repeat(review.rating)}
                  {"☆".repeat(MAX_RATING - review.rating)}
                </p>
                <div className="flex w-full flex-col gap-0.5">
                  <p className="w-full truncate text-xs font-bold uppercase tracking-wide text-charcoal">
                    {review.customerName}
                  </p>
                  <time
                    dateTime={review.createdAt}
                    className="text-xs text-muted"
                  >
                    {dateFormat.format(new Date(review.createdAt))}
                  </time>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}