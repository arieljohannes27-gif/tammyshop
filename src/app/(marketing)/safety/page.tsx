import Link from "next/link";
import { Button } from "@/components/ui";

export default function SafetyPage() {
  return (
    <div className="cab-gradient min-h-dvh px-5 py-16">
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-4xl font-bold text-white">Safety first</h1>
        <p className="text-text-secondary">
          Drivers are verified with licence, PDP and vehicle checks. Share your trip, call your
          driver, and set an emergency contact in the app.
        </p>
        <Link href="/register">
          <Button size="lg">Get started</Button>
        </Link>
      </div>
    </div>
  );
}
