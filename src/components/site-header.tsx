import Link from "next/link";
import { Suspense } from "react";
import { CourseSwitcher } from "./course-switcher";
import { NAV } from "./nav-items";
import { NavLinks } from "./nav-links";
import { StreakChip } from "./streak-chip";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-bg/85 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="group flex items-center gap-2">
            <span className="grid place-items-center size-8 rounded-lg bg-accent text-accent-ink font-display font-semibold transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110">
              L
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">Lingora</span>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            {/* Desktop links; phones get the bottom bar instead. */}
            <div className="hidden md:flex items-center gap-1">
              <Suspense fallback={<StaticLinks />}>
                <NavLinks variant="top" />
              </Suspense>
            </div>
            <StreakChip />
            <span className="ml-1">
              <CourseSwitcher />
            </span>
            <span className="ml-1">
              <UserMenu />
            </span>
          </nav>
        </div>
      </header>
      <nav className="md:hidden fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/90 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <Suspense fallback={null}>
          <NavLinks variant="bottom" />
        </Suspense>
      </nav>
    </>
  );
}

function StaticLinks() {
  return (
    <>
      {NAV.map((item) => (
        <Link key={item.href} href={item.href} className="px-3 py-2 rounded-lg text-muted hover:text-ink hover:bg-surface-2">
          {item.label}
        </Link>
      ))}
    </>
  );
}
