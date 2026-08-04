import Link from "next/link";
import { BrandLogo } from "@/components/cab/BrandLogo";
import { getLiveCoverageLine } from "@mitchellscab/community";

const columns = [
  {
    title: "Products",
    links: [
      { href: "/register?role=CUSTOMER", label: "Ride · live" },
      { href: "/drivers", label: "Drive" },
      { href: "/safety", label: "SafeJourney™" },
      { href: "/parcel", label: "Parcel · coming soon" },
      { href: "/food", label: "Food · roadmap" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/leadership", label: "Leadership" },
      { href: "/impact", label: "Community impact" },
      { href: "/coverage", label: "Coverage" },
      { href: "mailto:hello@mitchellscab.co.za", label: "Contact" },
    ],
  },
  {
    title: "For families",
    links: [
      { href: "/safety", label: "Safety & trust" },
      { href: "/safety/kids", label: "SafeJourney for kids" },
      { href: "/register?role=CUSTOMER", label: "Book a Ride" },
      { href: "/support", label: "Support" },
    ],
  },
  {
    title: "Trust & legal",
    links: [
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/terms", label: "Terms of use" },
      { href: "/drivers", label: "For drivers" },
      { href: "/about", label: "How we operate" },
    ],
  },
] as const;

/** B8 — Company-depth footer for serious readers. */
export async function MarketingFooter() {
  let coverageLine = "Live in Mitchells Plain";
  try {
    coverageLine = await getLiveCoverageLine();
  } catch {
    /* build / offline */
  }

  return (
    <footer className="border-t border-border bg-paper text-ink">
      <div className="mc-container flex flex-col gap-8 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <BrandLogo />
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary" aria-label="Footer sections">
          <Link href="/about" className="hover:text-ink">
            Company
          </Link>
          <Link href="/safety" className="hover:text-ink">
            Safety
          </Link>
          <Link href="/leadership" className="hover:text-ink">
            Leadership
          </Link>
          <Link href="/impact" className="hover:text-ink">
            Impact
          </Link>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="mc-container px-5 py-8">
          <p className="max-w-3xl text-sm leading-relaxed text-text-secondary">
            Using MitchellsCAB as a rider or driver means you agree to complete trips honestly, follow local law, and
            treat people with respect. Formal organisation agreements come later through Enterprise when that surface
            opens. Questions:{" "}
            <a href="mailto:hello@mitchellscab.co.za" className="text-ink underline-offset-2 hover:underline">
              hello@mitchellscab.co.za
            </a>
            .
          </p>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mc-container grid gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href + link.label}>
                    {link.href.startsWith("mailto:") ? (
                      <a href={link.href} className="text-sm text-text-secondary transition hover:text-ink">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-sm text-text-secondary transition hover:text-ink">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mc-container flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <BrandLogo className="sm:h-7" />
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} MitchellsCAB · South Africa · {coverageLine}
          </p>
        </div>
      </div>
    </footer>
  );
}
