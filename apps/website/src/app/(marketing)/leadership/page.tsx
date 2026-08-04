import Link from "next/link";
import { Button } from "@/components/ui";
import { SectionEyebrow } from "@/components/cab/MarketingBits";

export const metadata = {
  title: "Leadership",
  description:
    "MitchellsCAB is led by Ariël Johannes — inventor, techpreneur, and owner building community mobility from Mitchells Plain.",
};

export default function LeadershipPage() {
  return (
    <div>
      <section className="mc-atmosphere">
        <div className="mc-container max-w-3xl px-5 pb-16 pt-20 sm:pb-20 sm:pt-28">
          <SectionEyebrow>Leadership</SectionEyebrow>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Built by someone who starts where home is.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            MitchellsCAB is not a franchise sticker on someone else’s stack. It is a company with a named owner —
            accountable for the product, the claims, and the community it serves.
          </p>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="rounded-[28px] bg-gradient-to-br from-ink via-[#1c1c1e] to-[#2c2c2e] p-8 text-white sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mustard">Founder & owner</p>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ariël Johannes
            </h2>
            <p className="mt-3 text-sm font-medium text-white/70">Inventor · Techpreneur · Product steward</p>
            <p className="mt-8 text-sm leading-relaxed text-white/60">
              Designing confidence into local mobility — starting in Mitchells Plain, expanding only when trust and
              capacity are ready.
            </p>
          </div>

          <div className="space-y-5 text-base leading-relaxed text-text-secondary sm:text-lg">
            <p>
              Ariël Johannes founded MitchellsCAB as a technology company that happens to move people — not a taxi
              brand dressed up as an app. The work sits at the intersection of invention and operations: verify drivers
              before they go online, show the fare before you confirm, keep drivers at 90%, and give families tools
              like SafeJourney™ to share a live trip with someone they trust.
            </p>
            <p>
              As inventor and techpreneur, the mandate is simple: ship product people can rely on in the places they
              actually live. As owner, the standard is public — claims must match what the platform operates, and
              growth follows reliability, not hype.
            </p>
            <p>
              The three-year ladder is deliberate: Mitchells Plain and sister communities first, then greater Cape
              Town, then selected metros across South Africa — each step earned.
            </p>
          </div>
        </div>
      </section>

      <section className="mc-section bg-silver">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>How we lead</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Product truth over theatre.
          </h2>
          <ul className="mt-8 space-y-4 text-sm leading-relaxed text-text-secondary sm:text-base">
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mustard" />
              We publish what we operate — verification, tracking, SafeJourney™, fair commission — and we name what we
              do not claim.
            </li>
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mustard" />
              Ride is live first. Parcel, food and enterprise open when the same trust bar is met.
            </li>
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mustard" />
              Community impact is measured in local earnings and safer school runs — not invented slogans.
            </li>
          </ul>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/impact">
              <Button size="lg">Community impact</Button>
            </Link>
            <a href="mailto:hello@mitchellscab.co.za">
              <Button size="lg" variant="secondary">
                Contact leadership
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
