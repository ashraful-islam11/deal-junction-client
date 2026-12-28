import Link from "next/link";
import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Terms & Conditions" };

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: "By creating an account or using DealJunction, you agree to these Terms & Conditions. If you do not agree, please do not use the marketplace. You must be at least 18 years old or have permission from a parent or guardian to transact.",
  },
  {
    title: "2. Accounts & Roles",
    body: "DealJunction offers buyer, seller and administrator roles. You are responsible for keeping your login credentials secure and for all activity under your account. Buyers may apply to become sellers. Seller accounts remain pending until an administrator approves the application. We may suspend or ban accounts that violate these terms or attempt fraud.",
  },
  {
    title: "3. Listings & Content",
    body: "Sellers must provide accurate titles, descriptions, photos, condition, price and location for every item. New and edited listings require admin approval before appearing publicly. Prohibited items include stolen goods, counterfeit products, weapons, illegal substances and anything that infringes third-party rights. DealJunction may reject, remove or feature listings at its discretion.",
  },
  {
    title: "4. Orders, Payments & Refunds",
    body: "All payments are processed securely by Stripe Checkout. Prices are taken from the server-side listing at order time — the amount shown at checkout is the final order total. Orders move through pending, confirmed, shipped and delivered states. Buyers may cancel unpaid pending orders. Administrators may cancel or refund orders in accordance with marketplace policy. Reviews unlock only after an order is marked delivered.",
  },
  {
    title: "5. Reviews & Testimonials",
    body: "Only buyers with a delivered order may leave a review for that order, and only one review is allowed per order. Reviews must be honest and respectful. Administrators may remove reviews that contain abuse, spam or false claims.",
  },
  {
    title: "6. AI Assistant",
    body: "The DealJunction Assistant uses an AI model to summarize approved listings that match your question. Recommendations are grounded strictly in live listing data. AI responses are informational only and do not constitute a binding offer; always verify the listing page before purchasing.",
  },
  {
    title: "7. Wishlist & Account Data",
    body: "We store the information needed to operate your account and orders, including wishlists, shipping addresses, listings, order history and reviews. We do not sell your personal data. Images uploaded to listings are hosted via ImgBB. Payments are handled by Stripe and we never store full card numbers.",
  },
  {
    title: "8. Limitation of Liability",
    body: "DealJunction provides the marketplace \"as is\" and is not a party to the sale between buyer and seller. We facilitate discovery, moderation and payment processing. To the fullest extent permitted by law, DealJunction is not liable for indirect or consequential damages arising from transactions between users.",
  },
  {
    title: "9. Changes to These Terms",
    body: "We may update these terms from time to time. Material changes will be announced on the site. Continued use of DealJunction after changes take effect constitutes acceptance of the revised terms.",
  },
];

export default function TermsPage() {
  return (
    <div className="bg-muted/20 pb-16">
      <div className="bg-gradient-to-r from-[#0a1b52] to-[#102B7B] py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Badge className="mb-3 bg-white/15 text-blue-50"><FileText className="h-3.5 w-3.5" /> Legal</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Terms &amp; Conditions</h1>
          <p className="mt-2 text-sm text-blue-100">Last updated: January 2026 · Please read carefully before using DealJunction.</p>
        </div>
      </div>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-5">
          {SECTIONS.map((s) => (
            <div key={s.title} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-bold">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          Questions about these terms? <Link href="/contact" className="font-semibold text-primary hover:underline">Contact us</Link>.
        </p>
      </div>
    </div>
  );
}
