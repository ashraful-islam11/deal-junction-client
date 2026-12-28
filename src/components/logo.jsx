import Link from "next/link";
import { Handshake } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/", light = false }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#102B7B] text-white shadow-md transition-transform group-hover:scale-105">
        <Handshake className="h-5 w-5" />
      </span>
      <span className={cn("text-xl font-extrabold tracking-tight", light ? "text-white" : "text-[#102B7B] dark:text-blue-400")}>
        Deal<span className={light ? "text-blue-200" : "text-blue-500"}>Junction</span>
      </span>
    </Link>
  );
}
