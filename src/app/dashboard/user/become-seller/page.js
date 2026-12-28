"use client";

import { Store } from "lucide-react";
import { BecomeSeller } from "@/components/become-seller";
import { PageHeader } from "@/components/dashboard-ui";

export default function BuyerBecomeSellerPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Store}
        title="Become a Seller"
        description="Apply for a verified seller account. Once an admin approves your application, you can start listing items."
      />
      <BecomeSeller />
    </div>
  );
}
