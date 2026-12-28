"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  RefreshCw,
  Send,
  ShieldAlert,
  ShoppingBag,
  Star,
  Store,
  Truck,
  User,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  ErrorBox,
  OrderStatusBadge,
  PaymentStatusBadge,
  SectionCard,
  Stars,
} from "@/components/dashboard-ui";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";
import { downloadOrderReceipt } from "@/lib/pdf";
import {
  CONDITION_LABELS,
  ORDER_STATUS_STYLES,
  cn,
  formatCurrency,
  formatDateTime,
  getImageUrl,
  titleCase,
} from "@/lib/utils";

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed", description: "Buyer created the order", icon: ShoppingBag },
  { key: "confirmed", label: "Confirmed", description: "Payment received", icon: CheckCircle2 },
  { key: "shipped", label: "Shipped", description: "On the way to buyer", icon: Truck },
  { key: "delivered", label: "Delivered", description: "Buyer received the item", icon: PackageCheck },
];

const ADMIN_STATUS_OPTIONS = ["confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => ({
  value: s,
  label: titleCase(s),
}));

function addressLines(address) {
  if (!address) return [];
  if (typeof address === "string") return address.split("\n").filter(Boolean);
  return [
    address.fullName,
    address.phone,
    address.address || address.street,
    [address.city, address.state, address.postalCode].filter(Boolean).join(", "),
    address.country,
  ].filter(Boolean);
}

function DetailRow({ label, children, className }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 py-2 text-sm", className)}>
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right font-medium text-foreground">{children}</span>
    </div>
  );
}

function OrderDetailSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
        <div className="space-y-5">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function OrderDetailContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = params?.id;
  const { user } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [adminStatus, setAdminStatus] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const verifiedRef = useRef(false);
  const paymentParam = searchParams.get("payment");
  const sessionIdParam = searchParams.get("session_id");

  const loadOrder = useCallback(
    async ({ silent = false } = {}) => {
      if (!orderId) return null;
      if (!silent) {
        setLoading(true);
        setError("");
      }
      try {
        const res = await apiFetch(`/api/orders/${orderId}`);
        setOrder(res.data || null);
        return res.data || null;
      } catch (err) {
        if (!silent) setError(err.message || "Could not load this order.");
        return null;
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [orderId]
  );

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  // Handle Stripe redirect back to this page
  useEffect(() => {
    if (!orderId) return;
    const basePath = `/dashboard/user/orders/${orderId}`;

    if (paymentParam === "cancelled") {
      toast.info("Payment was cancelled. You can try again whenever you're ready.");
      router.replace(basePath);
      return;
    }

    if (paymentParam === "success" && sessionIdParam && !verifiedRef.current) {
      verifiedRef.current = true;
      setVerifying(true);
      apiFetch(`/api/payments/verify-session?sessionId=${encodeURIComponent(sessionIdParam)}`)
        .then(async (res) => {
          if (res?.paid) {
            toast.success("Payment successful! Your order is confirmed.");
          } else {
            toast.info("Payment is still processing. This page will refresh with the latest status.");
          }
          await loadOrder({ silent: true });
        })
        .catch((err) => {
          toast.error(err.message || "Could not verify your payment yet. Please refresh in a moment.");
          loadOrder({ silent: true });
        })
        .finally(() => {
          setVerifying(false);
          router.replace(basePath);
        });
    }
  }, [paymentParam, sessionIdParam, orderId, router, loadOrder]);

  const updateStatus = async (status) => {
    setActionLoading(status);
    try {
      const res = await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: { status },
      });
      if (res.data) setOrder(res.data);
      else await loadOrder({ silent: true });
      toast.success(res.message || `Order marked as ${status}.`);
    } catch (err) {
      toast.error(err.message || "Could not update the order status.");
    } finally {
      setActionLoading("");
    }
  };

  const askStatusChange = (status, opts = {}) => {
    const defaults = {
      confirmed: {
        title: "Confirm this order?",
        description: "Confirming marks the order as paid and ready to ship. The listing will be marked as sold.",
        confirmLabel: "Confirm Order",
        destructive: false,
      },
      shipped: {
        title: "Mark as shipped?",
        description: "Let the buyer know their item is on the way. They will be able to confirm delivery once it arrives.",
        confirmLabel: "Mark as Shipped",
        destructive: false,
      },
      delivered: {
        title: "Confirm delivery?",
        description:
          "Only confirm once you have received the item. After delivery you can leave a review for the seller.",
        confirmLabel: "Confirm Delivery",
        destructive: false,
      },
      cancelled: {
        title: "Cancel this order?",
        description:
          "The order will be cancelled and the listing will be relisted. If the order was already paid, the payment is marked as refunded.",
        confirmLabel: "Cancel Order",
        destructive: true,
      },
      refunded: {
        title: "Refund this order?",
        description:
          "The order will be marked as refunded, the payment record will be updated, and the listing will be relisted.",
        confirmLabel: "Issue Refund",
        destructive: true,
      },
    };
    setConfirm({ status, ...defaults[status], ...opts });
  };

  const runConfirmedAction = async () => {
    if (!confirm) return;
    const status = confirm.status;
    await updateStatus(status);
    setConfirm(null);
  };

  const handlePayNow = async () => {
    setPaying(true);
    try {
      const res = await apiFetch("/api/payments/create-checkout-session", {
        method: "POST",
        body: { orderId },
      });
      if (res?.url) {
        window.location.href = res.url;
      } else {
        toast.error("Could not start checkout. Please try again.");
        setPaying(false);
      }
    } catch (err) {
      toast.error(err.message || "Could not start checkout.");
      setPaying(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      setReviewError("Please select a star rating.");
      return;
    }
    if (comment.trim().length < 3) {
      setReviewError("Please write at least 3 characters about your experience.");
      return;
    }
    setReviewError("");
    setSubmittingReview(true);
    try {
      const res = await apiFetch("/api/reviews", {
        method: "POST",
        body: { orderId, rating, comment: comment.trim() },
      });
      toast.success(res.message || "Thank you for your review!");
      setOrder((prev) => (prev ? { ...prev, review: res.data } : prev));
      setRating(0);
      setComment("");
    } catch (err) {
      toast.error(err.message || "Could not submit your review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <OrderDetailSkeleton />;

  if (error || !order) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/user/orders">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
          </Link>
        </Button>
        <ErrorBox message={error || "Order not found."} onRetry={() => loadOrder()} />
      </div>
    );
  }

  const isBuyer = order.buyerId === user?.id;
  const isSeller = order.sellerId === user?.id;
  const isAdmin = user?.role === "admin";
  const isPaid = order.paymentStatus === "paid";
  const isClosed = ["cancelled", "refunded"].includes(order.status);
  const currentStepIndex = TIMELINE_STEPS.findIndex((s) => s.key === order.status);

  const canPay =
    isBuyer && !isPaid && !isClosed && ["pending", "confirmed"].includes(order.status);
  const canBuyerCancel = isBuyer && order.status === "pending" && !isPaid;
  const canBuyerConfirmDelivery = isBuyer && order.status === "shipped";
  const canSellerConfirm = isSeller && order.status === "pending" && isPaid;
  const canSellerCancel = isSeller && order.status === "pending";
  const canSellerShip = isSeller && order.status === "confirmed";
  const awaitingBuyerPayment = isSeller && order.status === "pending" && !isPaid;
  const canReview = isBuyer && order.status === "delivered" && !order.review;
  const adminStatuses = ADMIN_STATUS_OPTIONS.filter((o) => o.value !== order.status);
  const hasActions =
    canPay ||
    canBuyerCancel ||
    canBuyerConfirmDelivery ||
    canSellerConfirm ||
    canSellerCancel ||
    canSellerShip ||
    isAdmin;

  const lines = addressLines(order.shippingAddress);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 mb-1" asChild>
            <Link
              href={
                isAdmin
                  ? "/dashboard/admin/orders"
                  : isSeller && !isBuyer
                    ? "/dashboard/seller/sales"
                    : "/dashboard/user/orders"
              }
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isAdmin ? "Back to Orders" : isSeller && !isBuyer ? "Back to Sales" : "Back to My Orders"}
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight">Order Details</h1>
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
          <p className="mt-1 break-all text-xs text-muted-foreground">
            Order ID: <span className="font-mono">{order.id}</span> · Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => downloadOrderReceipt(order)}>
            <Download className="h-4 w-4" /> Download Receipt (PDF)
          </Button>
          <Button variant="outline" size="icon" onClick={() => loadOrder({ silent: true })} aria-label="Refresh order">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Payment verification / cancelled banners */}
      {verifying ? (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm font-medium text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
          <Loader2 className="h-4 w-4 animate-spin" /> Verifying your payment with Stripe...
        </div>
      ) : null}
      {paymentParam === "cancelled" ? (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          <XCircle className="h-4 w-4 shrink-0" /> Payment was cancelled. You can pay again using the Pay Now button.
        </div>
      ) : null}

      {/* Closed order banner */}
      {isClosed ? (
        <div
          className={cn(
            "flex items-start gap-3 rounded-xl border p-4 text-sm",
            order.status === "refunded"
              ? "border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-300"
              : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
          )}
        >
          {order.status === "refunded" ? (
            <Wallet className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Ban className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div>
            <p className="font-bold">
              {order.status === "refunded" ? "This order has been refunded" : "This order was cancelled"}
            </p>
            <p className="mt-0.5 text-xs opacity-90">
              {order.status === "refunded"
                ? "The payment has been marked as refunded. The listing has been relisted for other buyers."
                : isPaid
                  ? "The payment for this cancelled order is marked as refunded."
                  : "No payment was taken for this order. The listing has been relisted."}
            </p>
          </div>
        </div>
      ) : (
        /* Timeline */
        <Card className="p-5 sm:p-6">
          <ol className="grid gap-4 sm:grid-cols-4">
            {TIMELINE_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const done = currentStepIndex >= idx;
              const current = currentStepIndex === idx;
              return (
                <li key={step.key} className="relative flex items-start gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition",
                      done
                        ? "border-primary bg-primary text-white"
                        : "border-dashed border-border bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className={cn("text-sm font-bold", done ? "text-foreground" : "text-muted-foreground")}>
                      {step.label}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{step.description}</p>
                    {current ? (
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary dark:text-blue-300">
                        <Clock className="h-3 w-3" /> Current stage
                      </span>
                    ) : null}
                  </div>
                  {idx < TIMELINE_STEPS.length - 1 ? (
                    <span
                      className={cn(
                        "absolute -right-2.5 top-5 hidden h-0.5 w-5 sm:block",
                        currentStepIndex > idx ? "bg-primary" : "bg-border"
                      )}
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>
        </Card>
      )}

      {/* Action panel */}
      {hasActions ? (
        <Card className="border-primary/20 bg-accent/30 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Available Actions</h2>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {canPay ? (
              <Button size="lg" onClick={handlePayNow} disabled={paying} className="min-w-44">
                {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                {paying ? "Redirecting to Stripe..." : `Pay ${formatCurrency(order.amount)} Now`}
              </Button>
            ) : null}

            {canBuyerConfirmDelivery ? (
              <Button size="lg" className="min-w-44" onClick={() => askStatusChange("delivered")} disabled={Boolean(actionLoading)}>
                {actionLoading === "delivered" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <PackageCheck className="h-4 w-4" />
                )}
                Confirm Delivery
              </Button>
            ) : null}

            {canBuyerCancel ? (
              <Button variant="outline" onClick={() => askStatusChange("cancelled")} disabled={Boolean(actionLoading)}>
                <XCircle className="h-4 w-4" /> Cancel Order
              </Button>
            ) : null}

            {canSellerConfirm ? (
              <Button size="lg" className="min-w-44" onClick={() => askStatusChange("confirmed")} disabled={Boolean(actionLoading)}>
                {actionLoading === "confirmed" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Confirm Order
              </Button>
            ) : null}

            {canSellerShip ? (
              <Button size="lg" className="min-w-44" onClick={() => askStatusChange("shipped")} disabled={Boolean(actionLoading)}>
                {actionLoading === "shipped" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Truck className="h-4 w-4" />
                )}
                Mark as Shipped
              </Button>
            ) : null}

            {canSellerCancel ? (
              <Button variant="outline" onClick={() => askStatusChange("cancelled")} disabled={Boolean(actionLoading)}>
                <XCircle className="h-4 w-4" /> Cancel Order
              </Button>
            ) : null}

            {awaitingBuyerPayment ? (
              <p className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300">
                <Clock className="h-4 w-4 shrink-0" /> Waiting for the buyer to complete payment. You can confirm
                or cancel the order once payment is received (or cancel it now).
              </p>
            ) : null}

            {isAdmin ? (
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-end">
                <div className="w-full space-y-1.5 sm:max-w-xs">
                  <Label>Update order status (admin)</Label>
                  <Select
                    value={adminStatus}
                    onValueChange={setAdminStatus}
                    placeholder="Select new status"
                    options={adminStatuses}
                  />
                </div>
                <Button
                  variant={["cancelled", "refunded"].includes(adminStatus) ? "destructive" : "default"}
                  disabled={!adminStatus || Boolean(actionLoading)}
                  onClick={() => adminStatus && askStatusChange(adminStatus)}
                >
                  {actionLoading === adminStatus ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldAlert className="h-4 w-4" />
                  )}
                  Apply Status
                </Button>
              </div>
            ) : null}
          </div>

          {canPay ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Payments are processed securely by Stripe Checkout. The amount is always verified against the order
              on the server.
            </p>
          ) : null}
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Left column */}
        <div className="space-y-6">
          <SectionCard title="Item" description="What was purchased in this order" contentClassName="p-5">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-32 sm:w-40">
                <Image
                  src={getImageUrl(order.listing?.images)}
                  alt={order.listing?.title || "Order item"}
                  fill
                  sizes="(max-width: 640px) 100vw, 160px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-lg font-bold leading-snug text-foreground">
                    {order.listing?.title || "Listing no longer available"}
                  </h3>
                  <p className="text-xl font-extrabold text-[#102B7B] dark:text-blue-400">
                    {formatCurrency(order.amount)}
                  </p>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  {order.listing?.condition ? (
                    <Badge variant="secondary">{CONDITION_LABELS[order.listing.condition] || order.listing.condition}</Badge>
                  ) : null}
                  {order.listing?.location ? (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" /> {order.listing.location}
                    </span>
                  ) : null}
                </div>
                {order.listing?.id ? (
                  <Button variant="outline" size="sm" className="mt-4" asChild>
                    <Link href={`/listings/${order.listing.id}`}>
                      <ShoppingBag className="h-3.5 w-3.5" /> View Listing
                    </Link>
                  </Button>
                ) : null}
              </div>
            </div>
          </SectionCard>

          {/* Review section */}
          {canReview ? (
            <SectionCard
              title="Leave a Review"
              description="Your order was delivered — share your experience with the seller"
              contentClassName="p-5"
            >
              <form onSubmit={handleSubmitReview} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label>Your rating *</Label>
                  <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                    {Array.from({ length: 5 }).map((_, idx) => {
                      const value = idx + 1;
                      const active = value <= (hoverRating || rating);
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
                          onClick={() => {
                            setRating(value);
                            setReviewError("");
                          }}
                          onMouseEnter={() => setHoverRating(value)}
                          className="rounded-md p-1 transition hover:scale-110 cursor-pointer"
                        >
                          <Star
                            className={cn(
                              "h-7 w-7 transition-colors",
                              active ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600"
                            )}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-sm font-medium text-muted-foreground">
                      {rating > 0 ? `${rating}/5` : "Select a rating"}
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="review-comment">Your review *</Label>
                  <Textarea
                    id="review-comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      setReviewError("");
                    }}
                    placeholder="How was the item? Did it match the description? How was the seller's communication and shipping?"
                    maxLength={1000}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span className={reviewError ? "text-rose-600" : ""}>
                      {reviewError || "At least 3 characters."}
                    </span>
                    <span>{comment.length}/1000</span>
                  </div>
                </div>
                <Button type="submit" disabled={submittingReview}>
                  {submittingReview ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
            </SectionCard>
          ) : null}

          {order.review ? (
            <SectionCard title="Your Review" description="Thanks for sharing your experience" contentClassName="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Stars rating={order.review.rating} size={18} />
                <span className="text-xs text-muted-foreground">{formatDateTime(order.review.createdAt)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {order.review.comment}
              </p>
            </SectionCard>
          ) : null}

          {isBuyer && order.status !== "delivered" && !order.review && !isClosed ? (
            <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
              <Star className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Reviews unlock after the order is marked as <strong>delivered</strong>. Once you receive the item,
                confirm delivery above to leave a review.
              </p>
            </div>
          ) : null}

          {/* People */}
          <SectionCard title="Parties" description="Buyer and seller for this order" contentClassName="p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <User className="h-3.5 w-3.5" /> Buyer
                </p>
                <p className="mt-2 font-bold">{order.buyer?.name || "—"}</p>
                <p className="break-all text-xs text-muted-foreground">{order.buyer?.email || ""}</p>
                {order.buyer?.phone ? <p className="mt-1 text-xs text-muted-foreground">{order.buyer.phone}</p> : null}
              </div>
              <div className="rounded-xl border border-border p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <Store className="h-3.5 w-3.5" /> Seller
                </p>
                <p className="mt-2 font-bold">{order.seller?.businessName || order.seller?.name || "—"}</p>
                {order.seller?.businessName && order.seller?.name ? (
                  <p className="text-xs text-muted-foreground">{order.seller.name}</p>
                ) : null}
                <p className="break-all text-xs text-muted-foreground">{order.seller?.email || ""}</p>
                {order.seller?.phone ? <p className="mt-1 text-xs text-muted-foreground">{order.seller.phone}</p> : null}
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <SectionCard title="Payment Summary" contentClassName="p-5">
            <DetailRow label="Item price">{formatCurrency(order.amount)}</DetailRow>
            <DetailRow label="Shipping">Free</DetailRow>
            <div className="my-2 border-t border-border" />
            <DetailRow label="Total">
              <span className="text-lg font-extrabold text-[#102B7B] dark:text-blue-400">
                {formatCurrency(order.amount)}
              </span>
            </DetailRow>
            <div className="my-2 border-t border-border" />
            <DetailRow label="Payment status">
              <PaymentStatusBadge status={order.paymentStatus} />
            </DetailRow>
            <DetailRow label="Method">
              {order.payment?.method ? titleCase(order.payment.method) : "Stripe Checkout (card)"}
            </DetailRow>
            {order.payment?.transactionId ? (
              <DetailRow label="Transaction ID">
                <span className="break-all font-mono text-xs">{order.payment.transactionId}</span>
              </DetailRow>
            ) : null}
            {order.payment?.createdAt ? (
              <DetailRow label="Paid on">{formatDateTime(order.payment.createdAt)}</DetailRow>
            ) : null}
            {order.stripeSessionId ? (
              <DetailRow label="Stripe Session">
                <span className="break-all font-mono text-[11px]">{order.stripeSessionId}</span>
              </DetailRow>
            ) : null}
          </SectionCard>

          <SectionCard title="Shipping Address" contentClassName="p-5">
            {lines.length ? (
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="space-y-0.5 text-muted-foreground">
                  {lines.map((line, idx) => (
                    <p key={idx} className={idx === 0 ? "font-semibold text-foreground" : undefined}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No shipping address recorded.</p>
            )}
          </SectionCard>

          <SectionCard title="Order Information" contentClassName="p-5">
            <DetailRow label="Order ID">
              <span className="break-all font-mono text-xs">{order.id}</span>
            </DetailRow>
            <DetailRow label="Status">
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  ORDER_STATUS_STYLES[order.status] || "bg-slate-100 text-slate-700"
                )}
              >
                {titleCase(order.status)}
              </span>
            </DetailRow>
            <DetailRow label="Placed on">{formatDateTime(order.createdAt)}</DetailRow>
            <DetailRow label="Last updated">{formatDateTime(order.updatedAt)}</DetailRow>
          </SectionCard>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        title={confirm?.title}
        description={confirm?.description}
        confirmLabel={confirm?.confirmLabel}
        destructive={confirm?.destructive}
        loading={Boolean(actionLoading)}
        onConfirm={runConfirmedAction}
      />
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetailContent />
    </Suspense>
  );
}
