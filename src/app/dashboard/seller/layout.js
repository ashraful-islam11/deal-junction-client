"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Package, Settings, ShoppingBag, Store } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { DashboardSkeleton } from "@/components/dashboard-ui";
import { SellerPendingGate } from "@/components/become-seller";
import { useAuth } from "@/components/auth-provider";

export default function SellerDashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard/seller")}`);
      return;
    }
    if (user.role === "user") {
      router.replace("/dashboard/user/become-seller");
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) return <DashboardSkeleton />;
  if (user.role === "user") return <DashboardSkeleton />;

  const links = [
    { href: "/dashboard/seller", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: Store },
    { href: "/dashboard/seller/sales", label: "Sales", icon: ShoppingBag },
    { href: "/dashboard/seller/purchases", label: "Purchases", icon: Package },
    { href: "/dashboard/seller/profile", label: "Profile Settings", icon: Settings },
  ];

  const isApproved = user.role === "admin" || user.sellerStatus === "approved";
  const gated = !isApproved && pathname !== "/dashboard/seller/profile";

  return (
    <DashboardShell
      links={links}
      roleLabel={user.role === "admin" ? "Seller Tools · Admin" : "Seller Dashboard"}
    >
      {gated ? <SellerPendingGate /> : children}
    </DashboardShell>
  );
}
