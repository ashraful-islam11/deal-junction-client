import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "About Us" };

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust by design",
    text: "Every seller is reviewed by admins, every listing is approved before going live, and every payment is processed securely through Stripe.",
  },
  {
    icon: HeartHandshake,
    title: "Community first",
    text: "DealJunction connects neighbors, not anonymous strangers. Local pickup, clear seller profiles and honest reviews keep deals human.",
  },
  {
    icon: Leaf,
    title: "Give things a second life",
    text: "Pre-owned goods keep quality products in circulation and out of landfills. Buying used is good for your wallet and the planet.",
  },
  {
    icon: Sparkles,
    title: "Smart and grounded",
    text: "Our AI assistant recommends only approved listings that exist in the marketplace right now — no invented prices or fake stock.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[#0a1b52] via-[#102B7B] to-[#1d4ed8] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge className="mb-4 bg-white/15 text-blue-50">About DealJunction</Badge>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            A marketplace built on neighborly trust.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg">
            DealJunction started with a simple idea: buying and selling second-hand shouldn&apos;t feel risky.
            We combine community moderation, verified seller onboarding and secure payments so good things
            find new homes safely.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-white text-[#102B7B] hover:bg-blue-50">
              <Link href="/listings">Browse Listings <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link href="/become-seller">Become a Seller</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <Badge variant="outline" className="mb-3">Our mission</Badge>
            <h2 className="text-3xl font-extrabold tracking-tight">
              Make local re-commerce simple, safe and rewarding.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              DealJunction is a role-based community buy &amp; sell marketplace for pre-owned goods.
              Buyers discover items with powerful search, wishlists and an AI shopping assistant. Sellers
              apply for verification, manage listings and track sales with real analytics. Admins moderate
              every listing, seller application, order and review from one dashboard.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Orders follow a transparent lifecycle — pending, confirmed, shipped and delivered — with
              Stripe Checkout payments, downloadable PDF receipts and review access unlocked only after
              delivery.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4">
              {[
                { icon: Users, label: "Community roles", value: "3" },
                { icon: Store, label: "Categories", value: "6+" },
                { icon: BadgeCheck, label: "Admin-reviewed", value: "100%" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-border bg-card p-4">
                  <s.icon className="mb-2 h-5 w-5 text-primary" />
                  <p className="text-2xl font-extrabold text-[#102B7B] dark:text-blue-400">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {VALUES.map((v) => (
              <Card key={v.title} className="h-full">
                <CardContent className="p-6 pt-6">
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary dark:text-blue-300">
                    <v.icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-bold">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/40 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Ready to join the junction?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Whether you&apos;re clearing out a room or hunting for a bargain, there&apos;s a place for you here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild><Link href="/register">Create an Account</Link></Button>
            <Button variant="outline" asChild><Link href="/contact">Contact Us</Link></Button>
          </div>
        </div>
      </section>
    </div>
  );
}
