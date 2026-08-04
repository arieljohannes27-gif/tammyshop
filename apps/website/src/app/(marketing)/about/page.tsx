import Link from "next/link";
import { Button } from "@/components/ui";
import { SectionEyebrow } from "@/components/cab/MarketingBits";

export const metadata = {
  title: "About",
  description: "Why MitchellsCAB exists — connecting communities through safe, reliable mobility.",
};

const values = [
  { title: "Trust first", body: "Verification, transparency and calm design before growth hacks." },
  { title: "Local pride", body: "Mitchells Plain isn’t a market segment — it’s home." },
  { title: "Fair earnings", body: "Drivers keep 90%. The model stays simple and honest." },
  { title: "Human technology", body: "Premium software that still feels warm and approachable." },
];

export default function AboutPage() {
  return (
    <div>
      <section className="mc-atmosphere">
        <div className="mc-container max-w-3xl px-5 pb-20 pt-20 sm:pt-28">
          <SectionEyebrow>About</SectionEyebrow>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">
            A technology company that happens to move people.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-text-secondary sm:text-xl">
            MitchellsCAB was created because local communities deserve transport that feels safe, modern and fair —
            without the noise of a typical taxi company.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/leadership">
              <Button size="lg">Leadership</Button>
            </Link>
            <Link href="/impact">
              <Button size="lg" variant="secondary">
                Community impact
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container grid gap-12 lg:grid-cols-2">
          <div>
            <SectionEyebrow>Why we exist</SectionEyebrow>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">
              Better mobility starts at home.
            </h2>
          </div>
          <div className="space-y-5 text-base leading-relaxed text-text-secondary sm:text-lg">
            <p>
              Getting around shouldn’t feel stressful, opaque or unsafe. Families need rides they can trust — and
              drivers need earnings that respect their time.
            </p>
            <p>
              We built MitchellsCAB as community-first software: document-verified drivers, clear fares, cash or card,
              and SafeJourney™ tools so people you trust can follow along.
            </p>
          </div>
        </div>
      </section>

      <section className="mc-section bg-silver">
        <div className="mc-container grid gap-8 md:grid-cols-2">
          <div className="rounded-[22px] border border-border bg-paper p-8 sm:p-10">
            <SectionEyebrow>Mission</SectionEyebrow>
            <p className="mt-4 font-display text-2xl font-bold leading-snug text-ink">
              Connecting communities through safe, reliable and affordable mobility.
            </p>
          </div>
          <div className="rounded-[22px] border border-border bg-paper p-8 sm:p-10">
            <SectionEyebrow>Vision</SectionEyebrow>
            <p className="mt-4 font-display text-2xl font-bold leading-snug text-ink">
              Own Mitchells Plain reliability first — then greater Cape Town, the Western Cape, and selected metros
              across South Africa.
            </p>
          </div>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container">
          <SectionEyebrow>Values</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">What we stand for</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.title} className="rounded-[22px] border border-border bg-silver/40 p-7">
                <h3 className="font-display text-xl font-bold text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mc-section bg-silver">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>Who leads</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Ariël Johannes — founder & owner
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-text-secondary">
            Inventor and techpreneur building MitchellsCAB as community mobility technology — accountable for product
            truth and the places we serve first.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/leadership">
              <Button size="lg">Read leadership</Button>
            </Link>
            <Link href="/safety/kids">
              <Button size="lg" variant="secondary">
                SafeJourney for kids
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container max-w-3xl text-center">
          <SectionEyebrow>Next</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Ride today. More services when trust is ready.
          </h2>
          <p className="mt-5 text-lg text-text-secondary">
            Parcel and food are on the roadmap. Impact, coverage and safety stories live in the footer for serious
            readers.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/register?role=CUSTOMER">
              <Button size="lg">Book a Ride</Button>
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
