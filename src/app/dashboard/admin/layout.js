"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  FolderTree,
  MessageSquareQuote,
  Package,
  Settings,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { DashboardSkeleton } from "@/components/dashboard-ui";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";

export default function AdminDashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, setPending] = useState({ pendingListings: 0, pendingApplications: 0 });

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard/admin")}`);
      return;
    }
    if (user.role !== "admin") {
      router.replace("/unauthorized");
    }
  }, [loading, user, router, pathname]);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    apiFetch("/api/admin/pending-counts")
      .then((res) => {
        if (active) setPending(res || { pendingListings: 0, pendingApplications: 0 });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdmin, pathname]);

  if (loading || !user || !isAdmin) return <DashboardSkeleton />;

  const links = [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    {
      href: "/dashboard/admin/sellers",
      label: "Sellers",
      icon: ShieldCheck,
      badge: pending.pendingApplications > 0 ? pending.pendingApplications : undefined,
    },
    {
      href: "/dashboard/admin/listings",
      label: "Listings",
      icon: Store,
      badge: pending.pendingListings > 0 ? pending.pendingListings : undefined,
    },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquareQuote },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: Settings },
  ];

  return (
    <DashboardShell links={links} roleLabel="Admin Dashboard">
      {children}
    </DashboardShell>
  );
}
