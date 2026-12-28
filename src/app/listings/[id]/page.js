"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Eye,
  Heart,
  Loader2,
  MapPin,
  MessageSquare,
  Pencil,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";
import {
  CONDITION_LABELS,
  formatCurrency,
  formatDate,
  getImageUrl,
  LISTING_STATUS_STYLES,
  titleCase,
} from "@/lib/utils";

const CONDITION_COLORS = {
  new: "success",
  "like-new": "blue",
  used: "warning",
  refurbished: "purple",
};

export default function ListingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState({ average: 0, total: 0 });
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [buyOpen, setBuyOpen] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "USA",
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setActiveImage(0);
    apiFetch(`/api/listings/${id}`, { auth: Boolean(user) })
      .then((res) => {
        if (!active) return;
        const l = res.data;
        setListing(l);
        setWishlisted(Boolean(l.wishlisted || user?.wishlist?.includes(l.id)));
        setAddress((prev) => ({
          ...prev,
          fullName: prev.fullName || user?.name || "",
          phone: prev.phone || user?.phone || "",
          address: prev.address || user?.address || "",
        }));
        return Promise.all([
          apiFetch(`/api/reviews/listing/${id}?limit=10`, { auth: false }).catch(() => ({ data: [], average: 0, total: 0 })),
          l.categoryId
            ? apiFetch(`/api/listings?categoryId=${l.categoryId}&limit=4&sort=newest`, { auth: false }).catch(() => ({ data: [] }))
            : Promise.resolve({ data: [] }),
        ]).then(([rev, rel]) => {
          if (!active) return;
          setReviews(rev.data || []);
          setReviewStats({ average: rev.average || 0, total: rev.total || 0 });
          setRelated((rel.data || []).filter((r) => r.id !== l.id).slice(0, 3));
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.status === 404 ? "This listing could not be found or is no longer available." : err.message || "Could not load listing.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (listing && user) {
      setWishlisted(Boolean(listing.wishlisted || user.wishlist?.includes(listing.id)));
    }
  }, [user, listing]);

  const toggleWishlist = async () => {
    if (!user) {
      toast.error("Please sign in to save listings.");
      router.push(`/login?redirect=/listings/${id}`);
      return;
    }
    if (wishBusy) return;
    setWishBusy(true);
    try {
      const res = await apiFetch(`/api/users/wishlist/${id}`, { method: "POST" });
      setWishlisted(res.wishlisted);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message || "Could not update wishlist.");
    } finally {
      setWishBusy(false);
    }
  };

  const openBuy = () => {
    if (!user) {
      toast.error("Please sign in to purchase.");
      router.push(`/login?redirect=/listings/${id}`);
      return;
    }
    setBuyOpen(true);
  };

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!address.fullName.trim() || !address.address.trim() || !address.city.trim() || !address.postalCode.trim()) {
      toast.error("Please complete the shipping address fields.");
      return;
    }
    setOrderLoading(true);
    try {
      const res = await apiFetch("/api/orders", {
        method: "POST",
        body: { listingId: id, shippingAddress: address },
      });
      toast.success("Order created! Complete payment to confirm.");
      setBuyOpen(false);
      router.push(`/dashboard/user/orders/${res.data.id}`);
    } catch (err) {
      toast.error(err.message || "Could not create order.");
    } finally {
      setOrderLoading(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-4 w-32" />
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-extrabold">Listing unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error || "This listing does not exist."}</p>
        <Button className="mt-6" asChild>
          <Link href="/listings"><ArrowLeft className="h-4 w-4" /> Back to listings</Link>
        </Button>
      </div>
    );
  }

  const isOwner = user && listing.sellerId === user.id;
  const isAdmin = user?.role === "admin";
  const images = listing.images?.length ? listing.images : [getImageUrl(listing.images)];
  const canBuy = listing.status === "approved" && !isOwner;
  const avg = reviewStats.average || listing.sellerRating?.avg || 0;

  return (
    <div className="bg-muted/20 pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link href="/listings" className="hover:text-primary">Listings</Link>
          {listing.category && (
            <>
              <span>/</span>
              <Link href={`/categories/${listing.category.slug}`} className="hover:text-primary">
                {listing.category.name}
              </Link>
            </>
          )}
        </nav>

        {listing.status !== "approved" && (
          <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            <Badge className={LISTING_STATUS_STYLES[listing.status]}>{titleCase(listing.status)}</Badge>
            This listing is {listing.status}. It is only visible to you and admins until approved.
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Gallery */}
          <div>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
              <Image
                src={images[activeImage] || images[0]}
                alt={listing.title}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
                priority
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                {listing.isFeatured && (
                  <Badge className="bg-amber-400 text-amber-950"><Star className="h-3 w-3 fill-current" /> Featured</Badge>
                )}
                <Badge variant={CONDITION_COLORS[listing.condition]}>{CONDITION_LABELS[listing.condition] || listing.condition}</Badge>
              </div>
              <button
                type="button"
                onClick={toggleWishlist}
                disabled={wishBusy}
                aria-label="Toggle wishlist"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-md transition hover:scale-110 cursor-pointer dark:bg-slate-900/90 dark:text-slate-200"
              >
                <Heart className={wishlisted ? "h-5 w-5 fill-rose-500 text-rose-500" : "h-5 w-5"} />
              </button>
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                      activeImage === idx ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt={`${listing.title} ${idx + 1}`} fill sizes="96px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Description */}
            <Card className="mt-6">
              <CardContent className="p-6">
                <h2 className="text-lg font-bold">Description</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {listing.description}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-5 text-sm sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Condition</p>
                    <p className="mt-0.5 font-semibold">{CONDITION_LABELS[listing.condition] || listing.condition}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="mt-0.5 font-semibold">{listing.location}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Listed</p>
                    <p className="mt-0.5 font-semibold">{formatDate(listing.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Views</p>
                    <p className="mt-0.5 font-semibold">{listing.views || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card className="mt-6">
              <CardContent className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-lg font-bold">
                    <MessageSquare className="h-5 w-5 text-primary" /> Buyer Reviews
                  </h2>
                  {reviewStats.total > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="flex items-center gap-1 font-semibold text-amber-500">
                        <Star className="h-4 w-4 fill-current" /> {Number(avg).toFixed(1)}
                      </span>
                      <span className="text-muted-foreground">({reviewStats.total} review{reviewStats.total > 1 ? "s" : ""})</span>
                    </div>
                  )}
                </div>
                {reviews.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
                    No reviews for this listing yet. Reviews are only accepted from buyers after an order is delivered.
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="rounded-xl border border-border p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <Avatar src={review.reviewer?.profileImage} name={review.reviewer?.name} className="h-9 w-9" />
                            <div>
                              <p className="text-sm font-semibold">{review.reviewer?.name || "Buyer"}</p>
                              <div className="flex items-center gap-0.5 text-amber-500">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} className={`h-3.5 w-3.5 ${i < review.rating ? "fill-current" : "text-slate-300 dark:text-slate-600"}`} />
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Purchase panel */}
          <div className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
            <Card className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  {listing.category && (
                    <Link href={`/categories/${listing.category.slug}`} className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary dark:text-blue-300">
                      {listing.category.name}
                    </Link>
                  )}
                  <Badge variant="outline" className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {listing.location}
                  </Badge>
                </div>
                <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                  {listing.title}
                </h1>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {listing.views || 0} views</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Listed {formatDate(listing.createdAt)}</span>
                </div>
                <p className="mt-5 text-4xl font-black tracking-tight text-[#102B7B] dark:text-blue-400">
                  {formatCurrency(listing.price)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Price is verified on the server at checkout.</p>

                {isOwner || isAdmin ? (
                  <div className="mt-6 space-y-2">
                    <Button className="w-full" asChild>
                      <Link href={isAdmin ? "/dashboard/admin/listings" : `/dashboard/seller/listings/${listing.id}/edit`}>
                        <Pencil className="h-4 w-4" /> {isAdmin ? "Manage in Admin" : "Edit Listing"}
                      </Link>
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">You own or manage this listing.</p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-3">
                    <Button size="lg" className="w-full" onClick={openBuy} disabled={!canBuy}>
                      <ShoppingBag className="h-5 w-5" />
                      {listing.status === "approved" ? "Buy Now" : titleCase(listing.status)}
                    </Button>
                    <Button variant="outline" className="w-full" onClick={toggleWishlist} disabled={wishBusy}>
                      <Heart className={wishlisted ? "h-4 w-4 fill-rose-500 text-rose-500" : "h-4 w-4"} />
                      {wishlisted ? "Saved to Wishlist" : "Save for Later"}
                    </Button>
                  </div>
                )}

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center text-[11px] text-muted-foreground">
                  <div className="flex flex-col items-center gap-1"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Secure Stripe</div>
                  <div className="flex flex-col items-center gap-1"><Truck className="h-4 w-4 text-primary" /> Order tracking</div>
                  <div className="flex flex-col items-center gap-1"><Tag className="h-4 w-4 text-amber-600" /> Reviewed item</div>
                </div>
              </CardContent>
            </Card>

            {/* Seller card */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Sold by</h2>
                <div className="mt-4 flex items-center gap-3">
                  <Avatar
                    src={listing.seller?.profileImage}
                    name={listing.seller?.name}
                    className="h-12 w-12"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate font-semibold">
                      {listing.seller?.businessName || listing.seller?.name || "Seller"}
                      {listing.seller?.sellerStatus === "approved" && (
                        <BadgeCheck className="h-4 w-4 shrink-0 text-blue-600" />
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {listing.seller?.businessName ? listing.seller?.name : "Community seller"}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Seller rating</p>
                    <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-amber-500">
                      <Star className="h-4 w-4 fill-current" /> {Number(avg).toFixed(1)}
                    </p>
                  </div>
                  <Badge variant="success">
                    <BadgeCheck className="h-3 w-3" /> Verified Seller
                  </Badge>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  All payments are held through DealJunction&apos;s secure Stripe checkout. Never send money
                  outside the platform.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">You might also like</h2>
                <p className="text-sm text-muted-foreground">More approved listings in {listing.category?.name || "the marketplace"}.</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/listings?category=${listing.category?.slug || ""}`}>View all</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ListingCard key={r.id} listing={r} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Buy / shipping dialog */}
      <Dialog open={buyOpen} onOpenChange={setBuyOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Shipping details</DialogTitle>
            <DialogDescription>
              Complete your order for <span className="font-semibold text-foreground">{listing.title}</span> —{" "}
              {formatCurrency(listing.price)}. You&apos;ll be redirected to secure Stripe checkout next.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitOrder} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full name *</Label>
                <Input id="fullName" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} placeholder="+1 (555) 000-0000" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Street address *</Label>
              <Input id="address" value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })} required />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="city">City *</Label>
                <Input id="city" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="state">State</Label>
                <Input id="state" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="postalCode">ZIP / Postal *</Label>
                <Input id="postalCode" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} required />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="country">Country</Label>
              <Input id="country" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setBuyOpen(false)} disabled={orderLoading}>
                Cancel
              </Button>
              <Button type="submit" disabled={orderLoading}>
                {orderLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Place Order · {formatCurrency(listing.price)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
