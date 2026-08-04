import Link from "next/link";
import AdminLiveTripsPage from "@/app/(admin)/admin/trips/page";

export default function OpsPage() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">Dispatcher view — same live network as admin.</p>
        <Link href="/admin/support" className="mc-link text-sm">
          Support queue →
        </Link>
      </div>
      <AdminLiveTripsPage />
    </div>
  );
}
