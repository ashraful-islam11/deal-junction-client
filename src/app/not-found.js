import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-primary">
          <Compass className="h-8 w-8" />
        </div>
        <p className="text-sm font-bold uppercase tracking-widest text-primary">404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">This aisle is empty</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The page or listing you&apos;re looking for doesn&apos;t exist, may have been sold, or was moved.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/"><Home className="h-4 w-4" /> Back Home</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/listings"><Search className="h-4 w-4" /> Browse Listings</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
