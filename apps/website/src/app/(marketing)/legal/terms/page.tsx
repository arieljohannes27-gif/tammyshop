import Link from "next/link";
import { SectionEyebrow } from "@/components/cab/MarketingBits";

export const metadata = {
  title: "Terms of use",
  description: "Interim terms for using MitchellsCAB as a rider or driver.",
};

export default function TermsPage() {
  return (
    <div>
      <section className="mc-atmosphere">
        <div className="mc-container max-w-2xl px-5 pb-20 pt-20 sm:pt-28">
          <SectionEyebrow>Trust & legal</SectionEyebrow>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Terms of use
          </h1>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-text-secondary sm:text-lg">
            <p>
              By creating an account or completing a trip you agree to use MitchellsCAB honestly, follow South African
              law, treat riders and drivers with respect, and pay fares as shown at confirm.
            </p>
            <p>
              Drivers must only go online when approved documents and an active vehicle are in place. Riders must not
              misuse SafeJourney™ share links. MitchellsCAB is not an emergency response service.
            </p>
            <p>
              This is an interim notice. Formal contracts for organisations will be issued through Enterprise when that
              surface opens. Questions:{" "}
              <a href="mailto:hello@mitchellscab.co.za" className="text-ink underline-offset-2 hover:underline">
                hello@mitchellscab.co.za
              </a>
              .
            </p>
          </div>
          <p className="mt-8 text-sm text-text-muted">
            <Link href="/legal/privacy" className="mc-link">
              Privacy
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
