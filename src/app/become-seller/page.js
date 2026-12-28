import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";
import { BecomeSeller } from "@/components/become-seller";

export const metadata = {
  title: "Become a Seller",
  description:
    "Apply to become a verified DealJunction seller. List pre-owned items, reach local buyers and track sales with real analytics.",
};

export default function BecomeSellerPage() {
  return (
    <div className="bg-muted/20 pb-16">
      <div className="border-b border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <div className="flex items-start gap-3">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-sm sm:flex">
              <Store className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Sell on DealJunction</h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Apply for a verified seller account. Once an admin approves your application, you can
                publish listings, manage orders and grow your shop with real analytics.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <BecomeSeller />
      </div>
    </div>
  );
}
