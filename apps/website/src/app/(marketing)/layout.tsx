import { MarketingNav } from "@/components/cab/MarketingNav";
import { MarketingFooter } from "@/components/cab/MarketingFooter";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <MarketingNav />
      {children}
      <MarketingFooter />
    </div>
  );
}
