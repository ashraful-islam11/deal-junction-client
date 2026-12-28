"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Building2,
  Check,
  Clock,
  ExternalLink,
  FileText,
  Search,
  ShieldCheck,
  Store,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  EmptyState,
  ErrorBox,
  PageHeader,
  Pagination,
  SectionCard,
  TableSkeleton,
} from "@/components/dashboard-ui";
import { apiFetch } from "@/lib/api";
import { formatDate, formatDateTime, titleCase } from "@/lib/utils";

const APP_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const SELLER_STATUS_FILTER = [
  { value: "all", label: "All sellers" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_BADGE = { approved: "success", pending: "warning", rejected: "destructive" };

function Avatar({ src, name }) {
  return (
    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted">
      {src ? (
        <Image src={src} alt={name || "User"} fill sizes="40px" className="object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-primary text-xs font-bold text-white">
          {(name || "U").slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function ApplicationsTab() {
  const [apps, setApps] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectNote, setRejectNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status !== "all") params.set("status", status);
      const res = await apiFetch(`/api/admin/seller-applications?${params.toString()}`);
      setApps(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Could not load seller applications.");
      setApps([]);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (id, newStatus, adminNote) => {
    setSaving(true);
    try {
      const body = { status: newStatus };
      if (adminNote && adminNote.trim()) body.adminNote = adminNote.trim();
      const res = await apiFetch(`/api/admin/seller-applications/${id}`, {
        method: "PATCH",
        body,
      });
      toast.success(res.message || `Application ${newStatus}.`);
      setApproveTarget(null);
      setRejectTarget(null);
      setRejectNote("");
      await load();
    } catch (err) {
      toast.error(err.message || "Could not update the application.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Filter by status</span>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            options={APP_STATUS_OPTIONS}
            className="w-44"
          />
        </div>
        {pagination ? (
          <p className="text-xs text-muted-foreground">
            {pagination.total} application{pagination.total === 1 ? "" : "s"} found
          </p>
        ) : null}
      </Card>

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : apps.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={status === "all" ? "No seller applications yet" : `No ${status} applications`}
          description="When a buyer applies to become a seller, their application will appear here for review."
        />
      ) : (
        <div className="space-y-4">
          {apps.map((app) => {
            const isPending = app.status === "pending";
            const hasDocUrl = /^https?:\/\//i.test(app.nidOrDocument || "");
            return (
              <Card key={app.id} className="overflow-hidden">
                <div className="flex flex-col gap-3 border-b border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={app.user?.profileImage} name={app.user?.name} />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-foreground">{app.user?.name || "Applicant"}</p>
                      <p className="truncate text-xs text-muted-foreground">{app.user?.email || "—"}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={STATUS_BADGE[app.status] || "secondary"}>
                      {app.status === "pending" ? <Clock className="h-3 w-3" /> : null}
                      {titleCase(app.status)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">Submitted {formatDate(app.createdAt)}</span>
                  </div>
                </div>

                <div className="space-y-4 p-4 sm:p-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        <Building2 className="h-3.5 w-3.5" /> Business name
                      </p>
                      <p className="mt-1.5 font-semibold text-foreground">{app.businessName || "—"}</p>
                    </div>
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        <FileText className="h-3.5 w-3.5" /> NID / Verification document
                      </p>
                      <div className="mt-1.5">
                        {hasDocUrl ? (
                          <a
                            href={app.nidOrDocument}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-2 hover:underline dark:text-blue-400"
                          >
                            View document <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <p className="break-all text-sm text-foreground">
                            {app.nidOrDocument ? app.nidOrDocument : <span className="text-muted-foreground">Not provided</span>}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      What they plan to sell
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                      {app.businessDescription || "—"}
                    </p>
                  </div>

                  {!isPending ? (
                    <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs">
                      <p className="font-semibold text-foreground">
                        Reviewed {app.status} · {app.reviewedAt ? formatDateTime(app.reviewedAt) : "—"}
                      </p>
                      {app.adminNote ? (
                        <p className="mt-1 text-muted-foreground">
                          <span className="font-semibold text-foreground">Admin note:</span> {app.adminNote}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button variant="success" onClick={() => setApproveTarget(app)} disabled={saving}>
                        <Check className="h-4 w-4" /> Approve Application
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          setRejectNote("");
                          setRejectTarget(app);
                        }}
                        disabled={saving}
                      >
                        <X className="h-4 w-4" /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {pagination ? <Pagination pagination={pagination} onPageChange={setPage} /> : null}

      <ConfirmDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open && !saving) setApproveTarget(null);
        }}
        title="Approve this seller application?"
        description={
          approveTarget
            ? `${approveTarget.user?.name || "This applicant"} will become an approved seller for "${approveTarget.businessName}" and can immediately create listings (each listing still needs admin approval).`
            : ""
        }
        confirmLabel="Approve Seller"
        loading={saving}
        onConfirm={() => approveTarget && review(approveTarget.id, "approved")}
      />

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !saving) setRejectTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject this seller application?</DialogTitle>
            <DialogDescription>
              {rejectTarget
                ? `${rejectTarget.user?.name || "The applicant"} will be notified in their dashboard and can update their details and reapply.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="reject-note">Admin note (optional)</Label>
            <Textarea
              id="reject-note"
              rows={3}
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="Explain what needs to change so the applicant can fix it before reapplying..."
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">Shown to the applicant on their Become a Seller page.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)} disabled={saving}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => rejectTarget && review(rejectTarget.id, "rejected", rejectNote)}
              disabled={saving}
            >
              {saving ? "Rejecting..." : "Reject Application"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SellersTab() {
  const [sellers, setSellers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") params.set("status", status);
      if (search) params.set("search", search);
      const res = await apiFetch(`/api/admin/sellers?${params.toString()}`);
      setSellers(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Could not load sellers.");
      setSellers([]);
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  const submitSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={submitSearch} className="flex w-full max-w-md items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email or business..."
              className="pl-9"
              aria-label="Search sellers"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Status</span>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            options={SELLER_STATUS_FILTER}
            className="w-40"
          />
        </div>
      </Card>

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : sellers.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No sellers found"
          description="Try a different status filter or search term."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Seller</th>
                  <th className="px-4 py-3 font-semibold">Business</th>
                  <th className="px-4 py-3 font-semibold">Seller Status</th>
                  <th className="px-4 py-3 font-semibold">Account</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sellers.map((seller) => (
                  <tr key={seller.id} className="transition hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={seller.profileImage} name={seller.name} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{seller.name || "Unnamed seller"}</p>
                          <p className="truncate text-xs text-muted-foreground">{seller.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[200px] truncate font-medium text-foreground">
                        {seller.businessName || <span className="text-muted-foreground">—</span>}
                      </p>
                      {seller.businessDescription ? (
                        <p className="max-w-[220px] truncate text-xs text-muted-foreground" title={seller.businessDescription}>
                          {seller.businessDescription}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_BADGE[seller.sellerStatus] || "secondary"}>
                        {titleCase(seller.sellerStatus || "pending")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {seller.isBanned ? (
                        <Badge variant="destructive">Banned</Badge>
                      ) : (
                        <Badge variant="success">Active</Badge>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                      {formatDate(seller.createdAt)}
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

export default function AdminSellersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={ShieldCheck}
        title="Sellers & Applications"
        description="Review seller applications, approve or reject them with a note, and manage existing sellers."
      />

      <Tabs defaultValue="applications">
        <TabsList>
          <TabsTrigger value="applications" className="gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" /> Seller Applications
          </TabsTrigger>
          <TabsTrigger value="sellers" className="gap-1.5">
            <UserRound className="h-3.5 w-3.5" /> Sellers
          </TabsTrigger>
        </TabsList>
        <TabsContent value="applications">
          <ApplicationsTab />
        </TabsContent>
        <TabsContent value="sellers">
          <SellersTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
