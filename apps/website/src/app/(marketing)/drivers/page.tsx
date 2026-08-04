import Link from "next/link";
import { Button } from "@/components/ui";
import { FaqList, SectionEyebrow } from "@/components/cab/MarketingBits";

export const metadata = {
  title: "Become a Driver",
  description:
    "Apply to drive with MitchellsCAB in Mitchells Plain. Keep 90% of every fare. Upload documents, get approved, go online.",
};

/** Matches server gate in lib/trust.ts — claim only what blocks go-online. */
const requiredDocs = [
  "ID or passport",
  "Driver’s licence",
  "PDP certificate",
  "Vehicle registration",
];

const requirements = [
  "Valid South African driver’s licence",
  "Valid PDP where required for your vehicle",
  "Roadworthy car with clear plates (cars are live today)",
  "Smartphone with data",
  "Professional, respectful conduct",
];

const steps = [
  {
    n: "01",
    title: "Apply",
    body: "Create a driver account. It takes about a minute.",
  },
  {
    n: "02",
    title: "Upload & add your car",
    body: "Submit the four required documents and an active vehicle. Admin reviews before approval.",
  },
  {
    n: "03",
    title: "Go online & earn",
    body: "Once approved, go online, accept rides, keep 90% of completed fares, withdraw when you’re ready.",
  },
];

const faqs = [
  {
    q: "How much does MitchellsCAB take?",
    a: "10% of each completed fare. You keep 90%. No hidden weekly platform fee.",
  },
  {
    q: "What documents are required?",
    a: "ID, driver’s licence, PDP and vehicle registration — the same set that blocks going online until reviewed.",
  },
  {
    q: "When do I get paid?",
    a: "Earnings land in your driver wallet after completed trips. Request a withdrawal on your schedule — we don’t promise fixed weekly payouts.",
  },
  {
    q: "Can I drive a scooter?",
    a: "Not yet. Cars are live for Ride in Mitchells Plain. Scooters and motorbikes open with food and parcel when those verticals launch.",
  },
];

export default function DriversMarketingPage() {
  return (
    <div>
      <section className="mc-atmosphere">
        <div className="mc-container max-w-3xl px-5 pb-16 pt-20 sm:pb-20 sm:pt-28">
          <SectionEyebrow>Become a Driver</SectionEyebrow>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Can I earn fairly here?
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            Yes — keep 90% of every completed fare. Apply, get document-approved, go online for rides in Mitchells Plain.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/register?role=DRIVER">
              <Button size="lg">Apply to drive</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="secondary">
                Log in
              </Button>
            </Link>
          </div>
          <p className="mt-6 text-sm text-text-muted">Cars live today · Flexible hours · Withdraw when ready</p>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>Apply path</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Three steps to go online.
          </h2>
          <ol className="mt-10 space-y-8">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-4 sm:gap-5">
                <span className="font-display text-sm font-bold tabular text-mustard">{s.n}</span>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/register?role=DRIVER" className="mt-10 inline-block">
            <Button size="lg">Start application</Button>
          </Link>
        </div>
      </section>

      <section className="mc-section bg-silver">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>Requirements</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            What you need to apply.
          </h2>
          <ul className="mt-8 space-y-3">
            {requirements.map((r) => (
              <li key={r} className="flex gap-3 text-sm text-text-secondary sm:text-base">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mustard" />
                {r}
              </li>
            ))}
          </ul>

          <h3 className="mt-12 font-display text-xl font-bold text-ink">Documents we review</h3>
          <p className="mt-2 text-sm text-text-secondary">
            These four are required before you can go online. Upload them in the driver app after you register.
          </p>
          <ul className="mt-6 space-y-3">
            {requiredDocs.map((d) => (
              <li key={d} className="flex gap-3 text-sm text-text-secondary sm:text-base">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>Earnings</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Keep 90%. Transparent 10%.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-text-secondary">
            On a completed fare we take 10%. The rest is yours. Example on an R85 fare:
          </p>
          <div className="mt-8 max-w-sm space-y-3 border-t border-border pt-6 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">Fare</span>
              <span className="font-semibold tabular text-ink">R85.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">You keep (90%)</span>
              <span className="font-semibold tabular text-ink">R76.50</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3">
              <span className="text-text-secondary">MitchellsCAB (10%)</span>
              <span className="font-semibold tabular text-ink">R8.50</span>
            </div>
          </div>
          <p className="mt-8 text-sm text-text-muted">
            Scooters and motorbikes are on the roadmap with food and parcel — not open for apply today.
          </p>
        </div>
      </section>

      <section className="mc-section bg-silver">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>Questions</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink">Before you apply.</h2>
          <div className="mt-10">
            <FaqList items={faqs} />
          </div>
          <div className="mt-12">
            <Link href="/register?role=DRIVER">
              <Button size="lg">Apply to drive</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
