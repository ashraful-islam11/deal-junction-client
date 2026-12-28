"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShoppingBag,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { useAuth } from "@/components/auth-provider";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/imgbb";
import { cn } from "@/lib/utils";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, loading } = useAuth();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    accountType: searchParams.get("type") === "sell" ? "sell" : "buy",
    businessName: "",
    profileImage: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [user, loading, router]);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleImage = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile image must be under 5MB.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadToImgBB(file);
      setField("profileImage", url);
      toast.success("Profile image uploaded.");
    } catch (err) {
      toast.error(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = "Name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email.";
    if (form.password.length < 6) errs.password = "Password must be at least 6 characters.";
    else if (!/[A-Z]/.test(form.password)) errs.password = "Include at least one uppercase letter.";
    else if (!/[a-z]/.test(form.password)) errs.password = "Include at least one lowercase letter.";
    if (form.confirmPassword !== form.password) errs.confirmPassword = "Passwords do not match.";
    if (form.accountType === "sell" && form.businessName.trim().length < 2) {
      errs.businessName = "Business name must be at least 2 characters.";
    }
    if (form.phone && !/^[+\d][\d\s\-()]{6,20}$/.test(form.phone.trim())) errs.phone = "Enter a valid phone number.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        auth: false,
        body: {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          phone: form.phone.trim(),
          profileImage: form.profileImage,
          accountType: form.accountType,
          businessName: form.accountType === "sell" ? form.businessName.trim() : undefined,
        },
      });
      await login(form.email.trim().toLowerCase(), form.password);
      toast.success(
        form.accountType === "sell"
          ? "Seller account created! Your application is pending approval."
          : "Account created. Welcome to DealJunction!"
      );
      router.replace(form.accountType === "sell" ? "/dashboard/seller" : "/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed.");
      toast.error(err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const passwordChecks = [
    { ok: form.password.length >= 6, label: "6+ characters" },
    { ok: /[A-Z]/.test(form.password), label: "One uppercase" },
    { ok: /[a-z]/.test(form.password), label: "One lowercase" },
  ];

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#0a1b52] via-[#102B7B] to-[#1d4ed8] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_35%),radial-gradient(circle_at_80%_80%,white_0,transparent_30%)]" />
        <div className="relative"><Logo light /></div>
        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">Join a marketplace that has your back.</h1>
          <p className="mt-4 text-blue-100">
            Shop pre-owned goods from verified local sellers, or apply to sell and turn the things
            you no longer need into cash.
          </p>
          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="flex items-center gap-2 text-sm font-semibold"><ShoppingBag className="h-4 w-4" /> Buy account</p>
              <p className="mt-1 text-xs text-blue-100">Browse, wishlist, order with Stripe, track delivery, leave reviews.</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="flex items-center gap-2 text-sm font-semibold"><Store className="h-4 w-4" /> Sell account</p>
              <p className="mt-1 text-xs text-blue-100">Submitted for admin approval, then list items with photos and analytics.</p>
            </div>
          </div>
        </div>
        <p className="relative text-xs text-blue-200">© {new Date().getFullYear()} DealJunction · deal-junction.com</p>
      </div>

      <div className="flex items-center justify-center bg-muted/20 px-4 py-10 sm:px-8">
        <div className="w-full max-w-lg">
          <div className="mb-5 lg:hidden"><Logo /></div>
          <Card className="p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight">Create your account</h2>
            <p className="mt-1 text-sm text-muted-foreground">Free to join. Pick the account type that fits you.</p>

            {error && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <Label className="mb-2 block">I want to</Label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "buy", title: "Buy", desc: "Shop pre-owned goods", icon: ShoppingBag },
                    { value: "sell", title: "Sell", desc: "Apply as a seller", icon: Store },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setField("accountType", opt.value)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border-2 p-3 text-left transition cursor-pointer",
                        form.accountType === opt.value
                          ? "border-primary bg-accent"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <opt.icon className={cn("h-5 w-5 shrink-0", form.accountType === opt.value ? "text-primary" : "text-muted-foreground")} />
                      <div>
                        <p className="text-sm font-bold">{opt.title}</p>
                        <p className="text-[11px] text-muted-foreground">{opt.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-border p-3">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
                  {form.profileImage ? (
                    <Image src={form.profileImage} alt="Profile preview" fill sizes="64px" className="object-cover" />
                  ) : (
                    <User className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">Profile photo <span className="font-normal text-muted-foreground">(optional)</span></p>
                  <p className="text-xs text-muted-foreground">Uploaded to ImgBB. JPG/PNG up to 5MB.</p>
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImage(e.target.files?.[0])} />
                <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                  {uploading ? "Uploading" : "Upload"}
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full name *</Label>
                  <Input id="name" value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="Jamie Buyer" />
                  {fieldErrors.name && <p className="text-xs text-rose-600">{fieldErrors.name}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email *</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="email" type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} placeholder="you@example.com" className="pl-9" />
                  </div>
                  {fieldErrors.email && <p className="text-xs text-rose-600">{fieldErrors.email}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="phone" value={form.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="+1 555 000 0000" className="pl-9" />
                  </div>
                  {fieldErrors.phone && <p className="text-xs text-rose-600">{fieldErrors.phone}</p>}
                </div>
                {form.accountType === "sell" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="businessName">Business / shop name *</Label>
                    <Input id="businessName" value={form.businessName} onChange={(e) => setField("businessName", e.target.value)} placeholder="Fresh Finds Studio" />
                    {fieldErrors.businessName && <p className="text-xs text-rose-600">{fieldErrors.businessName}</p>}
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password *</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(e) => setField("password", e.target.value)}
                      placeholder="••••••••"
                      className="pl-9 pr-10"
                    />
                    <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer" aria-label="Toggle password visibility">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {passwordChecks.map((c) => (
                      <span key={c.label} className={cn("flex items-center gap-1 text-[11px]", c.ok ? "text-emerald-600" : "text-muted-foreground")}>
                        <Check className="h-3 w-3" /> {c.label}
                      </span>
                    ))}
                  </div>
                  {fieldErrors.password && <p className="text-xs text-rose-600">{fieldErrors.password}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirm password *</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={(e) => setField("confirmPassword", e.target.value)}
                    placeholder="••••••••"
                  />
                  {fieldErrors.confirmPassword && <p className="text-xs text-rose-600">{fieldErrors.confirmPassword}</p>}
                </div>
              </div>

              {form.accountType === "sell" && (
                <p className="rounded-lg bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                  Seller accounts start in <strong>pending</strong> status. Your application is reviewed by an admin before you can publish listings.
                </p>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={submitting || uploading}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {submitting ? "Creating account..." : "Create Account"} {!submitting && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <RegisterContent />
    </Suspense>
  );
}
