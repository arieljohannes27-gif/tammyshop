import Link from "next/link";
import { Button } from "@/components/ui";
import { SectionEyebrow } from "@/components/cab/MarketingBits";
import { getLiveCoverageLine } from "@mitchellscab/community";

export const metadata = {
  title: "Coverage",
  description: "Where MitchellsCAB Ride is live — honest geography, no national coverage claims.",
};

export default async function CoveragePage() {
  let coverageLine = "Live in Mitchells Plain";
  try {
    coverageLine = await getLiveCoverageLine();
  } catch {
    /* offline build */
  }

  return (
    <div>
      <section className="mc-atmosphere">
        <div className="mc-container max-w-3xl px-5 pb-16 pt-20 sm:pb-20 sm:pt-28">
          <SectionEyebrow>Coverage</SectionEyebrow>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            We only claim where we operate.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            {coverageLine}. More communities open when drivers, verification and support can hold the same standard.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/register?role=CUSTOMER">
              <Button size="lg">Book a Ride</Button>
            </Link>
            <Link href="/register?role=DRIVER">
              <Button size="lg" variant="secondary">
                Become a Driver
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container max-w-2xl space-y-5 text-base leading-relaxed text-text-secondary sm:text-lg">
          <p>
            The three-year ladder is public: deepen Cape Town communities first, then Western Cape corridors, then
            selected metros across South Africa. Vision is not the same as live coverage.
          </p>
          <p>
            Parcel and food will use the same community gates — they are not national products waiting behind a button.
          </p>
        </div>
      </section>
    </div>
  );
}
