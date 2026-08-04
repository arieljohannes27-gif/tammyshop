import { StoryFeaturePage } from "@/components/cab/StoryFeaturePage";

export const metadata = {
  title: "SafeJourney™ for kids",
  description:
    "A school-run story and the SafeJourney™ tools MitchellsCAB operates so families can share and follow a ride.",
};

export default function SafetyKidsPage() {
  return (
    <StoryFeaturePage
      eyebrow="SafeJourney™ · For kids"
      title="The school run should feel quieter."
      lead="When a child is in the car, the question is simple: can someone at home see the journey?"
      imageSrc="/stories/safejourney-schoolgirl.jpg"
      imageAlt="Schoolgirl in uniform seated safely in a car"
      story={[
        "Somewhere in Mitchells Plain, a school bag hits the back seat and the door closes. Uniform neat. Seatbelt on. The driver confirms the fare you already saw — and the trip begins.",
        "At home, a parent does not need guesswork. With SafeJourney™ they can open a live share link: who is driving, which plate, where the car is, and what the status says — without creating an account.",
        "That is the story we are building toward every day. Not fear marketing. Not a promise that nothing can go wrong. A calmer loop between the child in the car and the people who love them.",
        "MitchellsCAB facilitates sharing and trusted contact. We are not emergency services. If something is wrong, call 10111 — and use the tools below so someone you trust can stay with the trip.",
      ]}
      featuresTitle="Tools parents can use on a live Ride"
      features={[
        {
          title: "SafeJourney™ live share",
          body: "Send a private link so a trusted person sees driver details, vehicle plate, map and status — no login for them.",
        },
        {
          title: "Trusted contacts",
          body: "Save people you trust in Places. Call them from the trip screen when you need a voice on the line.",
        },
        {
          title: "Verified before online",
          body: "Drivers upload ID, licence, PDP and vehicle registration. Admin approves before they receive offers.",
        },
        {
          title: "Live tracking on the trip",
          body: "Follow status and route while the ride is active — the same chrome you see in the product.",
        },
      ]}
      statusLabel="Honest status"
      statusBody="SafeJourney™ tools are live on Ride today. We do not claim we dispatch police or guarantee personal safety. We help families stay connected on the journey."
      secondaryHref="/safety"
      secondaryLabel="All safety tools"
    />
  );
}
