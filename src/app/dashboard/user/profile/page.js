"use client";

import { Settings } from "lucide-react";
import { ProfileSettings } from "@/components/profile-settings";
import { PageHeader } from "@/components/dashboard-ui";

export default function BuyerProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Settings}
        title="Profile Settings"
        description="Manage your personal details, profile photo and default shipping address."
      />
      <ProfileSettings />
    </div>
  );
}
