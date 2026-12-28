"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BarChart3,
  DollarSign,
  Eye,
  Plus,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  EmptyState,
  ErrorBox,
  ListingStatusBadge,
  OrderStatusBadge,
  PageHeader,
  PaymentStatusBadge,
  SectionCard,
  Stars,
  StatCard,
} from "@/components/dashboard-ui";
import { AreaTrendChart, ChartCard, StatusDonutChart, toChartData } from "@/components/charts";
import { apiFetch } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  getImageUrl,
  timeAgo,
  titleCase,
  truncate,
} from "@/lib/utils";

export default function SellerOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/analytics/seller/overview");
      setData(res);
    } catch (err) {
      setError(err.message || "Could not load your seller analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = data?.totals || {};
  const monthlyRevenue = data?.monthlyRevenue || [];
  const recentSales = data?.recentSales || [];
  const recentListings = data?.recentListings || [];
  const recentReviews = data?.recentReviews || [];
  const listingStatusData = toChartData(data?.listingsByStatus || [], "_id", "count", titleCase);
  const orderStatusData = toChartData(data?.ordersByStatus || [], "_id", "count", titleCase);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BarChart3}
        title="Seller Overview"
        description="Track revenue, orders, listing performance and customer reviews."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/dashboard/seller/sales">
                <ShoppingBag className="h-4 w-4" /> View Sales
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/seller/listings/create">
                <Plus className="h-4 w-4" /> New Listing
              </Link>
            </Button>
          </>
        }
      />

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(totals.revenue ?? 0)}
          hint={`${totals.paidOrders ?? 0} paid order${totals.paidOrders === 1 ? "" : "s"}`}
          icon={DollarSign}
          tone="emerald"
          loading={loading}
        />
        <StatCard
          label="Total Orders"
          value={totals.orders ?? 0}
          hint={`${totals.pendingShipments ?? 0} awaiting shipment`}
          icon={ShoppingBag}
          tone="blue"
          loading={loading}
        />
        <StatCard
          label="My Listings"
          value={totals.listings ?? 0}
          hint={`${totals.featuredListings ?? 0} featured`}
          icon={Store}
          tone="purple"
          loading={loading}
        />
        <StatCard
          label="Total Views"
          value={totals.totalViews ?? 0}
          hint="Across all listings"
          icon={Eye}
          tone="slate"
          loading={loading}
        />
        <StatCard
          label="Pending Shipments"
          value={totals.pendingShipments ?? 0}
          hint="Pending or confirmed orders"
          icon={Truck}
          tone="amber"
          loading={loading}
        />
        <StatCard
          label="Average Rating"
          value={totals.reviewCount ? Number(totals.averageRating || 0).toFixed(1) : "—"}
          hint={`${totals.reviewCount ?? 0} review${totals.reviewCount === 1 ? "" : "s"}`}
          icon={Star}
          tone="rose"
          loading={loading}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard
            title="Monthly Revenue"
            description="Paid, non-refunded order revenue over the last 12 months"
            empty={!loading && monthlyRevenue.length === 0}
            emptyText="No paid sales yet. Your revenue trend will appear here."
          >
            {loading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (
              <AreaTrendChart data={monthlyRevenue} xKey="month" yKey="revenue" name="Revenue" color="#102B7B" />
            )}
          </ChartCard>
        </div>
        <div className="lg:col-span-2">
          {loading ? (
            <ChartCard title="Listings by Status" empty>
              <div />
            </ChartCard>
          ) : (
            <StatusDonutChart data={listingStatusData} name="Listings by Status" />
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <SectionCard
          title="Recent Sales"
          description="Your latest orders"
          className="lg:col-span-3"
          contentClassName="p-0"
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/seller/sales">
                All Sales <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          }
        >
          {loading ? (
            <div className="divide-y divide-border">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4">
                  <Skeleton className="h-12 w-12 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              ))}
            </div>
          ) : recentSales.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No sales yet"
              description="When a buyer orders one of your approved listings, the sale will show up here."
              className="border-0"
            />
          ) : (
            <ul className="divide-y divide-border">
              {recentSales.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/dashboard/user/orders/${order.id}`}
                    className="flex flex-wrap items-center gap-4 p-4 transition hover:bg-muted/50 sm:flex-nowrap"
                  >
                    <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={getImageUrl(order.listing?.images)}
                        alt={order.listing?.title || "Sold item"}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {order.listing?.title || "Listing unavailable"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {order.buyer?.name || "Buyer"} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="w-24 shrink-0 text-right text-sm font-extrabold text-[#102B7B] dark:text-blue-400">
                      {formatCurrency(order.amount)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <div className="lg:col-span-2">
          {loading ? (
            <ChartCard title="Orders by Status" empty>
              <div />
            </ChartCard>
          ) : (
            <StatusDonutChart
              data={orderStatusData}
              name="Orders by Status"
              colors={["#102B7B", "#2563eb", "#f59e0b", "#10b981", "#64748b", "#ef4444"]}
            />
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard
          title="Recent Listings"
          description="Your most recently created listings"
          contentClassName="p-0"
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/seller/listings">
                Manage <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          }
        >
          {loading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : recentListings.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No listings yet"
              description="Create your first listing and submit it for admin approval."
              action={
                <Button asChild size="sm">
                  <Link href="/dashboard/seller/listings/create">
                    <Plus className="h-4 w-4" /> Create Listing
                  </Link>
                </Button>
              }
              className="border-0"
            />
          ) : (
            <ul className="divide-y divide-border">
              {recentListings.map((listing, idx) => (
                <li key={`${listing.title}-${idx}`} className="flex items-center gap-3 p-4">
                  <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={getImageUrl(listing.images)}
                      alt={listing.title || "Listing"}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold">{listing.title}</p>
                      {listing.isFeatured ? (
                        <Badge className="bg-amber-400 text-amber-950">
                          <Star className="h-3 w-3 fill-current" /> Featured
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" /> {listing.views || 0}
                      </span>
                      <span>·</span>
                      <span>{formatDate(listing.createdAt)}</span>
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-extrabold text-[#102B7B] dark:text-blue-400">
                      {formatCurrency(listing.price)}
                    </p>
                    <ListingStatusBadge status={listing.status} className="mt-1" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Recent Reviews"
          description="What buyers are saying about you"
          contentClassName="p-0"
        >
          {loading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))}
            </div>
          ) : recentReviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No reviews yet"
              description="Reviews from buyers appear here once their orders are delivered."
              className="border-0"
            />
          ) : (
            <ul className="divide-y divide-border">
              {recentReviews.map((review, idx) => (
                <li key={review._id || idx} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{review.reviewerName || "Buyer"}</span>
                      <Stars rating={review.rating} size={14} />
                    </div>
                    <span className="text-xs text-muted-foreground">{timeAgo(review.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {truncate(review.comment || "", 180)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-4">
          <Skeleton className="h-4 w-40" />
        </div>
      ) : null}
    </div>
  );
}
