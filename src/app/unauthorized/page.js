import Link from "next/link";
import { ArrowLeft, Home, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <p className="text-sm font-bold uppercase tracking-widest text-rose-600">403 · Unauthorized</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">You don&apos;t have access</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          This area is restricted. It may require a different account role or an approved seller
          application. If you believe this is a mistake, contact support.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/dashboard"><ArrowLeft className="h-4 w-4" /> My Dashboard</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/"><Home className="h-4 w-4" /> Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
