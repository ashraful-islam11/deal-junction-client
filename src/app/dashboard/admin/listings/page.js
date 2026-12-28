"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Eye,
  Search,
  Star,
  Store,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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

function AdminListingsContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "all";

  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState(STATUS_OPTIONS.some((o) => o.value === initialStatus) ? initialStatus : "all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") params.set("status", status);
      if (search) params.set("search", search);
      const res = await apiFetch(`/api/admin/listings?${params.toString()}`);
      setListings(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Could not load listings.");
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  const submitSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const patchListing = async (id, body, successMessage) => {
    setBusyId(id);
    try {
      const res = await apiFetch(`/api/admin/listings/${id}`, { method: "PATCH", body });
      toast.success(successMessage || res.message || "Listing updated.");
      await load();
      return true;
    } catch (err) {
      toast.error(err.message || "Could not update the listing.");
      return false;
    } finally {
      setBusyId("");
    }
  };

  const toggleFeatured = async (listing, checked) => {
    setBusyId(listing.id);
    try {
      await apiFetch(`/api/admin/listings/${listing.id}`, {
        method: "PATCH",
        body: { isFeatured: checked },
      });
      setListings((prev) =>
        prev.map((l) => (l.id === listing.id ? { ...l, isFeatured: checked } : l))
      );
      toast.success(
        checked ? `"${listing.title}" is now featured.` : `"${listing.title}" is no longer featured.`
      );
    } catch (err) {
      toast.error(err.message || "Could not update featured status.");
    } finally {
      setBusyId("");
    }
  };

  const askAction = (listing, action) => {
    const configs = {
      approve: {
        title: "Approve this listing?",
        description: `"${listing.title}" will become visible to buyers in search, category pages and AI recommendations.`,
        confirmLabel: "Approve Listing",
        destructive: false,
      },
      reject: {
        title: "Reject this listing?",
        description: `"${listing.title}" will be hidden from buyers. The seller can edit it and resubmit for review.`,
        confirmLabel: "Reject Listing",
        destructive: true,
      },
      delete: {
        title: "Delete this listing?",
        description: `"${listing.title}" will be removed from the marketplace. This cannot be undone from the seller side.`,
        confirmLabel: "Delete Listing",
        destructive: true,
      },
    };
    setConfirm({ listing, action, ...configs[action] });
  };

  const runConfirm = async () => {
    if (!confirm) return;
    const { listing, action } = confirm;
    setSaving(true);
    let ok = false;
    if (action === "approve") ok = await patchListing(listing.id, { status: "approved" }, `Approved "${listing.title}".`);
    else if (action === "reject") ok = await patchListing(listing.id, { status: "rejected" }, `Rejected "${listing.title}".`);
    else if (action === "delete") ok = await patchListing(listing.id, { isDeleted: true }, `Deleted "${listing.title}".`);
    setSaving(false);
    if (ok) setConfirm(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Store}
        title="Manage Listings"
        description="Approve or reject seller submissions, feature great finds and remove listings that break the rules."
      />

      <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={submitSearch} className="flex w-full max-w-md items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title or location..."
              className="pl-9"
              aria-label="Search listings"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Status</span>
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
      </Card>

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No listings found"
          description="No listings match the current search and status filter. Try resetting the filters."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setStatus("all");
                setSearchInput("");
                setSearch("");
                setPage(1);
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Listing</th>
                  <th className="px-4 py-3 font-semibold">Seller</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Views</th>
                  <th className="px-4 py-3 font-semibold">Featured</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((listing) => {
                  const busy = busyId === listing.id;
                  const canApprove = ["pending", "rejected"].includes(listing.status);
                  const canReject = ["pending", "approved"].includes(listing.status);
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
                              <p className="max-w-[200px] truncate font-semibold text-foreground">
                                {listing.title}
                              </p>
                              {listing.isFeatured ? (
                                <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                              ) : null}
                            </div>
                            <p className="truncate text-xs text-muted-foreground">
                              {listing.category?.name || "Uncategorized"} · {listing.location}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Added {formatDate(listing.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="max-w-[140px] truncate font-medium text-foreground">
                          {listing.seller?.businessName || listing.seller?.name || "—"}
                        </p>
                        <p className="max-w-[140px] truncate text-xs text-muted-foreground">
                          {listing.seller?.email || ""}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-bold text-foreground">
                        {formatCurrency(listing.price)}
                      </td>
                      <td className="px-4 py-3">
                        <ListingStatusBadge status={listing.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{listing.views || 0}</td>
                      <td className="px-4 py-3">
                        <Switch
                          checked={Boolean(listing.isFeatured)}
                          onCheckedChange={(checked) => toggleFeatured(listing, checked)}
                          disabled={busy}
                          aria-label={`Toggle featured for ${listing.title}`}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {canApprove ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                              onClick={() => askAction(listing, "approve")}
                              disabled={busy}
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </Button>
                          ) : null}
                          {canReject ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/50"
                              onClick={() => askAction(listing, "reject")}
                              disabled={busy}
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </Button>
                          ) : null}
                          <Button variant="ghost" size="iconSm" asChild title="View listing">
                            <Link href={`/listings/${listing.id}`} aria-label={`View ${listing.title}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="iconSm"
                            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50"
                            title="Delete listing"
                            aria-label={`Delete ${listing.title}`}
                            onClick={() => askAction(listing, "delete")}
                            disabled={busy}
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
        open={Boolean(confirm)}
        onOpenChange={(open) => {
          if (!open && !saving) setConfirm(null);
        }}
        title={confirm?.title}
        description={confirm?.description}
        confirmLabel={confirm?.confirmLabel}
        destructive={confirm?.destructive}
        loading={saving}
        onConfirm={runConfirm}
      />
    </div>
  );
}

function ListingsFallback() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <div className="h-20 w-full animate-pulse rounded-2xl bg-muted" />
      <div className="h-72 w-full animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

export default function AdminListingsPage() {
  return (
    <Suspense fallback={<ListingsFallback />}>
      <AdminListingsContent />
    </Suspense>
  );
}
