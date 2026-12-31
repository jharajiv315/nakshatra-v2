"use client";

import { useEffect, useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Why Now", href: "#why-now" },
  { label: "Trust Gaps", href: "#trust-gaps" },
  { label: "Kundli Demo", href: "#kundli-demo" },
  { label: "Rules & Grahas", href: "#rules-grahas" },
  { label: "Architecture", href: "#architecture" },
  { label: "Roadmap", href: "#roadmap" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8c987]/15 bg-[#060a26]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 text-[#f7f4ef] focus-visible:rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e8c987]/40 bg-[#0e1438] text-[#e8c987] transition-colors group-hover:border-[#e8c987]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold tracking-tight text-[#f7f4ef]">
              Nakshatra
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#c9a35c]">
              Research Demo
            </span>
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link-grow text-sm font-medium text-[#e6e1d6] transition-colors hover:text-[#e8c987]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#kundli-demo"
            className="btn-pill btn-pill-gold hidden sm:inline-flex"
          >
            Try Demo Chart
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e8c987]/30 bg-[#0e1438] text-[#f7f4ef] transition-colors hover:border-[#e8c987] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-label="Mobile navigation"
          className="border-t border-[#e8c987]/15 bg-[#070a24] px-5 py-6 lg:hidden"
        >
          <nav className="flex flex-col gap-3" aria-label="Mobile sections">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg border border-transparent px-3 py-2.5 text-base font-medium text-[#f7f4ef] transition-colors hover:border-[#e8c987]/25 hover:bg-[#0e1438] hover:text-[#e8c987]"
              >
                <span>{item.label}</span>
                <span aria-hidden="true" className="text-xs text-[#c9a35c]">
                  ↗
                </span>
              </a>
            ))}
          </nav>

          <div className="mt-5 border-t border-[#e8c987]/15 pt-5">
            <a
              href="#kundli-demo"
              onClick={() => setMobileOpen(false)}
              className="btn-pill btn-pill-gold w-full"
            >
              Try Demo Chart
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
