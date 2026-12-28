"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  CreditCard,
  DollarSign,
  Eye,
  MessageSquareQuote,
  Package,
  ShieldCheck,
  Star,
  Store,
  Users,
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
  StatCard,
} from "@/components/dashboard-ui";
import {
  AreaTrendChart,
  ChartCard,
  HorizontalBarChart,
  StatusDonutChart,
  toChartData,
} from "@/components/charts";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, getImageUrl, titleCase } from "@/lib/utils";

const ROLE_BADGE = {
  admin: "purple",
  seller: "blue",
  user: "success",
};

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/admin/overview");
      setData(res);
    } catch (err) {
      setError(err.message || "Could not load the admin overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = data?.totals || {};
  const monthlyRevenue = data?.monthlyRevenue || [];
  const listingsByCategory = data?.listingsByCategory || [];
  const recentOrders = data?.recentOrders || [];
  const recentUsers = data?.recentUsers || [];
  const topViewed = data?.topViewedListings || [];
  const orderStatusData = toChartData(data?.orderStatuses || [], "status", "count", titleCase);
  const listingStatusData = toChartData(data?.listingsByStatus || [], "status", "count", titleCase);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BarChart3}
        title="Admin Overview"
        description="Marketplace health at a glance — revenue, users, listings, orders and reviews."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/dashboard/admin/sellers">
                <ShieldCheck className="h-4 w-4" /> Seller Applications
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/admin/listings">
                <Store className="h-4 w-4" /> Review Listings
              </Link>
            </Button>
          </>
        }
      />

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {/* Pending attention banner */}
      {!loading && (totals.pendingListings > 0 || totals.pendingSellers > 0) ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-start gap-3">
            <BellRing className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">Items need your attention</p>
              <p className="mt-0.5 text-xs opacity-90">
                {totals.pendingListings > 0
                  ? `${totals.pendingListings} listing${totals.pendingListings === 1 ? "" : "s"} awaiting approval`
                  : ""}
                {totals.pendingListings > 0 && totals.pendingSellers > 0 ? " · " : ""}
                {totals.pendingSellers > 0
                  ? `${totals.pendingSellers} seller application${totals.pendingSellers === 1 ? "" : "s"} pending review`
                  : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {totals.pendingListings > 0 ? (
              <Button size="sm" variant="outline" className="border-amber-300 bg-white/70 text-amber-900 hover:bg-white dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200" asChild>
                <Link href="/dashboard/admin/listings?status=pending">Review Listings</Link>
              </Button>
            ) : null}
            {totals.pendingSellers > 0 ? (
              <Button size="sm" variant="outline" className="border-amber-300 bg-white/70 text-amber-900 hover:bg-white dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200" asChild>
                <Link href="/dashboard/admin/sellers">Review Applications</Link>
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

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
          label="Total Users"
          value={totals.users ?? 0}
          hint={`${totals.buyers ?? 0} buyers · ${totals.sellers ?? 0} sellers · ${totals.admins ?? 0} admins`}
          icon={Users}
          tone="blue"
          loading={loading}
        />
        <StatCard
          label="Total Listings"
          value={totals.listings ?? 0}
          hint={`${totals.approvedListings ?? 0} approved · ${totals.pendingListings ?? 0} pending · ${totals.soldListings ?? 0} sold`}
          icon={Store}
          tone="purple"
          loading={loading}
        />
        <StatCard
          label="Total Orders"
          value={totals.orders ?? 0}
          hint={`${totals.paidOrders ?? 0} paid`}
          icon={Package}
          tone="amber"
          loading={loading}
        />
        <StatCard
          label="Payments Collected"
          value={formatCurrency(totals.totalPaid ?? 0)}
          hint={`${totals.payments ?? 0} payment record${totals.payments === 1 ? "" : "s"}`}
          icon={CreditCard}
          tone="slate"
          loading={loading}
        />
        <StatCard
          label="Reviews"
          value={totals.reviews ?? 0}
          hint={
            totals.reviews
              ? `Average ${Number(totals.averageRating || 0).toFixed(1)} / 5`
              : "No reviews yet"
          }
          icon={MessageSquareQuote}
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
            emptyText="No paid orders yet. Revenue will appear here."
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
            <ChartCard title="Orders by Status" empty>
              <div />
            </ChartCard>
          ) : (
            <StatusDonutChart data={orderStatusData} name="Orders by Status" />
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard
            title="Listings by Category"
            description="Number of active listings in each category"
            empty={!loading && listingsByCategory.length === 0}
            emptyText="No listings yet."
            height={300}
          >
            {loading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (
              <HorizontalBarChart
                data={listingsByCategory}
                labelKey="name"
                valueKey="count"
                name="Listings"
                color="#102B7B"
              />
            )}
          </ChartCard>
        </div>
        <div className="lg:col-span-2">
          {loading ? (
            <ChartCard title="Listings by Status" empty>
              <div />
            </ChartCard>
          ) : (
            <StatusDonutChart
              data={listingStatusData}
              name="Listings by Status"
              height={300}
              colors={["#f59e0b", "#10b981", "#ef4444", "#64748b", "#2563eb"]}
            />
          )}
        </div>
      </div>

      <SectionCard
        title="Recent Orders"
        description="The latest orders across the marketplace"
        contentClassName="p-0"
        action={
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/admin/orders">
              All Orders <ArrowRight className="h-3.5 w-3.5" />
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
        ) : recentOrders.length === 0 ? (
          <EmptyState icon={Package} title="No orders yet" description="Orders will appear here as buyers shop." className="border-0" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Buyer</th>
                  <th className="px-4 py-3 font-semibold">Seller</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={getImageUrl(order.listing?.images)}
                            alt={order.listing?.title || "Order item"}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <p className="max-w-[180px] truncate font-semibold">
                          {order.listing?.title || "Listing unavailable"}
                        </p>
                      </div>
                    </td>
                    <td className="max-w-[140px] truncate px-4 py-3 text-muted-foreground">
                      {order.buyer?.name || "—"}
                    </td>
                    <td className="max-w-[140px] truncate px-4 py-3 text-muted-foreground">
                      {order.seller?.businessName || order.seller?.name || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold">{formatCurrency(order.amount)}</td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/user/orders/${order.id}`}>Manage</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard
          title="Newest Users"
          description="Recently registered accounts"
          contentClassName="p-0"
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/admin/users">
                All Users <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          }
        >
          {loading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : recentUsers.length === 0 ? (
            <EmptyState icon={Users} title="No users yet" className="border-0" />
          ) : (
            <ul className="divide-y divide-border">
              {recentUsers.map((u) => (
                <li key={u.id} className="flex items-center gap-3 p-4">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted">
                    {u.profileImage ? (
                      <Image src={u.profileImage} alt={u.name || "User"} fill sizes="40px" className="object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-primary text-xs font-bold text-white">
                        {(u.name || "U").slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{u.name || "Unnamed user"}</p>
                    <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge variant={ROLE_BADGE[u.role] || "secondary"}>{titleCase(u.role || "user")}</Badge>
                    <span className="text-[11px] text-muted-foreground">{formatDate(u.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Top Viewed Listings" description="Most popular listings by view count" contentClassName="p-0">
          {loading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : topViewed.length === 0 ? (
            <EmptyState icon={Star} title="No listings yet" className="border-0" />
          ) : (
            <ul className="divide-y divide-border">
              {topViewed.map((listing, idx) => (
                <li key={listing.id || idx} className="flex items-center gap-3 p-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-primary dark:text-blue-300">
                    {idx + 1}
                  </span>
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
                    <p className="truncate text-sm font-semibold">{listing.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {listing.sellerName || "Seller"} · {formatCurrency(listing.price)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <ListingStatusBadge status={listing.status} />
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Eye className="h-3 w-3" /> {listing.views || 0}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
