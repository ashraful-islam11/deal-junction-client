"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageSquareQuote, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  EmptyState,
  ErrorBox,
  PageHeader,
  Pagination,
  Stars,
  TableSkeleton,
} from "@/components/dashboard-ui";
import { apiFetch } from "@/lib/api";
import { formatDateTime, getImageUrl } from "@/lib/utils";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`/api/admin/reviews?page=${page}&limit=10`);
      setReviews(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Could not load reviews.");
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/reviews/${deleteTarget.id}`, { method: "DELETE" });
      toast.success(res.message || "Review deleted.");
      setDeleteTarget(null);
      if (reviews.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await load();
      }
    } catch (err) {
      toast.error(err.message || "Could not delete the review.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={MessageSquareQuote}
        title="Reviews"
        description="Moderate buyer reviews. Delete reviews that contain spam, abuse or personal information."
      />

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title="No reviews yet"
          description="Buyers can leave reviews after an order is marked as delivered. Reviews will appear here for moderation."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reviewer</th>
                  <th className="px-4 py-3 font-semibold">Listing / Seller</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Comment</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reviews.map((review) => (
                  <tr key={review.id} className="transition hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-muted">
                          {review.reviewer?.profileImage ? (
                            <Image
                              src={review.reviewer.profileImage}
                              alt={review.reviewer?.name || "Reviewer"}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center bg-primary text-[11px] font-bold text-white">
                              {(review.reviewer?.name || "U").slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[140px] truncate font-semibold text-foreground">
                            {review.reviewer?.name || "Buyer"}
                          </p>
                          <p className="max-w-[150px] truncate text-xs text-muted-foreground">
                            {review.reviewer?.email || ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={getImageUrl(review.listing?.images)}
                            alt={review.listing?.title || "Listing"}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          {review.listing?.id ? (
                            <Link
                              href={`/listings/${review.listing.id}`}
                              className="block max-w-[180px] truncate font-semibold text-foreground hover:text-primary dark:hover:text-blue-400"
                            >
                              {review.listing?.title || "Listing"}
                            </Link>
                          ) : (
                            <p className="max-w-[180px] truncate font-semibold">Listing unavailable</p>
                          )}
                          <p className="max-w-[180px] truncate text-xs text-muted-foreground">
                            Seller: {review.seller?.businessName || review.seller?.name || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Stars rating={review.rating} size={14} />
                        <span className="text-xs font-bold text-muted-foreground">{review.rating}/5</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p
                        className="max-w-[280px] whitespace-pre-line break-words text-sm text-muted-foreground"
                        title={review.comment}
                      >
                        {review.comment}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      {formatDateTime(review.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleteTarget(review)}
                        aria-label={`Delete review by ${review.reviewer?.name || "buyer"}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination ? (
            <div className="border-t border-border px-4 pb-4">
              <Pagination pagination={pagination} onPageChange={setPage} />
            </div>
          ) : null}
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        title="Delete this review?"
        description={
          deleteTarget
            ? `The ${deleteTarget.rating}-star review by ${deleteTarget.reviewer?.name || "this buyer"} for "${deleteTarget.listing?.title || "this listing"}" will be permanently removed.`
            : ""
        }
        confirmLabel="Delete Review"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
