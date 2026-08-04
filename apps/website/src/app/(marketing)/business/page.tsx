import { ComingSoonBanner } from "@/components/cab/MarketingBits";
import { requireFeature } from "@/lib/flags";

export const metadata = {
  title: "Business — Coming later",
  description: "Business accounts are on the MitchellsCAB roadmap. Ride is live today in Mitchells Plain.",
};

export default function BusinessPage() {
  requireFeature("BUSINESS");
  return (
    <ComingSoonBanner
      title="Business accounts aren’t live yet."
      body="Staff rides, delivery accounts and local commerce stay on the roadmap until Ride trust and ops capacity are ready. Today: Book a Ride or Become a Driver."
    />
  );
}
