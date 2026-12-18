"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { FiStar } from "react-icons/fi";

import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { useKeyedResource } from "@/hooks/useKeyedResource";
import { createOrderReview, getOrderReview } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/partnerClient";

const RATINGS = [1, 2, 3, 4, 5];

type OrderReviewFormProps = { orderId: string };

export default function OrderReviewForm({ orderId }: OrderReviewFormProps) {
  const t = useTranslations("Cart");
  const [reloadToken, setReloadToken] = useState(0);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data } = useKeyedResource(`review|${orderId}|${reloadToken}`, () =>
    getOrderReview(orderId),
  );

  if (!data) return null;

  if (data.review) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-5 shadow-sm">
        <h2 className="text-lg font-bold text-charcoal">
          {t("order.review.thanks")}
        </h2>
        <p
          role="img"
          aria-label={t("order.review.starLabel", { count: data.review.rating })}
          className="text-accent"
        >
          {"★".repeat(data.review.rating)}
          {"☆".repeat(RATINGS.length - data.review.rating)}
        </p>
        {data.review.status === "PENDING" && (
          <p className="text-sm text-muted">{t("order.review.pending")}</p>
        )}
      </div>
    );
  }

  if (!data.canReview) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    if (rating === 0) {
      setError(t("order.review.ratingError"));
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await createOrderReview(orderId, { rating, comment: comment.trim() });
      setReloadToken((previous) => previous + 1);
    } catch (submitError) {
      const alreadyReviewed =
        submitError instanceof ApiError && submitError.status === 409;

      setError(
        t(alreadyReviewed ? "order.review.alreadyError" : "order.review.submitError"),
      );

      if (alreadyReviewed) setReloadToken((previous) => previous + 1);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-6"
    >
      <h2 className="text-lg font-bold text-charcoal">{t("order.review.title")}</h2>

      <div
        role="radiogroup"
        aria-label={t("order.review.ratingLabel")}
        className="flex gap-1"
      >
        {RATINGS.map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={t("order.review.starLabel", { count: value })}
            onClick={() => setRating(value)}
            className="cursor-pointer text-sun transition-transform hover:scale-110"
          >
            <FiStar
              size={28}
              fill={value <= rating ? "currentColor" : "none"}
              aria-hidden
            />
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="order-review-comment"
          className="text-sm font-medium text-charcoal"
        >
          {t("order.review.commentLabel")}
        </label>
        <div className="rounded-xl border border-border bg-background px-4 py-3 transition-colors focus-within:border-accent">
          <Textarea
            id="order-review-comment"
            name="comment"
            rows={4}
            maxLength={1000}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="accent"
        disabled={isSubmitting}
        className="w-full sm:w-auto sm:self-start"
      >
        {t("order.review.submit")}
      </Button>
    </form>
  );
}