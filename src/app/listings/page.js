"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { apiFetch } from "@/lib/api";
import { CONDITION_LABELS, cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "views", label: "Most viewed" },
  { value: "featured", label: "Featured first" },
  { value: "oldest", label: "Oldest first" },
];

function ListingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const spString = searchParams.toString();

  const [filtersMeta, setFiltersMeta] = useState({ categories: [], locations: [], priceRange: { min: 0, max: 10000 } });
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [location, setLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    const params = new URLSearchParams(spString);
    setQ(params.get("q") || "");
    setCategory(params.get("category") || "");
    setCondition(params.get("condition") || "");
    setLocation(params.get("location") || "");
    setMinPrice(params.get("minPrice") || "");
    setMaxPrice(params.get("maxPrice") || "");
    setSort(params.get("sort") || "newest");
  }, [spString]);

  useEffect(() => {
    apiFetch("/api/listings/filters", { auth: false })
      .then((res) => setFiltersMeta(res || filtersMeta))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams(spString);
    if (!params.get("limit")) params.set("limit", "9");
    apiFetch(`/api/listings?${params.toString()}`, { auth: false })
      .then((res) => {
        if (!active) return;
        setData(res.data || []);
        setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load listings.");
        setData([]);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [spString]);

  const applyFilters = useCallback(
    (overrides = {}) => {
      const values = { q, category, condition, location, minPrice, maxPrice, sort, ...overrides };
      const params = new URLSearchParams();
      Object.entries(values).forEach(([key, val]) => {
        if (val !== "" && val !== undefined && val !== null) params.set(key, String(val));
      });
      router.push(`/listings${params.toString() ? `?${params.toString()}` : ""}`);
      setShowMobileFilters(false);
    },
    [q, category, condition, location, minPrice, maxPrice, sort, router]
  );

  const resetFilters = () => {
    setQ("");
    setCategory("");
    setCondition("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    router.push("/listings");
  };

  const activeChips = useMemo(() => {
    const chips = [];
    if (q) chips.push({ key: "q", label: `Search: ${q}`, clear: () => applyFilters({ q: "" }) });
    if (category) {
      const cat = filtersMeta.categories.find((c) => c.slug === category);
      chips.push({ key: "category", label: cat?.name || category, clear: () => applyFilters({ category: "" }) });
    }
    if (condition) chips.push({ key: "condition", label: CONDITION_LABELS[condition] || condition, clear: () => applyFilters({ condition: "" }) });
    if (location) chips.push({ key: "location", label: location, clear: () => applyFilters({ location: "" }) });
    if (minPrice) chips.push({ key: "minPrice", label: `Min $${minPrice}`, clear: () => applyFilters({ minPrice: "" }) });
    if (maxPrice) chips.push({ key: "maxPrice", label: `Max $${maxPrice}`, clear: () => applyFilters({ maxPrice: "" }) });
    return chips;
  }, [q, category, condition, location, minPrice, maxPrice, filtersMeta.categories, applyFilters]);

  const goToPage = (page) => {
    const params = new URLSearchParams(spString);
    params.set("page", String(page));
    router.push(`/listings?${params.toString()}`);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filtersPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-foreground">
          <SlidersHorizontal className="h-4 w-4 text-primary" /> Filters
        </h2>
        <button type="button" onClick={resetFilters} className="flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer">
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="filter-keyword">Keyword</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="filter-keyword"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            placeholder="e.g. walnut sofa"
            className="pl-9"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select
          value={category || "all"}
          onValueChange={(v) => {
            const val = v === "all" ? "" : v;
            setCategory(val);
            applyFilters({ category: val });
          }}
          options={[
            { value: "all", label: "All categories" },
            ...filtersMeta.categories.map((c) => ({ value: c.slug, label: c.name })),
          ]}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Condition</Label>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(CONDITION_LABELS).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                const next = condition === value ? "" : value;
                setCondition(next);
                applyFilters({ condition: next });
              }}
              className={cn(
                "rounded-lg border px-2.5 py-2 text-xs font-medium transition cursor-pointer",
                condition === value
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-background text-muted-foreground hover:border-primary/50"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Location</Label>
        <Select
          value={location || "all"}
          onValueChange={(v) => {
            const val = v === "all" ? "" : v;
            setLocation(val);
            applyFilters({ location: val });
          }}
          options={[
            { value: "all", label: "All locations" },
            ...filtersMeta.locations.map((loc) => ({ value: loc, label: loc })),
          ]}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Price range (USD)</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
          />
          <Input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
          />
        </div>
      </div>
      <Button className="w-full" onClick={() => applyFilters()}>
        <Filter className="h-4 w-4" /> Apply Filters
      </Button>
    </div>
  );

  return (
    <div className="bg-muted/20">
      <div className="bg-gradient-to-r from-[#0a1b52] to-[#102B7B] py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">Marketplace</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Browse Listings</h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100">
            {pagination.total > 0 ? `${pagination.total} approved pre-owned listings` : "Find your next great deal"} from verified community sellers.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <Card className="sticky top-24 p-5">{filtersPanel}</Card>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setShowMobileFilters((v) => !v)}>
                  <SlidersHorizontal className="h-4 w-4" /> Filters
                </Button>
                <p className="text-sm text-muted-foreground">
                  {loading ? "Loading..." : `Showing ${data.length} of ${pagination.total} results`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground">Sort</Label>
                <Select
                  value={sort}
                  onValueChange={(v) => {
                    setSort(v);
                    applyFilters({ sort: v });
                  }}
                  options={SORT_OPTIONS}
                  className="h-9 w-[180px]"
                />
              </div>
            </div>

            {showMobileFilters && (
              <Card className="mb-5 p-5 lg:hidden">{filtersPanel}</Card>
            )}

            {activeChips.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.clear}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-accent px-3 py-1 text-xs font-medium text-primary transition hover:bg-primary hover:text-white cursor-pointer dark:text-blue-200"
                  >
                    {chip.label} <X className="h-3 w-3" />
                  </button>
                ))}
                <button type="button" onClick={resetFilters} className="text-xs font-medium text-muted-foreground underline hover:text-foreground cursor-pointer">
                  Clear all
                </button>
              </div>
            )}

            {error && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ListingCardSkeleton key={i} />
                ))}
              </div>
            ) : data.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background px-6 py-16 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-primary">
                  <Search className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold">No listings match your filters</h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Try clearing a filter, raising your budget, or searching with a broader keyword.
                </p>
                <Button variant="outline" className="mt-5" onClick={resetFilters}>
                  <RotateCcw className="h-4 w-4" /> Reset filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {data.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <Button variant="outline" size="sm" disabled={!pagination.hasPrevPage} onClick={() => goToPage(pagination.page - 1)}>
                      Previous
                    </Button>
                    {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      return (
                        <Button
                          key={p}
                          variant={p === pagination.page ? "default" : "outline"}
                          size="sm"
                          onClick={() => goToPage(p)}
                          className="min-w-9"
                        >
                          {p}
                        </Button>
                      );
                    })}
                    <Button variant="outline" size="sm" disabled={!pagination.hasNextPage} onClick={() => goToPage(pagination.page + 1)}>
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Skeleton className="mb-6 h-10 w-64" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ListingsContent />
    </Suspense>
  );
}
