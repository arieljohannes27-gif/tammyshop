import { StoryFeaturePage } from "@/components/cab/StoryFeaturePage";

export const metadata = {
  title: "Parcel delivery — Coming soon",
  description:
    "Local package delivery is coming to MitchellsCAB. Ride is live today. No order buttons until Parcel is real.",
};

export default function ParcelPage() {
  return (
    <StoryFeaturePage
      eyebrow="Parcel · Coming soon"
      title="A package that knows the neighbourhood."
      lead="Easy local delivery is on the roadmap — built on the same trust stack as Ride, when capacity is ready."
      imageSrc="/stories/parcel-scooter.jpg"
      imageAlt="Courier on a scooter ready to deliver in a Cape Town township street"
      story={[
        "Picture a quiet afternoon street — brick houses, telephone wires, Cape light. A rider on a scooter checks the address one more time, package under the arm, helmet ready. Not a warehouse fantasy. A neighbour moving something important across the community.",
        "That is the Parcel story we intend to ship: same dispatch discipline, same wallet honesty, same verification bar — for envelopes, groceries-from-a-shop, and the small things that keep a household running when you cannot leave work.",
        "We are not pretending it is live. Food and Parcel open when Ride trust and supply can hold them. Until then, the honest move is Ride — and a clear promise of what comes next.",
      ]}
      featuresEyebrow="What will share the platform"
      featuresTitle="Foundation already under Ride"
      features={[
        {
          title: "Same community gates",
          body: "Parcel will launch per community when drivers, vehicles and support are ready — not as a national fake button.",
        },
        {
          title: "Same verification culture",
          body: "Couriers will meet the same document and approval standard before they go online.",
        },
        {
          title: "Same fairness math",
          body: "Driver and courier earnings stay transparent. The 90% principle is the company model for mobility work.",
        },
        {
          title: "No Order now theatre",
          body: "You will not find a fake checkout here. When Parcel is operable, the CTA will say so.",
        },
      ]}
      statusLabel="Honest status"
      statusBody="Parcel delivery is not live. Ride is live in our published coverage areas. Book a ride today — or become a driver and help us earn the next vertical."
      secondaryHref="/drivers"
      secondaryLabel="Become a Driver"
    />
  );
}
