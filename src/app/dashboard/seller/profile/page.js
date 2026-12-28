"use client";

import { Settings } from "lucide-react";
import { ProfileSettings } from "@/components/profile-settings";
import { PageHeader } from "@/components/dashboard-ui";

export default function SellerProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Settings}
        title="Profile Settings"
        description="Manage your personal details, shop information and profile photo."
      />
      <ProfileSettings />
    </div>
  );
}
