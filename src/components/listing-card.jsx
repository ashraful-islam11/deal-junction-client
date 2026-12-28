"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, Heart, MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "./auth-provider";
import { apiFetch } from "@/lib/api";
import { CONDITION_LABELS, cn, formatCurrency, getImageUrl } from "@/lib/utils";

const CONDITION_COLORS = {
  new: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  "like-new": "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  used: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  refurbished: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
};

export function ListingCard({ listing, showWishlist = true, className, onWishlistChange }) {
  const { user } = useAuth();
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(
    Boolean(listing.wishlisted || user?.wishlist?.includes(listing.id))
  );
  const [busy, setBusy] = useState(false);

  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Please sign in to save listings.");
      router.push(`/login?redirect=/listings/${listing.id}`);
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const res = await apiFetch(`/api/users/wishlist/${listing.id}`, { method: "POST" });
      setWishlisted(res.wishlisted);
      toast.success(res.message);
      onWishlistChange?.(res.wishlisted, listing);
    } catch (err) {
      toast.error(err.message || "Could not update wishlist.");
    } finally {
      setBusy(false);
    }
  };

  const image = getImageUrl(listing.images);
  const sellerName = listing.seller?.businessName || listing.seller?.name;

  return (
    <Card
      className={cn(
        "group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#102B7B]/10",
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Link href={`/listings/${listing.id}`} className="block h-full w-full">
          <Image
            src={image}
            alt={listing.title || "Listing image"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {listing.isFeatured && (
            <Badge className="bg-amber-400 text-amber-950 shadow-sm">
              <Star className="h-3 w-3 fill-current" /> Featured
            </Badge>
          )}
          {listing.status === "sold" && (
            <Badge className="bg-slate-900 text-white">Sold</Badge>
          )}
        </div>
        {showWishlist && (
          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            disabled={busy}
            className={cn(
              "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-md backdrop-blur transition hover:scale-110 cursor-pointer dark:bg-slate-900/90",
              wishlisted ? "text-rose-500" : "text-slate-600 dark:text-slate-200"
            )}
          >
            <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
          </button>
        )}
        <span
          className={cn(
            "absolute bottom-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm",
            CONDITION_COLORS[listing.condition] || "bg-slate-100 text-slate-700"
          )}
        >
          {CONDITION_LABELS[listing.condition] || listing.condition}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate font-medium text-primary dark:text-blue-400">
            {listing.category?.name || "Uncategorized"}
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <Eye className="h-3.5 w-3.5" /> {listing.views || 0}
          </span>
        </div>
        <Link href={`/listings/${listing.id}`} className="min-h-[2.5rem]">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary dark:group-hover:text-blue-400">
            {listing.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">
          {listing.description}
        </p>
        <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{listing.location}</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-3">
          <div>
            <p className="text-xl font-extrabold text-[#102B7B] dark:text-blue-400">
              {formatCurrency(listing.price)}
            </p>
            {sellerName && (
              <p className="mt-0.5 truncate text-xs text-muted-foreground">by {sellerName}</p>
            )}
          </div>
          <Link
            href={`/listings/${listing.id}`}
            className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white dark:text-blue-300"
          >
            View Details
          </Link>
        </div>
      </div>
    </Card>
  );
}

export function ListingCardSkeleton() {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-7 w-20" />
        </div>
      </div>
    </Card>
  );
}
