"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Package, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  EmptyState,
  ErrorBox,
  OrderStatusBadge,
  PageHeader,
  Pagination,
  PaymentStatusBadge,
  TableSkeleton,
} from "@/components/dashboard-ui";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, getImageUrl } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status !== "all") params.set("status", status);
      const res = await apiFetch(`/api/orders/my?${params.toString()}`);
      setOrders(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Could not load your orders.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Package}
        title="My Orders"
        description="Pay for pending orders, track shipments, confirm delivery and download receipts."
        actions={
          <Button asChild>
            <Link href="/listings">
              <ShoppingBag className="h-4 w-4" /> Continue Shopping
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
            {pagination.total} order{pagination.total === 1 ? "" : "s"} found
          </p>
        ) : null}
      </Card>

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title={status === "all" ? "You haven't placed any orders yet" : `No ${status} orders`}
          description={
            status === "all"
              ? "Find something you love in the marketplace and your orders will appear here."
              : "Try selecting a different status filter to see more of your orders."
          }
          action={
            <Button asChild>
              <Link href="/listings">Browse Listings</Link>
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Order Date</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="hidden px-4 py-3 font-semibold md:table-cell">Payment</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={getImageUrl(order.listing?.images)}
                            alt={order.listing?.title || "Order item"}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate font-semibold text-foreground">
                            {order.listing?.title || "Listing unavailable"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            Seller: {order.seller?.businessName || order.seller?.name || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-foreground">
                      {formatCurrency(order.amount)}
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/user/orders/${order.id}`}>
                          <Eye className="h-3.5 w-3.5" /> View
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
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
    </div>
  );
}
