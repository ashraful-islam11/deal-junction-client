"use client";

import { useState } from "react";
import { Clock, Mail, MapPin, MessageSquare, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || form.message.trim().length < 10) {
      toast.error("Please enter your name, a valid email, and a message of at least 10 characters.");
      return;
    }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success("Thanks! Our support team will get back to you within 1 business day.");
      setForm({ name: "", email: "", subject: "", message: "" });
    }, 600);
  };

  return (
    <div className="bg-muted/20 pb-16">
      <div className="bg-gradient-to-r from-[#0a1b52] to-[#102B7B] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge className="mb-3 bg-white/15 text-blue-50"><MessageSquare className="h-3.5 w-3.5" /> We&apos;re here to help</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Contact Us</h1>
          <p className="mt-2 max-w-2xl text-sm text-blue-100">
            Questions about an order, selling, or your account? Reach out and a real human will reply.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <Card>
          <CardContent className="p-6 sm:p-8">
            <h2 className="text-xl font-bold">Send us a message</h2>
            <p className="mt-1 text-sm text-muted-foreground">Fill in the form and we&apos;ll get back to you shortly.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Your name *</Label>
                  <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email address *</Label>
                  <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@example.com" required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Order support, seller application..." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="message">Message *</Label>
                <Textarea id="message" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us how we can help..." required />
              </div>
              <Button type="submit" disabled={sending} size="lg">
                {sending ? "Sending..." : "Send Message"} <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {[
            { icon: Mail, title: "Email support", value: "support@deal-junction.com", sub: "We reply within 24 hours" },
            { icon: Phone, title: "Phone", value: "+1 (512) 555-0199", sub: "Mon–Fri, 9am–6pm CST" },
            { icon: MapPin, title: "Community HQ", value: "Austin, Texas, USA", sub: "Serving local communities everywhere" },
            { icon: Clock, title: "Response time", value: "Under 1 business day", sub: "Urgent order issues prioritized" },
          ].map((c) => (
            <Card key={c.title}>
              <CardContent className="flex items-start gap-3 p-5 pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary dark:text-blue-300">
                  <c.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{c.title}</p>
                  <p className="mt-0.5 font-semibold">{c.value}</p>
                  <p className="text-xs text-muted-foreground">{c.sub}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
