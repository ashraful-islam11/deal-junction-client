"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, CreditCard, Eye, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  EmptyState,
  ErrorBox,
  PageHeader,
  Pagination,
  PaymentStatusBadge,
  StatCard,
  TableSkeleton,
} from "@/components/dashboard-ui";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime, titleCase } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

function csvEscape(value) {
  const str = value === null || value === undefined ? "" : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") params.set("status", status);
      const res = await apiFetch(`/api/admin/transactions?${params.toString()}`);
      setTransactions(res.data || []);
      setPagination(res.pagination || null);
      setSummary(res.summary || null);
    } catch (err) {
      setError(err.message || "Could not load transactions.");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const exportCsv = () => {
    if (!transactions.length) {
      return;
    }
    const header = ["Transaction ID", "Date", "Amount", "Method", "Status", "Order ID", "Order Status", "Buyer", "Seller", "Item"];
    const rows = transactions.map((t) => [
      t.transactionId,
      formatDateTime(t.createdAt),
      t.amount,
      t.method,
      t.status,
      t.order?.id,
      t.order?.status,
      t.buyer?.name,
      t.seller?.businessName || t.seller?.name,
      t.listing?.title,
    ]);
    const csv = [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dealdjunction-transactions-page-${page}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const paid = summary?.paid || { count: 0, amount: 0 };
  const pending = summary?.pending || { count: 0, amount: 0 };
  const failed = summary?.failed || { count: 0, amount: 0 };
  const refunded = summary?.refunded || { count: 0, amount: 0 };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CreditCard}
        title="Transactions"
        description="Every Stripe payment record with its order, buyer, seller and current status."
        actions={
          <Button variant="outline" onClick={exportCsv} disabled={loading || transactions.length === 0}>
            Export CSV (page)
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Paid"
          value={formatCurrency(paid.amount || 0)}
          hint={`${paid.count || 0} transaction${paid.count === 1 ? "" : "s"}`}
          icon={CheckCircle2}
          tone="emerald"
          loading={loading}
        />
        <StatCard
          label="Pending"
          value={formatCurrency(pending.amount || 0)}
          hint={`${pending.count || 0} transaction${pending.count === 1 ? "" : "s"}`}
          icon={Clock}
          tone="amber"
          loading={loading}
        />
        <StatCard
          label="Failed"
          value={formatCurrency(failed.amount || 0)}
          hint={`${failed.count || 0} transaction${failed.count === 1 ? "" : "s"}`}
          icon={XCircle}
          tone="rose"
          loading={loading}
        />
        <StatCard
          label="Refunded"
          value={formatCurrency(refunded.amount || 0)}
          hint={`${refunded.count || 0} transaction${refunded.count === 1 ? "" : "s"}`}
          icon={RotateCcw}
          tone="purple"
          loading={loading}
        />
      </div>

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
        <div className="flex flex-wrap items-center gap-3">
          {status !== "all" ? (
            <span className="text-xs text-muted-foreground">Summary reflects the selected status filter.</span>
          ) : null}
          {pagination ? (
            <p className="text-xs text-muted-foreground">
              {pagination.total} transaction{pagination.total === 1 ? "" : "s"} found
            </p>
          ) : null}
        </div>
      </Card>

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title={status === "all" ? "No transactions yet" : `No ${status} transactions`}
          description="Payments appear here as soon as buyers complete Stripe Checkout (or a payment record is created)."
          action={
            status !== "all" ? (
              <Button variant="outline" onClick={() => setStatus("all")}>
                Show All Transactions
              </Button>
            ) : null
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Transaction</th>
                  <th className="px-4 py-3 font-semibold">Item / Order</th>
                  <th className="px-4 py-3 font-semibold">Buyer</th>
                  <th className="px-4 py-3 font-semibold">Seller</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="transition hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <p className="max-w-[170px] truncate font-mono text-xs font-semibold text-foreground" title={tx.transactionId}>
                        {tx.transactionId || "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">{titleCase(tx.method || "card")}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[200px] truncate font-semibold text-foreground">
                        {tx.listing?.title || "Listing unavailable"}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        Order #{String(tx.order?.id || "").slice(-8).toUpperCase()}
                        {tx.order?.status ? ` · ${titleCase(tx.order.status)}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[140px] truncate font-medium text-foreground">{tx.buyer?.name || "—"}</p>
                      <p className="max-w-[140px] truncate text-xs text-muted-foreground">{tx.buyer?.email || ""}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[140px] truncate font-medium text-foreground">
                        {tx.seller?.businessName || tx.seller?.name || "—"}
                      </p>
                      <p className="max-w-[140px] truncate text-xs text-muted-foreground">{tx.seller?.email || ""}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-foreground">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge status={tx.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {formatDateTime(tx.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {tx.order?.id ? (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/user/orders/${tx.order.id}`}>
                            <Eye className="h-3.5 w-3.5" /> Order
                          </Link>
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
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
