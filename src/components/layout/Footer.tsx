import Link from "next/link";
import { AnvesaMark } from "@/components/layout/Navbar";

const FOOTER_COLUMNS = [
  {
    heading: "Platform",
    links: [
      { label: "Discover", href: "/discover" },
      { label: "Explore", href: "/explore" },
      { label: "Research Lab", href: "/lab" },
      { label: "Library", href: "/library" },
    ],
  },
  {
    heading: "Workspace",
    links: [
      { label: "Projects", href: "/projects" },
      { label: "About ANVESA", href: "/about" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#28364D] bg-[#111A2E]/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <AnvesaMark />
              <span className="font-display text-base font-semibold tracking-[0.08em] text-[#F3F5FA]">
                ANVESA
              </span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#A5B1C5]">
              Explore Beyond What You Know. An open scientific research and
              learning workspace built for literature discovery, conceptual
              clarity, and interactive inquiry.
            </p>
            <p className="text-xs text-[#7B89A3]">
              Initial Frontend Foundation · Open-source stack · Sample research
              records clearly labeled.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:justify-items-end">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading} className="space-y-3">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#F3F5FA]">
                  {col.heading}
                </h3>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-[#A5B1C5] transition-colors hover:text-[#55D6BE]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#28364D]/80 pt-6 text-xs text-[#7B89A3] sm:flex-row sm:items-center sm:justify-between">
          <span>ANVESA Scientific Discovery Platform</span>
          <span>Guest-first exploration · OpenAlex, arXiv &amp; Crossref live in Discover</span>
        </div>
      </div>
    </footer>
  );
}
