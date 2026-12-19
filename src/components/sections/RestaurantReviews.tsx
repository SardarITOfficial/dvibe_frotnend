import { getLocale, getTranslations } from "next-intl/server";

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

        <ul className="grid gap-3 sm:grid-cols-2">
          {data.reviews.map((review) => (
            <li
              key={review.id}
              className="flex flex-col gap-1.5 rounded-2xl border border-border bg-background p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="truncate font-semibold text-charcoal">
                  {review.customerName}
                </p>
                <time
                  dateTime={review.createdAt}
                  className="shrink-0 text-sm text-muted"
                >
                  {dateFormat.format(new Date(review.createdAt))}
                </time>
              </div>
              <p
                role="img"
                aria-label={t("reviewsStarLabel", { count: review.rating })}
                className="text-accent"
              >
                {"★".repeat(review.rating)}
                {"☆".repeat(MAX_RATING - review.rating)}
              </p>
              {review.comment && (
                <p className="text-sm text-ink">{review.comment}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}