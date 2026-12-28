"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, Info, Link2, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/imgbb";
import { CONDITION_LABELS, cn } from "@/lib/utils";

const MAX_IMAGES = 8;
const MAX_FILE_MB = 8;
const URL_PATTERN = /^https?:\/\/.+/i;

const CONDITION_OPTIONS = Object.entries(CONDITION_LABELS).map(([value, label]) => ({ value, label }));
const CONDITION_HINTS = {
  new: "Brand new, unused, in original packaging.",
  "like-new": "Used once or twice, no visible wear.",
  used: "Normal signs of use, fully functional.",
  refurbished: "Professionally restored or repaired.",
};

export function ListingForm({ mode = "create", listing = null }) {
  const router = useRouter();
  const fileRef = useRef(null);
  const urlRef = useRef(null);
  const isEdit = mode === "edit";

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: listing?.title || "",
    description: listing?.description || "",
    price: listing?.price !== undefined && listing?.price !== null ? String(listing.price) : "",
    categoryId: listing?.categoryId || listing?.category?.id || "",
    condition: listing?.condition || "used",
    location: listing?.location || "",
  });
  const [images, setImages] = useState(Array.isArray(listing?.images) ? listing.images : []);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    apiFetch("/api/categories", { auth: false })
      .then((res) => setCategories(res.data || []))
      .catch(() => toast.error("Could not load categories."));
  }, []);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const addImages = (urls) => {
    setImages((prev) => {
      const next = [...prev];
      for (const url of urls) {
        if (url && !next.includes(url) && next.length < MAX_IMAGES) next.push(url);
      }
      return next;
    });
    setImageError("");
  };

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      toast.error(`You can upload up to ${MAX_IMAGES} images.`);
      return;
    }
    const chosen = files.slice(0, remaining);
    if (files.length > remaining) {
      toast.info(`Only ${remaining} more image${remaining > 1 ? "s" : ""} can be added.`);
    }
    for (const file of chosen) {
      if (!file.type.startsWith("image/")) {
        toast.error(`"${file.name}" is not an image file.`);
        return;
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        toast.error(`"${file.name}" is larger than ${MAX_FILE_MB}MB.`);
        return;
      }
    }
    setUploading(true);
    setImageError("");
    try {
      const results = await Promise.allSettled(chosen.map((file) => uploadToImgBB(file)));
      const uploaded = [];
      let failed = 0;
      results.forEach((r) => {
        if (r.status === "fulfilled" && r.value) uploaded.push(r.value);
        else failed += 1;
      });
      if (uploaded.length) addImages(uploaded);
      if (failed > 0) {
        const reason = results.find((r) => r.status === "rejected")?.reason?.message;
        toast.error(reason || `${failed} image(s) failed to upload. Please try again.`);
      } else if (uploaded.length) {
        toast.success(`${uploaded.length} image${uploaded.length > 1 ? "s" : ""} uploaded to ImgBB.`);
      }
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!URL_PATTERN.test(url)) {
      setImageError("Enter a valid image URL starting with http:// or https://.");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      setImageError(`You can add up to ${MAX_IMAGES} images.`);
      return;
    }
    if (images.includes(url)) {
      setImageError("That image has already been added.");
      return;
    }
    addImages([url]);
    setImageUrl("");
  };

  const removeImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim() || form.title.trim().length < 3) errs.title = "Title must be at least 3 characters.";
    if (!form.description.trim() || form.description.trim().length < 10) errs.description = "Description must be at least 10 characters.";
    const price = Number(form.price);
    if (!form.price || !Number.isFinite(price) || price <= 0) errs.price = "Enter a price greater than 0.";
    else if (price > 10000000) errs.price = "Price is too large.";
    if (!form.categoryId) errs.categoryId = "Please select a category.";
    if (!CONDITION_LABELS[form.condition]) errs.condition = "Please select a condition.";
    if (!form.location.trim() || form.location.trim().length < 2) errs.location = "Location is required (e.g. Austin, TX).";
    setErrors(errs);
    if (images.length === 0) setImageError("Add at least one image of the item.");
    else setImageError("");
    return Object.keys(errs).length === 0 && images.length > 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Math.round(Number(form.price) * 100) / 100,
        categoryId: form.categoryId,
        condition: form.condition,
        location: form.location.trim(),
        images,
      };
      const res = await apiFetch(isEdit ? `/api/listings/${listing.id}` : "/api/listings", {
        method: isEdit ? "PATCH" : "POST",
        body: payload,
      });
      toast.success(res.message || (isEdit ? "Listing updated." : "Listing submitted for approval."));
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Could not save the listing.");
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }));

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_340px]" noValidate>
      <div className="space-y-5">
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="text-base font-bold">Item details</h2>
          <div className="space-y-1.5">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              placeholder="e.g. Mid-Century Walnut Sofa in great condition"
              maxLength={120}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className={errors.title ? "text-rose-600" : ""}>{errors.title || "Be specific: brand, model, size, color."}</span>
              <span>{form.title.length}/120</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              rows={6}
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="Describe the condition, age, what's included, and any flaws honestly..."
              maxLength={2000}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className={errors.description ? "text-rose-600" : ""}>{errors.description || "At least 10 characters."}</span>
              <span>{form.description.length}/2000</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select
                value={form.categoryId}
                onValueChange={(v) => setField("categoryId", v)}
                placeholder="Select a category"
                options={categoryOptions}
              />
              {errors.categoryId ? <p className="text-xs text-rose-600">{errors.categoryId}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label>Condition *</Label>
              <Select
                value={form.condition}
                onValueChange={(v) => setField("condition", v)}
                options={CONDITION_OPTIONS}
              />
              <p className="text-xs text-muted-foreground">{CONDITION_HINTS[form.condition]}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (USD) *</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">$</span>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setField("price", e.target.value)}
                  placeholder="0.00"
                  className="pl-7"
                />
              </div>
              {errors.price ? <p className="text-xs text-rose-600">{errors.price}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                value={form.location}
                onChange={(e) => setField("location", e.target.value)}
                placeholder="City, State (e.g. Austin, TX)"
                maxLength={80}
              />
              {errors.location ? <p className="text-xs text-rose-600">{errors.location}</p> : null}
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold">Photos *</h2>
              <p className="text-xs text-muted-foreground">
                Up to {MAX_IMAGES} images. The first image is used as the cover photo.
              </p>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
              {images.length}/{MAX_IMAGES}
            </span>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || images.length >= MAX_IMAGES}
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              {uploading ? "Uploading to ImgBB..." : "Upload photos"}
            </Button>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={urlRef}
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setImageError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addImageUrl();
                    }
                  }}
                  placeholder="...or paste an image URL"
                  className="pl-9"
                />
              </div>
              <Button type="button" variant="secondary" onClick={addImageUrl} disabled={!imageUrl.trim() || images.length >= MAX_IMAGES}>
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </div>
          {imageError ? <p className="text-xs font-medium text-rose-600">{imageError}</p> : null}

          {images.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
              <ImagePlus className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">No photos yet</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Upload photos from your device or paste an image URL.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {images.map((img, idx) => (
                <div key={`${img}-${idx}`} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
                  <Image src={img} alt={`Listing photo ${idx + 1}`} fill sizes="200px" className="object-cover" />
                  {idx === 0 ? (
                    <span className="absolute left-2 top-2 rounded-full bg-[#102B7B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      Cover
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    aria-label={`Remove photo ${idx + 1}`}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-rose-600 shadow transition hover:bg-rose-600 hover:text-white cursor-pointer dark:bg-slate-900/90"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
        <Card className="space-y-4 p-5">
          <h2 className="text-base font-bold">{isEdit ? "Save changes" : "Submit for review"}</h2>
          <div className={cn("flex gap-2.5 rounded-xl p-3 text-xs leading-relaxed", isEdit ? "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300" : "bg-accent/70 text-primary dark:text-blue-200")}>
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            {isEdit
              ? "Edited listings are resubmitted for admin approval and temporarily hidden from public browsing until re-approved. Featured status is reset."
              : "New listings start in Pending status. Once an admin approves it, buyers can find it in search and category pages."}
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={submitting || uploading}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : isEdit ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {submitting ? "Saving..." : isEdit ? "Save Changes" : "Submit Listing"}
          </Button>
          <Button type="button" variant="outline" className="w-full" asChild>
            <Link href="/dashboard/seller/listings">
              <ArrowLeft className="h-4 w-4" /> Back to My Listings
            </Link>
          </Button>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold">Tips for a quick sale</h3>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
            <li>• Use natural light and photograph any scratches or flaws.</li>
            <li>• Mention brand, model, dimensions and what is included.</li>
            <li>• Price fairly — compare similar approved listings first.</li>
            <li>• Never share personal contact or payment details in listings.</li>
          </ul>
        </Card>
      </div>
    </form>
  );
}
