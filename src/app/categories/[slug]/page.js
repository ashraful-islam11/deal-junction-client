"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { ArrowLeft, PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { apiFetch } from "@/lib/api";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "views", label: "Most viewed" },
  { value: "featured", label: "Featured first" },
];

export default function CategoryDetailPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/api/categories/${slug}`, { auth: false })
      .then((res) => setCategory(res.data))
      .catch((err) => setError(err.message || "Category not found."));
  }, [slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch(`/api/listings?category=${slug}&sort=${sort}&page=${page}&limit=9`, { auth: false })
      .then((res) => {
        if (!active) return;
        setListings(res.data || []);
        setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .catch(() => active && setListings([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug, sort, page]);

  if (error) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-extrabold">Category not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Button className="mt-6" asChild>
          <Link href="/categories"><ArrowLeft className="h-4 w-4" /> All categories</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-muted/20 pb-16">
      <div className="relative overflow-hidden bg-[#0a1b52] py-12 text-white">
        {category?.image && (
          <>
            <Image src={category.image} alt={category.name} fill sizes="100vw" className="object-cover opacity-30" priority />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a1b52] via-[#0a1b52]/85 to-[#102B7B]/60" />
          </>
        )}
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/categories" className="mb-4 inline-flex items-center gap-1.5 text-sm text-blue-200 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All categories
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{category?.name || "Category"}</h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100">{category?.description}</p>
          <Badge className="mt-4 bg-white/15 text-white">{category?.listingCount || 0} listings in this category</Badge>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {loading ? "Loading listings..." : `${pagination.total} approved listing${pagination.total === 1 ? "" : "s"}`}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Sort</span>
            <Select
              value={sort}
              onValueChange={(v) => {
                setSort(v);
                setPage(1);
              }}
              options={SORTS}
              className="h-9 w-[180px]"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card p-14 text-center">
            <PackageOpen className="mb-3 h-10 w-10 text-muted-foreground" />
            <h2 className="text-lg font-bold">No live listings in this category</h2>
            <p className="mt-1 text-sm text-muted-foreground">Check back soon or browse other categories.</p>
            <Button variant="outline" className="mt-5" asChild>
              <Link href="/listings">Browse all listings</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
            {pagination.totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                {Array.from({ length: pagination.totalPages }).map((_, i) => (
                  <Button key={i} size="sm" variant={page === i + 1 ? "default" : "outline"} onClick={() => setPage(i + 1)} className="min-w-9">
                    {i + 1}
                  </Button>
                ))}
                <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
