"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CreditCard,
  HeartHandshake,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { apiFetch } from "@/lib/api";

const POPULAR = ["Furniture", "Electronics", "Vehicles", "Books", "Fashion"];

const STEPS = [
  {
    icon: Search,
    title: "Discover local deals",
    text: "Search, filter and sort verified listings by category, condition, price and location.",
  },
  {
    icon: CreditCard,
    title: "Pay securely with Stripe",
    text: "Checkout runs through Stripe Checkout. Prices are always verified on the server before you pay.",
  },
  {
    icon: HeartHandshake,
    title: "Receive, review, repeat",
    text: "Track your order from confirmed to delivered, then leave a review to help the community.",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [stats, setStats] = useState({ listings: 0, categories: 0, reviews: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/listings?featured=true&limit=6&sort=featured", { auth: false }).catch(() => ({ data: [] })),
      apiFetch("/api/categories", { auth: false }).catch(() => ({ data: [] })),
      apiFetch("/api/testimonials", { auth: false }).catch(() => ({ data: [] })),
      apiFetch("/api/listings?limit=1", { auth: false }).catch(() => ({ pagination: { total: 0 } })),
    ]).then(([f, c, t, l]) => {
      if (!active) return;
      setFeatured(f.data || []);
      setCategories(c.data || []);
      setTestimonials(t.data || []);
      setStats({
        listings: l.pagination?.total || 0,
        categories: c.data?.length || 0,
        reviews: t.data?.length || 0,
      });
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0a1b52] via-[#102B7B] to-[#1d4ed8] text-white">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_35%),radial-gradient(circle_at_80%_10%,white_0,transparent_30%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <Badge className="mb-4 bg-white/15 text-blue-50 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Community Buy &amp; Sell Marketplace
            </Badge>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Great deals live{" "}
              <span className="text-blue-200">right around the corner.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
              Buy and sell pre-owned goods with neighbors you can trust. Every listing is reviewed,
              every payment is protected, and every review is from a real order.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = search.trim()
                  ? `/listings?q=${encodeURIComponent(search.trim())}`
                  : "/listings";
              }}
              className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-white/20 bg-white/10 p-2 backdrop-blur"
            >
              <Search className="ml-2 h-5 w-5 shrink-0 text-blue-200" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sofas, laptops, bikes, books..."
                aria-label="Search listings"
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-blue-200/80 outline-none"
              />
              <Button type="submit" size="lg" className="bg-white text-[#102B7B] hover:bg-blue-50">
                Search <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-blue-200">Popular:</span>
              {POPULAR.map((term) => (
                <Link
                  key={term}
                  href={`/listings?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50 transition hover:bg-white/20"
                >
                  {term}
                </Link>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-blue-100">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300" /> Verified sellers</span>
              <span className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-blue-200" /> Secure Stripe checkout</span>
              <span className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-amber-300" /> Admin-reviewed listings</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative hidden lg:block"
          >
            <div className="relative ml-auto aspect-[5/4] w-full max-w-lg overflow-hidden rounded-3xl border border-white/20 shadow-2xl">
              <Image
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80"
                alt="Neighbors exchanging second-hand goods"
                fill
                sizes="500px"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a1b52]/70 via-transparent to-transparent" />
            </div>
            <div className="animate-float absolute -left-4 bottom-10 w-56 rounded-2xl border border-white/20 bg-white p-4 text-slate-900 shadow-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live on DealJunction
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#102B7B]">{stats.listings}+</p>
              <p className="text-xs text-slate-500">approved listings ready to ship or pick up</p>
            </div>
            <div className="absolute -right-3 top-6 rounded-2xl bg-white p-3.5 text-slate-900 shadow-xl">
              <div className="flex items-center gap-1 text-amber-500">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-1 text-xs font-medium text-slate-600">Loved by local buyers &amp; sellers</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { icon: Store, label: "Approved listings", value: `${stats.listings}+` },
            { icon: Users, label: "Curated categories", value: stats.categories || 6 },
            { icon: Star, label: "Community reviews", value: "100% verified orders" },
            { icon: Bot, label: "AI assistant", value: "Grounded in real listings" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary dark:text-blue-300">
                <item.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">{item.value}</p>
                <p className="truncate text-xs text-muted-foreground">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured listings */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="blue" className="mb-2"><TrendingUp className="h-3.5 w-3.5" /> Hand-picked deals</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Featured Listings</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Fresh pre-owned finds from approved community sellers.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/listings">Browse all listings <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)
            : featured.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
        </div>
        {!loading && featured.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No featured listings yet. <Link href="/listings" className="font-semibold text-primary">Browse all listings</Link>.
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="outline" className="mb-2">Shop by category</Badge>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Explore Categories</h2>
            </div>
            <Button variant="ghost" asChild>
              <Link href="/categories">View all categories <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-40 rounded-2xl" />
                ))
              : categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="group relative flex h-40 flex-col justify-end overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {cat.image ? (
                      <Image
                        src={cat.image}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 16vw"
                        className="object-cover opacity-60 transition duration-500 group-hover:scale-110"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a1b52]/90 via-[#0a1b52]/30 to-transparent" />
                    <div className="relative">
                      <p className="text-sm font-bold text-white">{cat.name}</p>
                      <p className="text-xs text-blue-100">{cat.listingCount || 0} listings</p>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <Badge variant="outline" className="mb-2">Simple &amp; safe</Badge>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">How DealJunction Works</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            From discovering an item to leaving a review, every step is built for trust between neighbors.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="relative h-full overflow-hidden">
                <CardContent className="p-6 pt-6">
                  <span className="absolute right-4 top-3 text-5xl font-black text-primary/10">0{idx + 1}</span>
                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-md">
                    <step.icon className="h-6 w-6" />
                  </span>
                  <h3 className="text-lg font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* AI assistant + seller CTA */}
      <section className="mx-auto grid w-full max-w-7xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#102B7B] to-[#1d4ed8] p-8 text-white shadow-xl">
          <Sparkles className="mb-4 h-8 w-8 text-blue-200" />
          <h2 className="text-2xl font-extrabold">Meet the DealJunction Assistant</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-blue-100">
            Ask for “furniture under $500 in Austin” and get answers grounded strictly in approved
            listings — real prices, real locations, zero hallucinated stock.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold">
            <Bot className="h-4 w-4" /> Click “Ask AI” in the corner to try it
          </p>
        </div>
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-sm">
          <Store className="mb-4 h-8 w-8 text-primary" />
          <h2 className="text-2xl font-extrabold">Turn unused items into cash</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Apply to become a verified seller, list pre-owned items with up to 8 photos, and track
            sales with real analytics in your seller dashboard.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/become-seller">Become a Seller <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/listings">Browse Listings</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <Badge variant="outline" className="mb-2">Community voices</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">What Neighbors Say</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)
              : testimonials.map((t) => (
                  <Card key={t.id} className="h-full">
                    <CardContent className="flex h-full flex-col p-6 pt-6">
                      <div className="mb-3 flex items-center gap-1 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < t.rating ? "fill-current" : "text-slate-300 dark:text-slate-600"}`}
                          />
                        ))}
                      </div>
                      <p className="flex-1 text-sm leading-relaxed text-muted-foreground">“{t.comment}”</p>
                      <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                        {t.avatar ? (
                          <Image
                            src={t.avatar}
                            alt={t.name}
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : null}
                        <div>
                          <p className="text-sm font-semibold">{t.name}</p>
                          <p className="text-xs text-muted-foreground">{t.role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
          </div>
        </div>
      </section>
    </div>
  );
}
