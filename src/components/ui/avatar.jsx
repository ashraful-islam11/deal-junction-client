"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn, getInitials } from "@/lib/utils";

export function Avatar({ className, src, name, alt }) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-primary/10",
        className
      )}
    >
      {src ? (
        <AvatarPrimitive.Image src={src} alt={alt || name || "User"} className="h-full w-full object-cover" />
      ) : null}
      <AvatarPrimitive.Fallback
        className="flex h-full w-full items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold"
        delayMs={src ? 400 : 0}
      >
        {getInitials(name || "DJ")}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
