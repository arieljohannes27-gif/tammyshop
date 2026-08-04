import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui";
import { SectionEyebrow } from "@/components/cab/MarketingBits";

type Feature = { title: string; body: string };

/**
 * B8 — Story + feature page template.
 * Full-bleed hero · short narrative · operable features · honest status · CTAs.
 */
export function StoryFeaturePage({
  eyebrow,
  title,
  lead,
  story,
  imageSrc,
  imageAlt,
  featuresEyebrow = "What exists today",
  featuresTitle,
  features,
  statusLabel,
  statusBody,
  secondaryHref,
  secondaryLabel,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  story: string[];
  imageSrc: string;
  imageAlt: string;
  featuresEyebrow?: string;
  featuresTitle: string;
  features: Feature[];
  statusLabel: string;
  statusBody: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <div>
      <section className="relative min-h-[56vh] overflow-hidden bg-ink sm:min-h-[62vh]">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
        <div className="relative mc-container flex min-h-[56vh] flex-col justify-end px-5 pb-14 pt-28 sm:min-h-[62vh] sm:pb-20">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mustard">{eyebrow}</p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{lead}</p>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container max-w-2xl space-y-5 text-base leading-relaxed text-text-secondary sm:text-lg">
          {story.map((p) => (
            <p key={p.slice(0, 48)}>{p}</p>
          ))}
        </div>
      </section>

      <section className="mc-section bg-silver">
        <div className="mc-container max-w-3xl">
          <SectionEyebrow>{featuresEyebrow}</SectionEyebrow>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {featuresTitle}
          </h2>
          <ol className="mt-10 space-y-8">
            {features.map((f, i) => (
              <li key={f.title} className="flex gap-4 sm:gap-5">
                <span className="font-display text-sm font-bold tabular text-mustard">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">{f.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mc-section bg-paper">
        <div className="mc-container max-w-2xl">
          <SectionEyebrow>{statusLabel}</SectionEyebrow>
          <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">{statusBody}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/register?role=CUSTOMER">
              <Button size="lg">Book a Ride</Button>
            </Link>
            {secondaryHref && secondaryLabel ? (
              <Link href={secondaryHref}>
                <Button size="lg" variant="secondary">
                  {secondaryLabel}
                </Button>
              </Link>
            ) : (
              <Link href="/register?role=DRIVER">
                <Button size="lg" variant="secondary">
                  Become a Driver
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
