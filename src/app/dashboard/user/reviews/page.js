"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageSquareQuote, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorBox, PageHeader, Stars } from "@/components/dashboard-ui";
import { apiFetch } from "@/lib/api";
import { formatDate, getImageUrl } from "@/lib/utils";

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/reviews/my");
      setReviews(res.data || []);
    } catch (err) {
      setError(err.message || "Could not load your reviews.");
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const average = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length;
  }, [reviews]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={MessageSquareQuote}
        title="My Reviews"
        description="Reviews you've written for delivered orders. Reviews help other buyers shop with confidence."
      />

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {!loading && reviews.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Reviews Written</p>
            <p className="mt-1 text-2xl font-extrabold">{reviews.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Average Rating Given</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="text-2xl font-extrabold">{average.toFixed(1)}</p>
              <Stars rating={average} size={16} />
            </div>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">5-Star Reviews</p>
            <p className="mt-1 text-2xl font-extrabold">{reviews.filter((r) => r.rating === 5).length}</p>
          </Card>
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="flex gap-4 p-4">
              <Skeleton className="h-20 w-24 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </Card>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="You haven't written any reviews yet"
          description="Once an order is delivered, open the order details page to rate the seller and share your experience."
          action={
            <Button asChild>
              <Link href="/dashboard/user/orders">Go to My Orders</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
              <Link
                href={review.listing?.id ? `/listings/${review.listing.id}` : "/listings"}
                className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-24 sm:w-32"
              >
                <Image
                  src={getImageUrl(review.listing?.images)}
                  alt={review.listing?.title || "Reviewed item"}
                  fill
                  sizes="(max-width: 640px) 100vw, 128px"
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={review.listing?.id ? `/listings/${review.listing.id}` : "/listings"}
                      className="font-bold text-foreground transition hover:text-primary dark:hover:text-blue-400"
                    >
                      {review.listing?.title || "Listing unavailable"}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Stars rating={review.rating} size={15} />
                      <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                    <Star className="h-3 w-3 fill-current" /> {review.rating}/5
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {review.comment}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
