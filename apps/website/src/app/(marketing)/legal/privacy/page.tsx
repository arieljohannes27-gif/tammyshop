import Link from "next/link";
import { SectionEyebrow } from "@/components/cab/MarketingBits";

export const metadata = {
  title: "Privacy",
  description: "How MitchellsCAB thinks about privacy — interim notice while formal policy is finalised.",
};

export default function PrivacyPage() {
  return (
    <div>
      <section className="mc-atmosphere">
        <div className="mc-container max-w-2xl px-5 pb-20 pt-20 sm:pt-28">
          <SectionEyebrow>Trust & legal</SectionEyebrow>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Privacy
          </h1>
          <p className="mt-6 text-base leading-relaxed text-text-secondary sm:text-lg">
            We collect account, trip and payment details needed to operate Ride — location during active trips,
            SafeJourney™ share tokens, and support messages. We do not sell personal data. Formal POPIA-aligned policy
            text will replace this interim notice; until then, questions go to{" "}
            <a href="mailto:hello@mitchellscab.co.za" className="text-ink underline-offset-2 hover:underline">
              hello@mitchellscab.co.za
            </a>
            .
          </p>
          <p className="mt-8 text-sm text-text-muted">
            <Link href="/legal/terms" className="mc-link">
              Terms of use
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
