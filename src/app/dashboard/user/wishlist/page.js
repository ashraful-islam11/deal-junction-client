"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { EmptyState, ErrorBox, PageHeader } from "@/components/dashboard-ui";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";

export default function WishlistPage() {
  const { refreshProfile } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/users/wishlist");
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || "Could not load your wishlist.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleWishlistChange = (wishlisted, listing) => {
    if (!wishlisted) {
      setItems((prev) => prev.filter((item) => item.id !== listing.id));
    }
    refreshProfile().catch(() => {});
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Heart}
        title="My Wishlist"
        description="Items you've saved for later. Tap the heart on a card to remove it from your wishlist."
        actions={
          <Button variant="outline" asChild>
            <Link href="/listings">
              <ShoppingBag className="h-4 w-4" /> Browse Listings
            </Link>
          </Button>
        }
      />

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Found something you like? Tap the heart icon on any listing to save it here and come back to it later."
          action={
            <Button asChild>
              <Link href="/listings">
                <ShoppingBag className="h-4 w-4" /> Explore Listings
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {items.length} saved item{items.length === 1 ? "" : "s"}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={{ ...listing, wishlisted: true }}
                onWishlistChange={handleWishlistChange}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
