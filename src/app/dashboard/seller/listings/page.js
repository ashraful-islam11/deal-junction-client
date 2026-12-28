"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Pencil, Plus, Star, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  EmptyState,
  ErrorBox,
  ListingStatusBadge,
  PageHeader,
  Pagination,
  TableSkeleton,
} from "@/components/dashboard-ui";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, getImageUrl } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

export default function SellerListingsPage() {
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") params.set("status", status);
      const res = await apiFetch(`/api/listings/mine?${params.toString()}`);
      setListings(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Could not load your listings.");
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/listings/${deleteTarget.id}`, { method: "DELETE" });
      toast.success(res.message || "Listing deleted.");
      setDeleteTarget(null);
      if (listings.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await load();
      }
    } catch (err) {
      toast.error(err.message || "Could not delete the listing.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Store}
        title="My Listings"
        description="Create, edit and manage the items you're selling. Every edit is resubmitted for admin approval."
        actions={
          <Button asChild>
            <Link href="/dashboard/seller/listings/create">
              <Plus className="h-4 w-4" /> Create Listing
            </Link>
          </Button>
        }
      />

      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Filter by status</span>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            options={STATUS_OPTIONS}
            className="w-44"
          />
        </div>
        {pagination ? (
          <p className="text-xs text-muted-foreground">
            {pagination.total} listing{pagination.total === 1 ? "" : "s"} found
          </p>
        ) : null}
      </Card>

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Store}
          title={status === "all" ? "You haven't created any listings yet" : `No ${status} listings`}
          description={
            status === "all"
              ? "List your first item with photos and details. Once an admin approves it, buyers can find it in search."
              : "Try a different status filter, or create a new listing."
          }
          action={
            <Button asChild>
              <Link href="/dashboard/seller/listings/create">
                <Plus className="h-4 w-4" /> Create Listing
              </Link>
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Listing</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Views</th>
                  <th className="px-4 py-3 font-semibold">Added</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((listing) => {
                  const isSold = listing.status === "sold";
                  return (
                    <tr key={listing.id} className="transition hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={getImageUrl(listing.images)}
                              alt={listing.title || "Listing"}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="max-w-[220px] truncate font-semibold text-foreground">
                                {listing.title}
                              </p>
                              {listing.isFeatured ? (
                                <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                              ) : null}
                            </div>
                            <p className="truncate text-xs text-muted-foreground">{listing.location}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {listing.category?.name || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-bold text-foreground">
                        {formatCurrency(listing.price)}
                      </td>
                      <td className="px-4 py-3">
                        <ListingStatusBadge status={listing.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{listing.views || 0}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {formatDate(listing.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button variant="ghost" size="iconSm" asChild title="View listing">
                            <Link href={`/listings/${listing.id}`} aria-label={`View ${listing.title}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          {isSold ? (
                            <Button
                              variant="ghost"
                              size="iconSm"
                              disabled
                              title="Sold listings cannot be edited"
                              aria-label="Sold listing cannot be edited"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button variant="ghost" size="iconSm" asChild title="Edit listing">
                              <Link
                                href={`/dashboard/seller/listings/${listing.id}/edit`}
                                aria-label={`Edit ${listing.title}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Link>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="iconSm"
                            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50"
                            disabled={isSold}
                            title={isSold ? "Sold listings cannot be deleted" : "Delete listing"}
                            aria-label={`Delete ${listing.title}`}
                            onClick={() => setDeleteTarget(listing)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this listing?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be removed from the marketplace. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Listing"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
