import { Suspense } from "react";
import { OpsSupportClient } from "@/components/ops/OpsSupportClient";

export default function OpsSupportPage() {
  return (
    <Suspense fallback={<p className="text-sm text-text-secondary">Loading support…</p>}>
      <OpsSupportClient />
    </Suspense>
  );
}
