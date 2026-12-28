"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Ban, CheckCircle2, Search, ShieldCheck, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  EmptyState,
  ErrorBox,
  PageHeader,
  Pagination,
  TableSkeleton,
} from "@/components/dashboard-ui";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";
import { formatDate, titleCase } from "@/lib/utils";

const ROLE_FILTER_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "user", label: "Buyers" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
];

const ROLE_EDIT_OPTIONS = [
  { value: "user", label: "Buyer" },
  { value: "seller", label: "Seller" },
  { value: "admin", label: "Admin" },
];

const ROLE_BADGE = { admin: "purple", seller: "blue", user: "success" };

const SELLER_STATUS_BADGE = { approved: "success", pending: "warning", rejected: "destructive" };

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (search) params.set("search", search);
      const res = await apiFetch(`/api/admin/users?${params.toString()}`);
      setUsers(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Could not load users.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const submitSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  const askRoleChange = (target, newRole) => {
    if (newRole === target.role) return;
    setConfirm({
      type: "role",
      payload: { id: target.id, name: target.name || target.email, role: newRole },
      title: `Change role to ${titleCase(newRole)}?`,
      description:
        newRole === "admin"
          ? `${target.name || target.email} will get full administrator access, including managing users, listings, orders and payouts.`
          : newRole === "seller"
            ? `${target.name || target.email} will become a seller. If they don't have an approved seller status yet, they'll start as pending until you approve an application.`
            : `${target.name || target.email} will become a buyer. Seller capabilities and seller status will be removed.`,
      confirmLabel: "Change Role",
      destructive: newRole === "user" || target.role === "admin",
    });
  };

  const askBanToggle = (target) => {
    const banning = !target.isBanned;
    setConfirm({
      type: "ban",
      payload: { id: target.id, isBanned: banning },
      title: banning ? "Ban this user?" : "Unban this user?",
      description: banning
        ? `${target.name || target.email} will be signed out and blocked from accessing the marketplace until unbanned.`
        : `${target.name || target.email} will regain access to their account and the marketplace.`,
      confirmLabel: banning ? "Ban User" : "Unban User",
      destructive: banning,
    });
  };

  const runConfirm = async () => {
    if (!confirm) return;
    setSaving(true);
    try {
      const body = confirm.type === "role" ? { role: confirm.payload.role } : { isBanned: confirm.payload.isBanned };
      const res = await apiFetch(`/api/admin/users/${confirm.payload.id}`, {
        method: "PATCH",
        body,
      });
      toast.success(res.message || "User updated.");
      if (res.data) {
        setUsers((prev) => prev.map((u) => (u.id === res.data.id ? { ...u, ...res.data } : u)));
      }
      setConfirm(null);
      await load();
    } catch (err) {
      toast.error(err.message || "Could not update the user.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="Users"
        description="Manage buyer, seller and admin accounts. Ban abusive users or adjust roles."
      />

      <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={submitSearch} className="flex w-full max-w-md items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or email..."
              className="pl-9 pr-9"
              aria-label="Search users"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          <Button type="submit">Search</Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Role</span>
          <Select
            value={roleFilter}
            onValueChange={(v) => {
              setRoleFilter(v);
              setPage(1);
            }}
            options={ROLE_FILTER_OPTIONS}
            className="w-40"
          />
        </div>
      </Card>

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try adjusting your search or role filter to find the account you're looking for."
          action={
            search || roleFilter !== "all" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setRoleFilter("all");
                  clearSearch();
                }}
              >
                Reset Filters
              </Button>
            ) : null
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Current Role</th>
                  <th className="px-4 py-3 font-semibold">Seller Status</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="transition hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted">
                            {u.profileImage ? (
                              <Image
                                src={u.profileImage}
                                alt={u.name || "User"}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center bg-primary text-xs font-bold text-white">
                                {(u.name || "U").slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                              {u.name || "Unnamed user"}{" "}
                              {isSelf ? (
                                <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-primary dark:text-blue-300">
                                  You
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={ROLE_BADGE[u.role] || "secondary"}>{titleCase(u.role || "user")}</Badge>
                          <div className="w-32">
                            <Select
                              value={u.role || "user"}
                              onValueChange={(value) => askRoleChange(u, value)}
                              options={ROLE_EDIT_OPTIONS}
                              disabled={isSelf}
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>
                        {isSelf ? (
                          <p className="mt-1 text-[11px] text-muted-foreground">You can&apos;t change your own role.</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        {u.role === "seller" && u.sellerStatus ? (
                          <Badge variant={SELLER_STATUS_BADGE[u.sellerStatus] || "secondary"}>
                            {titleCase(u.sellerStatus)}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {u.isBanned ? (
                          <Badge variant="destructive">
                            <Ban className="h-3 w-3" /> Banned
                          </Badge>
                        ) : (
                          <Badge variant="success">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </Badge>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isSelf ? (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <ShieldCheck className="h-3.5 w-3.5" /> Protected
                          </span>
                        ) : (
                          <Button
                            variant={u.isBanned ? "outline" : "destructive"}
                            size="sm"
                            onClick={() => askBanToggle(u)}
                          >
                            {u.isBanned ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" /> Unban
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" /> Ban
                              </>
                            )}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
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

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => {
          if (!open && !saving) setConfirm(null);
        }}
        title={confirm?.title}
        description={confirm?.description}
        confirmLabel={confirm?.confirmLabel}
        destructive={confirm?.destructive}
        loading={saving}
        onConfirm={runConfirm}
      />
    </div>
  );
}
