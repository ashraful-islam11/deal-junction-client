"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Home, LogOut, Menu, ShieldCheck, Store, User, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { useAuth } from "./auth-provider";
import { cn } from "@/lib/utils";

export function DashboardShell({ links = [], children, roleLabel = "Dashboard" }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href) => {
    if (href.endsWith("/dashboard")) return pathname === href;
    if (href === "/dashboard/user" || href === "/dashboard/seller" || href === "/dashboard/admin") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };
  const activeLink = [...links].sort((a, b) => b.href.length - a.href.length).find((l) => isActive(l.href));
  const RoleIcon = user?.role === "admin" ? ShieldCheck : user?.role === "seller" ? Store : User;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Sidebar desktop */}
        <aside className="sticky top-24 hidden h-fit w-64 shrink-0 flex-col rounded-2xl border border-border bg-card p-4 shadow-sm lg:flex">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-accent/70 p-3">
            <Avatar src={user?.profileImage} name={user?.name} className="h-11 w-11" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <RoleIcon className="h-3 w-3" /> {roleLabel}
              </p>
            </div>
          </div>
          <nav className="flex flex-col gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(link.href)
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {Icon ? <Icon className="h-4 w-4" /> : null}
                    {link.label}
                  </span>
                  {link.badge ? <Badge variant="warning">{link.badge}</Badge> : null}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-border pt-4">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Link>
            <button
              type="button"
              onClick={logout}
              className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer dark:hover:bg-rose-950/40"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </aside>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <aside className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-card p-4 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <Logo />
                <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="mb-4 flex items-center gap-3 rounded-xl bg-accent/70 p-3">
                <Avatar src={user?.profileImage} name={user?.name} className="h-10 w-10" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{roleLabel}</p>
                </div>
              </div>
              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
                {links.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive(link.href)
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {Icon ? <Icon className="h-4 w-4" /> : null}
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="border-t border-border pt-3">
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main */}
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setOpen(true)} aria-label="Open dashboard menu">
                <Menu className="h-4 w-4" />
              </Button>
              <span className="text-sm font-semibold">{activeLink?.label || roleLabel}</span>
            </div>
            <Link href="/" className="flex items-center gap-1 text-xs font-medium text-primary">
              <Home className="h-3.5 w-3.5" /> Home
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
