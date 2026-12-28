"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Lock, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingForm } from "@/components/listing-form";
import { ErrorBox, PageHeader } from "@/components/dashboard-ui";
import { apiFetch } from "@/lib/api";

export default function EditListingPage() {
  const params = useParams();
  const listingId = params?.id;
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!listingId) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`/api/listings/${listingId}`);
      setListing(res.data || null);
    } catch (err) {
      setError(err.message || "Could not load this listing.");
      setListing(null);
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            <Skeleton className="h-96 w-full rounded-2xl" />
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-56 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="space-y-5">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/seller/listings">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Listings
          </Link>
        </Button>
        <ErrorBox message={error || "Listing not found."} onRetry={load} />
      </div>
    );
  }

  if (listing.status === "sold") {
    return (
      <div className="space-y-5">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/seller/listings">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Listings
          </Link>
        </Button>
        <Card className="flex flex-col items-start gap-3 p-6 sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="text-xl font-extrabold tracking-tight">This listing has been sold</h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Sold listings are locked so buyers have an accurate record of what they purchased. You can&apos;t edit
            or delete &ldquo;{listing.title}&rdquo;, but you can create a new listing for similar items.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/dashboard/seller/listings/create">Create a New Listing</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/listings/${listing.id}`}>View Listing</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Pencil}
        title="Edit Listing"
        description={`Editing "${listing.title}". Changes are resubmitted for admin approval before going live again.`}
        actions={
          <Button variant="outline" asChild>
            <Link href="/dashboard/seller/listings">
              <ArrowLeft className="h-4 w-4" /> Back to My Listings
            </Link>
          </Button>
        }
      />
      <ListingForm mode="edit" listing={listing} />
    </div>
  );
}
