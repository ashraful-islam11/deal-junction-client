"use client";

import { Settings } from "lucide-react";
import { ProfileSettings } from "@/components/profile-settings";
import { PageHeader } from "@/components/dashboard-ui";

export default function AdminProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Settings}
        title="Profile Settings"
        description="Manage your administrator profile, photo and contact details."
      />
      <ProfileSettings />
    </div>
  );
}
