import { ComingSoonBanner } from "@/components/cab/MarketingBits";

export const metadata = {
  title: "Food delivery — Roadmap",
  description: "Food delivery is on the MitchellsCAB roadmap. Ride is live today.",
};

/** B8 — marketing-visible roadmap page (not a live product). */
export default function FoodPage() {
  return (
    <ComingSoonBanner
      title="Food delivery isn’t live yet."
      body="Meals will ride the same verification and wallet foundation as Ride. No menus or order buttons until the product is real."
    />
  );
}
