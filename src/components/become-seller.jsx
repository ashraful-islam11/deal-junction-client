"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  ImagePlus,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
  Store,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "./auth-provider";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/imgbb";
import { cn, formatDateTime } from "@/lib/utils";

const BENEFITS = [
  {
    icon: Store,
    title: "Reach local buyers",
    text: "Approved listings appear in search, category pages, featured spots and the AI assistant's recommendations.",
  },
  {
    icon: ShieldCheck,
    title: "Verified trust",
    text: "An admin reviews every seller application and listing, so buyers shop with confidence.",
  },
  {
    icon: BarChart3,
    title: "Real analytics",
    text: "Track views, revenue, monthly sales, pending shipments and reviews from your seller dashboard.",
  },
  {
    icon: BadgeCheck,
    title: "Secure payouts flow",
    text: "Buyers pay through Stripe Checkout. Orders move through a clear confirmed → shipped → delivered lifecycle.",
  },
];

const STEPS = [
  { title: "Apply", text: "Tell us about your shop and share an ID or document reference." },
  { title: "Admin review", text: "An administrator reviews your application, usually quickly." },
  { title: "Start listing", text: "Once approved, create listings with photos. Each one goes live after approval." },
];

function StatusCard({ tone = "amber", icon: Icon, title, children, action }) {
  const tones = {
    amber: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
    rose: "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200",
  };
  return (
    <Card className={cn("border-2 p-6 sm:p-8", tones[tone])}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/70 shadow-sm dark:bg-slate-900/50">
          <Icon className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
          <div className="mt-2 text-sm leading-relaxed opacity-90">{children}</div>
          {action ? <div className="mt-5 flex flex-wrap gap-2">{action}</div> : null}
        </div>
      </div>
    </Card>
  );
}

