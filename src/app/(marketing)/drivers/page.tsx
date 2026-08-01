import Link from "next/link";
import { Button } from "@/components/ui";

export default function DriversMarketingPage() {
  return (
    <div className="cab-gradient min-h-dvh px-5 py-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-4xl font-bold text-white">Drive with MitchellsCAB</h1>
        <p className="mt-4 text-text-secondary">
          Keep 90% of every fare. Upload your documents, get approved, go online when you want.
        </p>
        <Link href="/register?role=DRIVER" className="mt-8 inline-block">
          <Button size="lg">Become a driver</Button>
        </Link>
      </div>
    </div>
  );
}
