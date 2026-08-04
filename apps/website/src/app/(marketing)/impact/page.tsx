import Link from "next/link";
import { Button } from "@/components/ui";
import { SectionEyebrow } from "@/components/cab/MarketingBits";

export const metadata = {
  title: "Community impact",
  description:
    "MitchellsCAB’s social responsibility: local jobs, drivers keep 90%, verified rides, and community-first growth.",
};

const pillars = [
  {
    title: "Local earnings stay local",
    body: "Drivers keep 90% of every fare. The platform take is 10%. Money from rides circulates with the people who drive our streets.",
  },
  {
    title: "Work with dignity",
    body: "Document verification before approval. Clear tools. Withdrawals when ready. We recruit neighbours — not disposable labour.",
  },
  {
    title: "Families first on every trip",
    body: "Live tracking, SafeJourney™ share links, and trusted contacts exist so a school run or late ride can be followed by someone at home.",
  },
  {
    title: "Grow only when trust is ready",
    body: "We open communities when supply, verification and support can hold. Coverage claims follow the live map — never ahead of it.",
  },
];

export default function ImpactPage() {
  return (
    <div>
      <section className="mc-atmosphere">
        <div className="mc-container max-w-3xl px-5 pb-16 pt-20 sm:pb-20 sm:pt-28">
          <SectionEyebrow>Community impact</SectionEyebrow>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Responsibility is how we build — not a brochure page.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            Social responsibility at MitchellsCAB means operable fairness: pay drivers well, verify before online,
            keep families connected on trips, and expand without overclaiming.
          </p>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container">
          <SectionEyebrow>What we stand on</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">Four commitments</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {pillars.map((p) => (
              <div key={p.title} className="rounded-[22px] border border-border bg-silver/50 p-7 sm:p-8">
                <h3 className="font-display text-xl font-bold text-ink">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mc-section bg-silver">
        <div className="mc-container max-w-2xl">
          <SectionEyebrow>Honest limits</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink">We do not invent programmes.</h2>
          <p className="mt-5 text-base leading-relaxed text-text-secondary sm:text-lg">
            We do not claim a separate charity foundation, background-check theatre, or 24/7 rescue service. Impact is
            the product itself: fair commission, verified drivers, SafeJourney™ tools, and community-first launch
            discipline. When we add formal CSR programmes, we will say so here — with proof.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/safety/kids">
              <Button size="lg">SafeJourney for kids</Button>
            </Link>
            <Link href="/drivers">
              <Button size="lg" variant="secondary">
                Drive with us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
