"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn, formatCurrency, getImageUrl } from "@/lib/utils";

const SUGGESTIONS = [
  "Find furniture under $500 in Austin",
  "Show me electronics under $300",
  "Any bikes or vehicles in Denver?",
  "Books under $100",
];

export function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm the DealJunction Assistant. Tell me what you're looking for, your budget, and your city — I'll only recommend approved listings currently on DealJunction.",
      listings: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open, messages, loading]);

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setLoading(true);
    try {
      const data = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: { message },
        auth: false,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          listings: data.listings || [],
          filters: data.filters,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err.message || "Sorry, the assistant is unavailable right now. Please try again or browse listings.",
          listings: [],
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[min(600px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:right-6">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#102B7B] to-[#1d4ed8] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight">DealJunction Assistant</p>
                <p className="text-[11px] text-blue-100">Grounded in real approved listings</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 transition hover:bg-white/15 cursor-pointer"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-muted/40 p-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm",
                    msg.role === "user"
                      ? "rounded-br-sm bg-[#102B7B] text-white"
                      : msg.error
                        ? "rounded-bl-sm bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                        : "rounded-bl-sm border border-border bg-card text-card-foreground"
                  )}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  {msg.listings?.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {msg.listings.map((listing) => (
                        <Link
                          key={listing.id}
                          href={`/listings/${listing.id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 rounded-xl border border-border bg-background p-2 transition hover:border-primary"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={getImageUrl(listing.images)}
                              alt={listing.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-foreground">{listing.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatCurrency(listing.price)} · {listing.location}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2.5 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Searching approved listings...
                </div>
              </div>
            )}
            {messages.length === 1 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-primary/20 bg-background px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-accent cursor-pointer dark:text-blue-300"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-border bg-background p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={600}
              placeholder="Ask about listings, budgets, locations..."
              className="h-10 flex-1 rounded-full border border-input bg-muted/50 px-4 text-sm outline-none focus:border-primary"
            />
            <Button type="submit" size="icon" disabled={loading || !input.trim()} className="rounded-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open DealJunction Assistant"
        className="fixed bottom-5 right-4 z-50 flex h-14 items-center gap-2 rounded-full bg-gradient-to-r from-[#102B7B] to-[#1d4ed8] px-4 text-white shadow-xl shadow-[#102B7B]/30 transition hover:scale-105 sm:right-6 cursor-pointer"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="text-sm font-semibold hidden sm:inline">Ask AI</span>
      </button>
    </>
  );
}
