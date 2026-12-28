"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { BadgeCheck, Building2, Clock, ImagePlus, Loader2, Mail, Save, ShieldCheck, User, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "./auth-provider";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/imgbb";
import { cn } from "@/lib/utils";

const ROLE_LABELS = { admin: "Administrator", seller: "Seller", user: "Buyer" };

export function ProfileSettings() {
  const { user, refreshProfile, setUser } = useAuth();
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    profileImage: user?.profileImage || "",
    businessName: user?.businessName || "",
    businessDescription: user?.businessDescription || "",
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const isBusiness = user?.role === "seller" || user?.role === "admin";

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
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
      toast.success("Photo uploaded to ImgBB. Save changes to apply.");
    } catch (err) {
      toast.error(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = "Name must be at least 2 characters.";
    if (form.phone.trim() && !/^[+\d][\d\s\-()]{6,20}$/.test(form.phone.trim())) {
      errs.phone = "Enter a valid phone number (e.g. +1 512 555 0100).";
    }
    if (form.profileImage.trim() && !/^https?:\/\/.+/i.test(form.profileImage.trim())) {
      errs.profileImage = "Photo must be a valid http(s) URL.";
    }
    if (isBusiness && form.businessName.trim() && form.businessName.trim().length < 2) {
      errs.businessName = "Business name must be at least 2 characters.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        profileImage: form.profileImage.trim(),
      };
      if (isBusiness) {
        payload.businessName = form.businessName.trim();
        payload.businessDescription = form.businessDescription.trim();
      }
      const res = await apiFetch("/api/users/me", { method: "PATCH", body: payload });
      if (res.user) setUser(res.user);
      await refreshProfile().catch(() => {});
      toast.success(res.message || "Profile updated successfully.");
    } catch (err) {
      toast.error(err.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const roleBadge = (
    <Badge variant={user?.role === "admin" ? "purple" : user?.role === "seller" ? "blue" : "success"}>
      {user?.role === "admin" ? <ShieldCheck className="h-3 w-3" /> : <User className="h-3 w-3" />}
      {ROLE_LABELS[user?.role] || "Buyer"}
    </Badge>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <Card className="p-6 text-center">
          <div className="relative mx-auto h-28 w-28 overflow-hidden rounded-full border-4 border-background bg-muted shadow-md">
            {form.profileImage ? (
              <Image src={form.profileImage} alt={form.name || "Profile"} fill sizes="112px" className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-primary text-2xl font-extrabold text-white">
                {(form.name || "DJ").slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <h2 className="mt-4 truncate text-lg font-bold">{user?.name}</h2>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
            {roleBadge}
            {user?.role === "seller" && user?.sellerStatus === "approved" ? (
              <Badge variant="success"><BadgeCheck className="h-3 w-3" /> Approved</Badge>
            ) : null}
            {user?.role === "seller" && user?.sellerStatus === "pending" ? (
              <Badge variant="warning"><Clock className="h-3 w-3" /> Pending</Badge>
            ) : null}
            {user?.role === "seller" && user?.sellerStatus === "rejected" ? (
              <Badge variant="destructive"><XCircle className="h-3 w-3" /> Rejected</Badge>
            ) : null}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImage(e.target.files?.[0])} />
          <Button
            type="button"
            variant="outline"
            className="mt-4 w-full"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            {uploading ? "Uploading..." : "Change photo"}
          </Button>
          <p className="mt-2 text-[11px] text-muted-foreground">JPG/PNG up to 5MB. Hosted on ImgBB.</p>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold">Account security</h3>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
            <li>• Your role and seller status are managed by administrators only.</li>
            <li>• Your email address is used for sign-in and cannot be changed here.</li>
            <li>• Never share your password or payment details with buyers or sellers.</li>
          </ul>
        </Card>
      </div>

      <div className="space-y-5">
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-bold">Profile information</h2>
          <p className="text-sm text-muted-foreground">Update how you appear to buyers and sellers across DealJunction.</p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Full name *</Label>
                <Input id="profile-name" value={form.name} onChange={(e) => setField("name", e.target.value)} maxLength={80} />
                {errors.name ? <p className="text-xs text-rose-600">{errors.name}</p> : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email address</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="profile-email" value={user?.email || ""} disabled className="pl-9 opacity-70" />
                </div>
                <p className="text-xs text-muted-foreground">Contact support to change your sign-in email.</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-phone">Phone number</Label>
                <Input
                  id="profile-phone"
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  placeholder="+1 (512) 555-0100"
                />
                {errors.phone ? <p className="text-xs text-rose-600">{errors.phone}</p> : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-image">Profile photo URL</Label>
                <Input
                  id="profile-image"
                  value={form.profileImage}
                  onChange={(e) => setField("profileImage", e.target.value)}
                  placeholder="https://i.ibb.co/..."
                />
                {errors.profileImage ? <p className="text-xs text-rose-600">{errors.profileImage}</p> : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-address">Address</Label>
              <Textarea
                id="profile-address"
                rows={2}
                value={form.address}
                onChange={(e) => setField("address", e.target.value)}
                placeholder="Street, city, state, ZIP — used to pre-fill shipping details at checkout."
                maxLength={300}
              />
            </div>

            {isBusiness ? (
              <div className="space-y-4 rounded-xl border border-border bg-muted/40 p-4">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Building2 className="h-4 w-4 text-primary" /> Business details
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="business-name">Business / shop name</Label>
                  <Input
                    id="business-name"
                    value={form.businessName}
                    onChange={(e) => setField("businessName", e.target.value)}
                    placeholder="e.g. Heritage Home Goods"
                    maxLength={80}
                  />
                  {errors.businessName ? <p className="text-xs text-rose-600">{errors.businessName}</p> : null}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="business-desc">Business description</Label>
                  <Textarea
                    id="business-desc"
                    rows={4}
                    value={form.businessDescription}
                    onChange={(e) => setField("businessDescription", e.target.value)}
                    placeholder="What do you sell? Where do you source items? How do you ship?"
                    maxLength={1200}
                  />
                  <p className="text-xs text-muted-foreground">Shown on your public seller profile and storefront.</p>
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button type="submit" size="lg" disabled={saving || uploading} className={cn("min-w-40")}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={saving}
                onClick={() => {
                  setForm({
                    name: user?.name || "",
                    phone: user?.phone || "",
                    address: user?.address || "",
                    profileImage: user?.profileImage || "",
                    businessName: user?.businessName || "",
                    businessDescription: user?.businessDescription || "",
                  });
                  setErrors({});
                }}
              >
                Reset
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
