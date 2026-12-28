"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Package, Settings2 } from "lucide-react";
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

const PAYMENT_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") params.set("status", status);
      if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);
      const res = await apiFetch(`/api/admin/orders?${params.toString()}`);
      setOrders(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Could not load orders.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, status, paymentStatus]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Package}
        title="Orders"
        description="Monitor every order in the marketplace and step in to confirm, ship, deliver, cancel or refund."
      />

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
        <Settings2 className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Open an order with <strong>Manage</strong> to update its lifecycle status. Cancelling or refunding a paid
          order automatically marks its payment as refunded and relists the item.
        </p>
      </div>

      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">Status</span>
            <Select
              value={status}
              onValueChange={(v) => {
                setStatus(v);
                setPage(1);
              }}
              options={STATUS_OPTIONS}
              className="w-40"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">Payment</span>
            <Select
              value={paymentStatus}
              onValueChange={(v) => {
                setPaymentStatus(v);
                setPage(1);
              }}
              options={PAYMENT_OPTIONS}
              className="w-40"
            />
          </div>
        </div>
        {pagination ? (
          <p className="text-xs text-muted-foreground">
            {pagination.total} order{pagination.total === 1 ? "" : "s"} found
          </p>
        ) : null}
      </Card>

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description="No orders match the selected filters. Try widening your filters to see more orders."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setStatus("all");
                setPaymentStatus("all");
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
                          <p className="max-w-[200px] truncate font-semibold text-foreground">
                            {order.listing?.title || "Listing unavailable"}
                          </p>
                          <p className="font-mono text-[11px] text-muted-foreground">
                            #{String(order.id).slice(-8).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[140px] truncate font-medium text-foreground">{order.buyer?.name || "—"}</p>
                      <p className="max-w-[140px] truncate text-xs text-muted-foreground">{order.buyer?.email || ""}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[140px] truncate font-medium text-foreground">
                        {order.seller?.businessName || order.seller?.name || "—"}
                      </p>
                      <p className="max-w-[140px] truncate text-xs text-muted-foreground">{order.seller?.email || ""}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-foreground">
                      {formatCurrency(order.amount)}
                    </td>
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
                        <Link href={`/dashboard/user/orders/${order.id}`}>
                          <Eye className="h-3.5 w-3.5" /> Manage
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
