"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FullPageLoader } from "@/components/dashboard-ui";
import { useAuth } from "@/components/auth-provider";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?redirect=/dashboard");
      return;
    }
    if (user.role === "admin") router.replace("/dashboard/admin");
    else if (user.role === "seller") router.replace("/dashboard/seller");
    else router.replace("/dashboard/user");
  }, [user, loading, router]);

  return <FullPageLoader label="Opening your dashboard..." />;
}
