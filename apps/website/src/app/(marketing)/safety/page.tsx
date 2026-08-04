import Link from "next/link";
import { Button } from "@/components/ui";
import { FaqList, SectionEyebrow } from "@/components/cab/MarketingBits";

export const metadata = {
  title: "SafeJourney™ & Safety",
  description:
    "What MitchellsCAB actually operates for trust: verified drivers, live tracking, SafeJourney™ trip share, and support — honest claims only.",
};

const operated = [
  {
    title: "Document verification before approval",
    body: "Drivers upload ID, licence, PDP and vehicle registration. Admin reviews them before the account can go online.",
  },
  {
    title: "Approved before online",
    body: "Only approved drivers with required documents and an active vehicle receive ride offers.",
  },
  {
    title: "Live trip tracking",
    body: "On an active ride you can follow status, route and estimated arrival in the app.",
  },
  {
    title: "SafeJourney™ live share",
    body: "Share a private link so someone you trust sees driver details, plate, map and status — no login required for them.",
  },
  {
    title: "Trusted contacts",
    body: "Save people you trust. Call them from your trip. They can get updates when a driver is assigned, arrives, or the trip completes.",
  },
  {
    title: "In-app and email support",
    body: "Open a ticket while logged in, or email support@mitchellscab.co.za. We do not claim a staffed 24/7 call centre.",
  },
];

const faqs = [
  {
    q: "What is SafeJourney™?",
    a: "SafeJourney is MitchellsCAB’s trip-trust toolkit: live share, trusted contacts, driver and vehicle details on the share page, and clear steps if you feel unsafe. We help you stay connected — we are not an emergency response agency.",
  },
  {
    q: "What should I do if I feel unsafe?",
    a: "Share your SafeJourney link, call a trusted contact, contact support in the app, and if needed call emergency services (10111). MitchellsCAB does not dispatch police or ambulances.",
  },
  {
    q: "Do you run background checks?",
    a: "No. We verify the documents drivers upload before they go online. We do not claim a separate background-check programme.",
  },
  {
    q: "How are drivers approved?",
    a: "Register as a driver, upload ID, licence, PDP and vehicle registration, add an active vehicle. Admin reviews — only then can they go online.",
  },
  {
    q: "Can I cancel a ride?",
    a: "Yes, before the trip completes. You’ll be asked for a reason so we can improve reliability.",
  },
];

export default function SafetyPage() {
  return (
    <div>
      <section className="mc-atmosphere">
        <div className="mc-container max-w-3xl px-5 pb-16 pt-20 sm:pb-20 sm:pt-28">
          <SectionEyebrow>SafeJourney™</SectionEyebrow>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Will you be looked after?
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            Here’s what we actually operate — verification, tracking, trip share and support. We facilitate contact and
            sharing. We are not emergency services.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/register?role=CUSTOMER">
              <Button size="lg">Book a Ride</Button>
            </Link>
            <Link href="/safety/kids">
              <Button size="lg" variant="secondary">
                SafeJourney for kids
              </Button>
            </Link>
            <a href="mailto:support@mitchellscab.co.za">
              <Button size="lg" variant="secondary">
                Contact support
              </Button>
            </a>
          </div>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>What we operate</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Tools and process — not slogans.
          </h2>
          <ol className="mt-10 space-y-8">
            {operated.map((item, i) => (
              <li key={item.title} className="flex gap-4 sm:gap-5">
                <span className="font-display text-sm font-bold tabular text-mustard">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mc-section bg-silver">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>Honest limits</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            What we do not claim.
          </h2>
          <ul className="mt-8 space-y-4 text-sm leading-relaxed text-text-secondary sm:text-base">
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
              We do not run a separate background-check programme beyond document review.
            </li>
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
              We do not dispatch police, ambulances or private security.
            </li>
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
              We do not promise staffed 24/7 phone support.
            </li>
            <li className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
              Ride is live in Mitchells Plain — we do not claim national coverage.
            </li>
          </ul>
          <div className="mt-12 border-t border-border pt-10">
            <h3 className="font-display text-xl font-bold text-ink">If you feel unsafe on a trip</h3>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-text-secondary sm:text-base">
              <li>Share your SafeJourney link with someone you trust.</li>
              <li>Call a trusted contact from the trip screen.</li>
              <li>Contact support in the app or by email.</li>
              <li>If needed, call emergency services — 10111.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>Questions</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold text-ink">Answered plainly.</h2>
          <div className="mt-10">
            <FaqList items={faqs} />
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/register?role=CUSTOMER">
              <Button size="lg">Book a Ride</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="secondary">
                Log in for support
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