export function SellerApplicationForm({ initial = null, onSubmitted, submitLabel = "Submit Application" }) {
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    businessName: initial?.businessName || "",
    businessDescription: initial?.businessDescription || "",
    nidOrDocument: initial?.nidOrDocument && !/^https?:\/\//i.test(initial.nidOrDocument) ? initial.nidOrDocument : "",
  });
  const [documentUrl, setDocumentUrl] = useState(
    initial?.nidOrDocument && /^https?:\/\//i.test(initial.nidOrDocument) ? initial.nidOrDocument : ""
  );
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleDocument = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file for your document.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Document image must be under 5MB.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadToImgBB(file);
      setDocumentUrl(url);
      toast.success("Document uploaded securely.");
    } catch (err) {
      toast.error(err.message || "Upload failed. You can paste a document link instead.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.businessName.trim() || form.businessName.trim().length < 2) {
      errs.businessName = "Business name must be at least 2 characters.";
    }
    if (!form.businessDescription.trim() || form.businessDescription.trim().length < 10) {
      errs.businessDescription = "Please describe your business in at least 10 characters.";
    }
    if (documentUrl && !/^https?:\/\/.+/i.test(documentUrl)) {
      errs.nidOrDocument = "Document link must start with http:// or https://.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const nidOrDocument = documentUrl.trim() || form.nidOrDocument.trim();
      const res = await apiFetch("/api/seller-applications", {
        method: "POST",
        body: {
          businessName: form.businessName.trim(),
          businessDescription: form.businessDescription.trim(),
          nidOrDocument,
        },
      });
      toast.success(res.message || "Seller application submitted for review.");
      setForm({ businessName: "", businessDescription: "", nidOrDocument: "" });
      setDocumentUrl("");
      if (onSubmitted) onSubmitted(res.data);
    } catch (err) {
      toast.error(err.message || "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
          <Building2 className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-bold">Seller application</h2>
          <p className="text-sm text-muted-foreground">
            Tell us about your shop. An administrator will review your application and unlock listing tools once approved.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="businessName">Business / shop name *</Label>
          <Input
            id="businessName"
            value={form.businessName}
            onChange={(e) => setField("businessName", e.target.value)}
            placeholder="e.g. Fresh Finds Studio"
            maxLength={80}
          />
          {errors.businessName ? <p className="text-xs text-rose-600">{errors.businessName}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="businessDescription">What will you sell? *</Label>
          <Textarea
            id="businessDescription"
            rows={4}
            value={form.businessDescription}
            onChange={(e) => setField("businessDescription", e.target.value)}
            placeholder="Describe the kinds of pre-owned items you plan to list, where you source them, and how you handle shipping or pickup..."
            maxLength={1200}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className={errors.businessDescription ? "text-rose-600" : ""}>
              {errors.businessDescription || "At least 10 characters."}
            </span>
            <span>{form.businessDescription.length}/1200</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="nidOrDocument">NID / Verification document</Label>
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              id="nidOrDocument"
              value={form.nidOrDocument}
              onChange={(e) => setField("nidOrDocument", e.target.value)}
              placeholder="National ID / document number"
              disabled={Boolean(documentUrl)}
            />
            <div className="flex gap-2">
              <Input
                value={documentUrl}
                onChange={(e) => {
                  setDocumentUrl(e.target.value);
                  setErrors((prev) => ({ ...prev, nidOrDocument: undefined }));
                }}
                placeholder="Or paste a document image link"
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleDocument(e.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="shrink-0"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? "Uploading" : "Upload"}
              </Button>
            </div>
          </div>
          {documentUrl ? (
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" /> Document attached
              <button
                type="button"
                onClick={() => setDocumentUrl("")}
                className="ml-1 text-muted-foreground underline hover:text-foreground cursor-pointer"
              >
                remove
              </button>
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Optional but speeds up review. Only administrators can see this — upload an image or paste a link.
            </p>
          )}
          {errors.nidOrDocument ? <p className="text-xs text-rose-600">{errors.nidOrDocument}</p> : null}
        </div>

        <Button type="submit" size="lg" disabled={submitting || uploading}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {submitting ? "Submitting..." : submitLabel}
        </Button>
      </form>
    </Card>
  );
}

export function BecomeSeller() {
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const isApproved = user?.role === "admin" || (user?.role === "seller" && user?.sellerStatus === "approved");
  const needsApplications = Boolean(user) && !isApproved && user.role !== "admin";

  const loadApplications = useCallback(async () => {
    try {
      const res = await apiFetch("/api/seller-applications/my");
      setApplications(res.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load your seller applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!needsApplications) {
      setApplications([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    loadApplications();
  }, [authLoading, needsApplications, loadApplications]);

  const refreshStatus = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
      if (needsApplications) await loadApplications();
      toast.success("Status refreshed.");
    } finally {
      setRefreshing(false);
    }
  };

  if (authLoading || (needsApplications && loading)) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  // Logged-out visitor: marketing page
  if (!user) {
    return (
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0a1b52] via-[#102B7B] to-[#1d4ed8] p-8 text-white sm:p-10">
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_15%_20%,white_0,transparent_35%),radial-gradient(circle_at_85%_15%,white_0,transparent_30%)]" />
          <div className="relative max-w-2xl">
            <Badge className="mb-4 bg-white/15 text-blue-50">
              <Store className="h-3.5 w-3.5" /> Sell on DealJunction
            </Badge>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Turn the things you no longer need into cash.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-blue-100 sm:text-base">
              Join a community of verified sellers. Apply once, get approved by an admin, then list
              pre-owned items with photos and track views, sales and reviews in your dashboard.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" className="bg-white text-[#102B7B] hover:bg-blue-50" asChild>
                <Link href="/login?redirect=/become-seller">
                  Sign in to apply <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white" asChild>
                <Link href="/register?type=sell">Create a seller account</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          {BENEFITS.map((b) => (
            <Card key={b.title} className="h-full p-6">
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary dark:text-blue-300">
                <b.icon className="h-5 w-5" />
              </span>
              <h3 className="text-base font-bold">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
            </Card>
          ))}
        </section>

        <section>
          <h2 className="mb-4 text-xl font-extrabold tracking-tight">How becoming a seller works</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s, idx) => (
              <Card key={s.title} className="p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{idx + 1}</span>
                <h3 className="mt-3 font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (isApproved) {
    return (
      <div className="space-y-5">
        <StatusCard
          tone="emerald"
          icon={BadgeCheck}
          title={user.role === "admin" ? "Your account already has selling access" : "You're an approved seller!"}
          action={
            <>
              <Button asChild>
                <Link href="/dashboard/seller">Go to Seller Dashboard <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard/seller/listings/create">Create a listing</Link>
              </Button>
            </>
          }
        >
          {user.role === "admin"
            ? "Administrators can manage listings, approve seller applications and publish items without an application."
            : `Your shop “${user.businessName || "your store"}” is approved. You can create listings, manage orders and track sales analytics.`}
        </StatusCard>
        <div className="grid gap-5 sm:grid-cols-2">
          {BENEFITS.slice(0, 2).map((b) => (
            <Card key={b.title} className="p-6">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary dark:text-blue-300">
                <b.icon className="h-5 w-5" />
              </span>
              <h3 className="font-bold">{b.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b.text}</p>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const latest = applications[0] || null;
  const isPending =
    (user.role === "seller" && user.sellerStatus === "pending") || latest?.status === "pending";
  const isRejected = !isPending && (user.sellerStatus === "rejected" || latest?.status === "rejected");

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {isPending ? (
        <StatusCard
          tone="amber"
          icon={Clock}
          title="Your seller application is under review"
          action={
            <>
              <Button onClick={refreshStatus} disabled={refreshing}>
                <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} /> Refresh status
              </Button>
              <Button variant="outline" asChild>
                <Link href="/listings">Browse listings while you wait</Link>
              </Button>
            </>
          }
        >
          <p>
            Thanks{latest?.businessName ? `, ${latest.businessName}` : ""}! An administrator will review your
            application soon. You&apos;ll be able to publish listings as soon as it&apos;s approved.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-white/70 p-3.5 text-xs dark:bg-slate-900/40">
              <p className="font-semibold uppercase tracking-wide opacity-70">Business name</p>
              <p className="mt-1 text-sm font-bold">{latest?.businessName || user.businessName || "—"}</p>
            </div>
            <div className="rounded-xl bg-white/70 p-3.5 text-xs dark:bg-slate-900/40">
              <p className="font-semibold uppercase tracking-wide opacity-70">Submitted</p>
              <p className="mt-1 text-sm font-bold">{formatDateTime(latest?.createdAt || user.createdAt)}</p>
            </div>
            <div className="rounded-xl bg-white/70 p-3.5 text-xs sm:col-span-2 dark:bg-slate-900/40">
              <p className="font-semibold uppercase tracking-wide opacity-70">Your description</p>
              <p className="mt-1 text-sm leading-relaxed">{latest?.businessDescription || user.businessDescription || "—"}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> Application submitted</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> Admin review in progress</span>
            <span className="flex items-center gap-1.5 opacity-50"><Store className="h-4 w-4" /> Listings unlocked on approval</span>
          </div>
        </StatusCard>
      ) : null}

      {isRejected ? (
        <StatusCard
          tone="rose"
          icon={XCircle}
          title="Your previous application wasn't approved"
        >
          <p>
            {latest?.adminNote
              ? `Reviewer note: “${latest.adminNote}”`
              : "No problem — you can update your shop details and apply again below. Make sure your business description clearly explains what you plan to sell."}
          </p>
          {latest?.reviewedAt ? (
            <p className="mt-1 text-xs opacity-80">Reviewed on {formatDateTime(latest.reviewedAt)}</p>
          ) : null}
        </StatusCard>
      ) : null}

      <SellerApplicationForm
        initial={isRejected ? latest : null}
        submitLabel={isRejected ? "Reapply for Seller Access" : "Submit Application"}
        onSubmitted={async () => {
          await refreshProfile();
          await loadApplications();
        }}
      />

      {!isPending && !isRejected ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {BENEFITS.slice(0, 2).map((b) => (
            <Card key={b.title} className="p-6">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary dark:text-blue-300">
                <b.icon className="h-5 w-5" />
              </span>
              <h3 className="font-bold">{b.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b.text}</p>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SellerPendingGate() {
  const { user, refreshProfile } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadApplications = useCallback(async () => {
    try {
      const res = await apiFetch("/api/seller-applications/my");
      setApplications(res.data || []);
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const refreshStatus = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
      await loadApplications();
      toast.success("Status refreshed.");
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  const latest = applications[0] || null;
  const rejected = user?.sellerStatus === "rejected" || latest?.status === "rejected";

  if (!rejected) {
    return (
      <div className="space-y-6">
        <StatusCard
          tone="amber"
          icon={Clock}
          title="Seller tools unlock after approval"
          action={
            <>
              <Button onClick={refreshStatus} disabled={refreshing}>
                <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} /> Refresh status
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard/user/profile">View profile</Link>
              </Button>
            </>
          }
        >
          <p>
            Hi {user?.name?.split(" ")[0] || "there"} — your application for{" "}
            <strong>{latest?.businessName || user?.businessName || "your shop"}</strong> is currently{" "}
            <strong>pending admin review</strong>. You&apos;ll be able to create listings, view sales and
            track analytics as soon as an administrator approves it.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-white/70 p-3.5 text-xs dark:bg-slate-900/40">
              <p className="font-semibold uppercase tracking-wide opacity-70">Application status</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold"><Clock className="h-4 w-4" /> Pending review</p>
            </div>
            <div className="rounded-xl bg-white/70 p-3.5 text-xs dark:bg-slate-900/40">
              <p className="font-semibold uppercase tracking-wide opacity-70">Submitted</p>
              <p className="mt-1 text-sm font-bold">{formatDateTime(latest?.createdAt || user?.createdAt)}</p>
            </div>
            <div className="rounded-xl bg-white/70 p-3.5 text-xs sm:col-span-2 dark:bg-slate-900/40">
              <p className="font-semibold uppercase tracking-wide opacity-70">Business description</p>
              <p className="mt-1 text-sm leading-relaxed">{latest?.businessDescription || user?.businessDescription || "—"}</p>
            </div>
          </div>
        </StatusCard>

        <div className="grid gap-5 sm:grid-cols-2">
          {BENEFITS.slice(0, 2).map((b) => (
            <Card key={b.title} className="p-6">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary dark:text-blue-300">
                <b.icon className="h-5 w-5" />
              </span>
              <h3 className="font-bold">While you wait: {b.title.toLowerCase()}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b.text}</p>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StatusCard tone="rose" icon={XCircle} title="Your seller application was not approved">
        <p>
          {latest?.adminNote
            ? `Reviewer note: “${latest.adminNote}”`
            : "You can update your details and reapply below. Clear, honest business descriptions are approved fastest."}
        </p>
        {latest?.reviewedAt ? <p className="mt-1 text-xs opacity-80">Reviewed on {formatDateTime(latest.reviewedAt)}</p> : null}
      </StatusCard>

      <SellerApplicationForm
        initial={latest}
        submitLabel="Reapply for Seller Access"
        onSubmitted={async () => {
          await refreshProfile();
          await loadApplications();
        }}
      />
    </div>
  );
}
