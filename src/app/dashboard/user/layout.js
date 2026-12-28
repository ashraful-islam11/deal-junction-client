"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LayoutDashboard, MessageSquareQuote, Package, Settings, Store } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { DashboardSkeleton } from "@/components/dashboard-ui";
import { useAuth } from "@/components/auth-provider";

export default function BuyerDashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard/user")}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) return <DashboardSkeleton />;

  const links = [
    { href: "/dashboard/user", label: user.role === "user" ? "Overview" : "Buying Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: MessageSquareQuote },
    ...(user.role === "user" ? [{ href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store }] : []),
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: Settings },
  ];

  return (
    <DashboardShell links={links} roleLabel={user.role === "user" ? "Buyer Dashboard" : "Buyer Area"}>
      {children}
    </DashboardShell>
  );
}
