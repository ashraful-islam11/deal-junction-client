"use client";

import { Plus } from "lucide-react";
import { ListingForm } from "@/components/listing-form";
import { PageHeader } from "@/components/dashboard-ui";

export default function CreateListingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Plus}
        title="Create a Listing"
        description="Add clear photos, an honest description and a fair price. New listings are reviewed by an admin before going live."
      />
      <ListingForm mode="create" />
    </div>
  );
}
