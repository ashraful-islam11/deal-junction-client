"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "./logo";

function XLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const [email, setEmail] = useState("");

  const onSubscribe = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("You're on the list! Watch your inbox for community deals.");
    setEmail("");
  };

  return (
    <footer className="mt-auto bg-[#0a1b52] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo light />
            <p className="max-w-xs text-sm leading-relaxed text-slate-300">
              DealJunction is a trusted community marketplace to buy and sell pre-owned goods locally —
              verified sellers, secure payments, real reviews.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DealJunction on X"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-[#102B7B]"
              >
                <XLogo className="h-4 w-4" />
              </a>
              <a
                href="mailto:support@deal-junction.com"
                aria-label="Email DealJunction"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-[#102B7B]"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Marketplace</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/listings" className="transition hover:text-white">Browse Listings</Link></li>
              <li><Link href="/categories" className="transition hover:text-white">Categories</Link></li>
              <li><Link href="/become-seller" className="transition hover:text-white">Become a Seller</Link></li>
              <li><Link href="/dashboard/user/wishlist" className="transition hover:text-white">Wishlist</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Company</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/about" className="transition hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="transition hover:text-white">Contact</Link></li>
              <li><Link href="/terms" className="transition hover:text-white">Terms &amp; Conditions</Link></li>
              <li><Link href="/login" className="transition hover:text-white">Login</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Stay in the loop</h3>
            <p className="mb-3 text-sm text-slate-300">
              Weekly picks, local deals and seller tips. No spam.
            </p>
            <form onSubmit={onSubscribe} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Newsletter email"
                className="h-10 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-white/50"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#102B7B] transition hover:bg-blue-100 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <div className="mt-5 space-y-2 text-sm text-slate-300">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-blue-300" /> support@deal-junction.com</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-blue-300" /> +1 (512) 555-0199</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-blue-300" /> Austin, TX · Community-first</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} DealJunction. All rights reserved.</p>
          <p>Built for local communities · Secure payments by Stripe</p>
        </div>
      </div>
    </footer>
  );
}
