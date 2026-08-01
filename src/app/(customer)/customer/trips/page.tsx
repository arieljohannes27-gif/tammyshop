import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function CustomerTripsPage() {
  const session = await requireRole("CUSTOMER");
  const customer = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
  const trips = customer
    ? await prisma.trip.findMany({
        where: { customerId: customer.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      })
    : [];

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold text-white">Your rides</h2>
      {trips.map((t) => (
        <Link key={t.id} href={`/customer/trips/${t.id}`}>
          <Card className="mb-3 p-4 transition hover:border-primary">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-medium text-white">{t.dropoffAddress}</p>
                <p className="text-sm text-text-secondary">{t.status.replace(/_/g, " ")}</p>
              </div>
              <p className="font-semibold">{formatCurrency(t.fareCents)}</p>
            </div>
          </Card>
        </Link>
      ))}
      {!trips.length && <p className="text-text-secondary">No rides yet.</p>}
    </div>
  );
}
