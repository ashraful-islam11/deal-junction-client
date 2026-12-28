"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { FolderTree, ImageOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, ErrorBox, PageHeader } from "@/components/dashboard-ui";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";

const EMPTY_FORM = { name: "", slug: "", description: "", image: "", isActive: true };

function suggestSlug(name) {
  return String(name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/categories?all=true");
      setCategories(res.data || []);
    } catch (err) {
      setError(err.message || "Could not load categories.");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setFormErrors((e) => ({ ...e, [key]: undefined }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setDialogOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      image: category.image || "",
      isActive: category.isActive !== false,
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  const validateForm = () => {
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Name must be at least 2 characters.";
    if (form.image.trim() && !/^https?:\/\/.+/i.test(form.image.trim())) {
      errs.image = "Image must be a valid http(s) URL.";
    }
    if (form.slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(form.slug.trim())) {
      errs.slug = "Slug can only contain letters, numbers and hyphens.";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitForm = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        isActive: form.isActive,
      };
      if (form.slug.trim()) payload.slug = form.slug.trim();
      const res = await apiFetch(
        editing ? `/api/categories/${editing.id}` : "/api/categories",
        { method: editing ? "PATCH" : "POST", body: payload }
      );
      toast.success(res.message || (editing ? "Category updated." : "Category created."));
      setDialogOpen(false);
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err.message || "Could not save the category.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (category, checked) => {
    setTogglingId(category.id);
    try {
      await apiFetch(`/api/categories/${category.id}`, {
        method: "PATCH",
        body: { isActive: checked },
      });
      setCategories((prev) =>
        prev.map((c) => (c.id === category.id ? { ...c, isActive: checked } : c))
      );
      toast.success(
        checked ? `"${category.name}" is now visible to buyers.` : `"${category.name}" is now hidden.`
      );
    } catch (err) {
      toast.error(err.message || "Could not update the category.");
    } finally {
      setTogglingId("");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/categories/${deleteTarget.id}`, { method: "DELETE" });
      toast.success(res.message || "Category deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      // 409: category still has listings attached
      toast.error(err.message || "Could not delete the category.", {
        duration: err.status === 409 ? 7000 : 4000,
      });
      if (err.status === 409) setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const slugPreview = form.slug.trim() ? suggestSlug(form.slug) : suggestSlug(form.name);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FolderTree}
        title="Categories"
        description="Organize the marketplace. Inactive categories are hidden from buyers, and categories with listings can't be deleted."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add Category
          </Button>
        }
      />

      {error ? <ErrorBox message={error} onRetry={load} /> : null}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 w-full animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No categories yet"
          description="Create your first category so sellers can list items in it."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Category
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Listings</th>
                  <th className="px-4 py-3 font-semibold">Visible</th>
                  <th className="px-4 py-3 font-semibold">Created</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {categories.map((category) => {
                  const active = category.isActive !== false;
                  const count = category.listingCount || 0;
                  return (
                    <tr key={category.id} className="transition hover:bg-muted/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                            {category.image ? (
                              <Image
                                src={category.image}
                                alt={category.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center text-muted-foreground">
                                <ImageOff className="h-4 w-4" />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">{category.name}</p>
                            <p className="truncate font-mono text-xs text-muted-foreground">/{category.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="max-w-[280px] truncate text-muted-foreground" title={category.description}>
                          {category.description || <span className="italic opacity-70">No description</span>}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={count > 0 ? "secondary" : "outline"}>
                          {count} listing{count === 1 ? "" : "s"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={active}
                            onCheckedChange={(checked) => toggleActive(category, checked)}
                            disabled={togglingId === category.id}
                            aria-label={`Toggle visibility for ${category.name}`}
                          />
                          <span className="text-xs text-muted-foreground">{active ? "Active" : "Hidden"}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                        {formatDate(category.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(category)}
                            disabled={togglingId === category.id}
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="iconSm"
                            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50"
                            title={
                              count > 0
                                ? `Cannot delete: ${count} listing(s) still use this category`
                                : "Delete category"
                            }
                            aria-label={`Delete ${category.name}`}
                            onClick={() => setDeleteTarget(category)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create / Edit dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!saving) setDialogOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Category" : "Add Category"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update how this category appears to buyers and sellers."
                : "Create a new category for sellers to list their items in."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitForm} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Name *</Label>
              <Input
                id="cat-name"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder="e.g. Vintage & Collectibles"
                maxLength={60}
              />
              {formErrors.name ? <p className="text-xs text-rose-600">{formErrors.name}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-slug">Slug</Label>
              <Input
                id="cat-slug"
                value={form.slug}
                onChange={(e) => setField("slug", e.target.value)}
                placeholder={suggestSlug(form.name) || "auto-generated-from-name"}
                maxLength={60}
              />
              {formErrors.slug ? (
                <p className="text-xs text-rose-600">{formErrors.slug}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  URL: /categories/<span className="font-mono">{slugPreview || "…"}</span>
                  {editing ? " — leave blank to regenerate from the name." : " — leave blank to auto-generate."}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="What kind of items belong in this category?"
                maxLength={400}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-image">Cover image URL</Label>
              <Input
                id="cat-image"
                value={form.image}
                onChange={(e) => setField("image", e.target.value)}
                placeholder="https://images.unsplash.com/..."
              />
              {formErrors.image ? <p className="text-xs text-rose-600">{formErrors.image}</p> : null}
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3.5">
              <div>
                <p className="text-sm font-semibold">Visible to buyers</p>
                <p className="text-xs text-muted-foreground">Hidden categories won&apos;t appear in browsing or filters.</p>
              </div>
              <Switch
                checked={form.isActive}
                onCheckedChange={(checked) => setField("isActive", checked)}
                aria-label="Category visible to buyers"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save Changes" : "Create Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        title="Delete this category?"
        description={
          deleteTarget
            ? deleteTarget.listingCount > 0
              ? `"${deleteTarget.name}" has ${deleteTarget.listingCount} listing${deleteTarget.listingCount === 1 ? "" : "s"} attached. Categories with listings can't be deleted — the server will block this request. Hide the category instead to keep it out of buyer browsing.`
              : `"${deleteTarget.name}" will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Category"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
