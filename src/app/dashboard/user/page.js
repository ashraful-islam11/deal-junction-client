"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Heart,
  LayoutDashboard,
  MessageSquareQuote,
  Package,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  EmptyState,
  ErrorBox,
  OrderStatusBadge,
  PageHeader,
  PaymentStatusBadge,
  SectionCard,
  StatCard,
} from "@/components/dashboard-ui";
import { AreaTrendChart, ChartCard, StatusDonutChart, toChartData } from "@/components/charts";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, getImageUrl, titleCase } from "@/lib/utils";

export default function BuyerOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/analytics/buyer/overview");
      setData(res);
    } catch (err) {
      setError(err.message || "Could not load your overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = data?.totals || {};
  const statusData = toChartData(data?.ordersByStatus || [], "_id", "count", titleCase);
  const monthlySpend = data?.monthlySpend || [];
  const recentOrders = data?.recentOrders || [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        title={`Welcome back, ${user?.name?.split(" ")[0] || "there"}`}
        description="Track your orders, spending, wishlist and reviews in one place."
        actions={
          <Button asChild>
            <Link href="/listings">
              <ShoppingBag className="h-4 w-4" /> Browse Listings
            </Link>
          </Button>
        }
      />

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Orders"
          value={totals.orders ?? 0}
          hint={`${totals.paidOrders ?? 0} paid`}
          icon={Package}
          tone="blue"
          loading={loading}
        />
        <StatCard
          label="Total Spent"
          value={formatCurrency(totals.totalSpent ?? 0)}
          hint="Paid & non-refunded orders"
          icon={Wallet}
          tone="emerald"
          loading={loading}
        />
        <StatCard
          label="Paid Orders"
          value={totals.paidOrders ?? 0}
          hint="Completed payments"
          icon={ShoppingBag}
          tone="purple"
          loading={loading}
        />
        <StatCard
          label="Wishlist Items"
          value={totals.wishlistCount ?? 0}
          hint="Saved for later"
          icon={Heart}
          tone="rose"
          loading={loading}
        />
        <StatCard
          label="Reviews Written"
          value={totals.reviews ?? 0}
          hint="On delivered orders"
          icon={MessageSquareQuote}
          tone="amber"
          loading={loading}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard
            title="Monthly Spending"
            description="Amount paid on orders over the last 12 months"
            empty={!loading && monthlySpend.length === 0}
            emptyText="No paid orders yet. Your spending trend will appear here."
          >
            {loading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (
              <AreaTrendChart data={monthlySpend} xKey="month" yKey="amount" name="Spent" color="#10b981" />
            )}
          </ChartCard>
        </div>
        <div className="lg:col-span-2">
          {loading ? (
            <ChartCard title="Orders by Status" empty>
              <div />
            </ChartCard>
          ) : (
            <StatusDonutChart data={statusData} name="Orders by Status" />
          )}
        </div>
      </div>

      <SectionCard
        title="Recent Orders"
        description="Your latest purchases and their current status"
        contentClassName="p-0"
        action={
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/user/orders">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        }
      >
        {loading ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4">
                <Skeleton className="h-14 w-16 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="When you buy an item on DealJunction, it will show up here so you can pay, track shipping and leave a review."
            action={
              <Button asChild>
                <Link href="/listings">Start Shopping</Link>
              </Button>
            }
            className="border-0"
          />
        ) : (
          <ul className="divide-y divide-border">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/dashboard/user/orders/${order.id}`}
                  className="flex flex-wrap items-center gap-4 p-4 transition hover:bg-muted/50 sm:flex-nowrap"
                >
                  <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={getImageUrl(order.listing?.images)}
                      alt={order.listing?.title || "Order item"}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {order.listing?.title || "Listing unavailable"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDate(order.createdAt)} · Seller:{" "}
                      {order.seller?.businessName || order.seller?.name || "—"}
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
    </div>
  );
}
