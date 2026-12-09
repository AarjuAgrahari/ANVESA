"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

const PRIMARY_NAV_LINKS = [
  { label: "Discover", href: "/discover" },
  { label: "Explore", href: "/explore" },
  { label: "Research Lab", href: "/lab" },
  { label: "Library", href: "/library" },
] as const;

export function AnvesaMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1.5"
        y="1.5"
        width="25"
        height="25"
        rx="7"
        fill="#111A2E"
        stroke="#28364D"
      />
      <circle
        cx="14"
        cy="14"
        r="7.25"
        stroke="#55D6BE"
        strokeOpacity="0.85"
        strokeWidth="1.4"
      />
      <ellipse
        cx="14"
        cy="14"
        rx="10"
        ry="4.2"
        transform="rotate(-28 14 14)"
        stroke="#A78BFA"
        strokeOpacity="0.7"
        strokeWidth="1.15"
      />
      <circle cx="14" cy="14" r="2" fill="#55D6BE" />
      <circle cx="19.6" cy="9.6" r="1.2" fill="#E8C98A" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#28364D]/80 bg-[#0B1020]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-lg py-1 pr-2 transition-opacity hover:opacity-95"
          >
            <AnvesaMark />
            <div className="flex flex-col">
              <span className="font-display text-base font-semibold tracking-[0.08em] text-[#F3F5FA]">
                ANVESA
              </span>
              <span className="hidden text-[10px] font-medium tracking-wider text-[#A5B1C5] sm:block">
                Explore Beyond What You Know
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {PRIMARY_NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#17243A] text-[#55D6BE]"
                      : "text-[#A5B1C5] hover:bg-[#111A2E] hover:text-[#F3F5FA]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Minimal Sign In & Mobile Trigger */}
          <div className="flex items-center gap-2">
            <Button
              variant="subtle"
              size="sm"
              onClick={() => setSignInOpen(true)}
              className="hidden sm:inline-flex"
            >
              <UserRound className="h-3.5 w-3.5 text-[#55D6BE]" aria-hidden="true" />
              Sign In
            </Button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#28364D] bg-[#111A2E] text-[#A5B1C5] transition-colors hover:text-[#F3F5FA] md:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen ? (
          <div className="border-t border-[#28364D] bg-[#111A2E] px-4 py-4 md:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {PRIMARY_NAV_LINKS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#17243A] text-[#55D6BE]"
                        : "text-[#A5B1C5] hover:bg-[#17243A]/70 hover:text-[#F3F5FA]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-3 border-t border-[#28364D] pt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    setSignInOpen(true);
                  }}
                >
                  <UserRound className="h-3.5 w-3.5 text-[#55D6BE]" aria-hidden="true" />
                  Sign In (Optional)
                </Button>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <Modal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        title="Optional Account Access"
        subtitle="ANVESA is guest-first by design. No account is required to browse, filter, or study."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[#28364D] bg-[#17243A]/80 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[#F3F5FA]">
                Guest Exploration Mode
              </span>
              <Badge tone="turquoise">Active</Badge>
            </div>
            <p className="text-xs leading-relaxed text-[#A5B1C5]">
              Saved sample papers and recent search queries are stored locally in
              your browser without creating an account.
            </p>
          </div>

          <div className="rounded-xl border border-[#28364D] bg-[#0B1020]/60 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[#F3F5FA]">
                Synced Researcher Accounts
              </span>
              <Badge tone="lavender">Planned</Badge>
            </div>
            <p className="text-xs leading-relaxed text-[#A5B1C5]">
              Optional authentication (ORCID / open-source OAuth) will be added in
              a later phase for cross-device library sync and collaborative
              projects.
            </p>
          </div>

          <div className="flex justify-end pt-1">
            <Button variant="primary" size="sm" onClick={() => setSignInOpen(false)}>
              Continue as Guest
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
