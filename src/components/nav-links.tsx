"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./nav-items";

export function NavLinks({ variant }: { variant: "top" | "bottom" }) {
  const path = usePathname();
  const isActive = (match: string[]) => match.some((m) => path === m || path.startsWith(`${m}/`));

  if (variant === "top") {
    return (
      <>
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3 py-2 rounded-lg transition-colors ${
              isActive(item.match) ? "text-ink bg-surface-2" : "text-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </>
    );
  }

  return (
    <div className="grid grid-cols-5">
      {NAV.map((item) => {
        const active = isActive(item.match);
        const Glyph = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
              active ? "text-accent" : "text-muted"
            }`}
          >
            <span
              className={`grid place-items-center h-7 w-12 rounded-full transition-all duration-300 ${
                active ? "bg-accent-soft scale-105" : ""
              }`}
            >
              <Glyph className="size-5" />
            </span>
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
