"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/categories", { auth: false })
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-muted/20 pb-16">
      <div className="bg-gradient-to-r from-[#0a1b52] to-[#102B7B] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge className="mb-3 bg-white/15 text-blue-50"><Layers className="h-3.5 w-3.5" /> Browse by category</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">All Categories</h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100">
            From electronics and furniture to vehicles and fashion — find pre-owned treasures sorted the way you shop.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-sm text-muted-foreground">
            No categories are available yet.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link key={cat.id} href={`/categories/${cat.slug}`} className="group">
                <Card className="h-full overflow-hidden transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                    {cat.image ? (
                      <Image
                        src={cat.image}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a1b52]/80 via-transparent to-transparent" />
                    <Badge className="absolute left-3 top-3 bg-white/90 text-[#102B7B]">
                      {cat.listingCount || 0} listings
                    </Badge>
                    <h2 className="absolute bottom-4 left-4 text-xl font-extrabold text-white drop-shadow">
                      {cat.name}
                    </h2>
                  </div>
                  <CardContent className="flex items-center justify-between gap-3 p-5 pt-5">
                    <p className="line-clamp-2 text-sm text-muted-foreground">{cat.description}</p>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary transition group-hover:bg-primary group-hover:text-white dark:text-blue-300">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
