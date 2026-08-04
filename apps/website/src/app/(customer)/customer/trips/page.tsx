import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { riderStatusCopy } from "@/lib/trip-copy";
import { Button } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function CustomerTripsPage() {
  const session = await requireRole("CUSTOMER");
  const customer = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
  const trips = customer
    ? await prisma.trip.findMany({
        where: { customerId: customer.id },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { driver: { include: { user: { select: { fullName: true } } } } },
      })
    : [];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Your rides"
        description="Open a trip for live status, SafeJourney share, and payment."
        actions={
          <Link href="/customer">
            <Button size="sm">Book a Ride</Button>
          </Link>
        }
      />

      {trips.length ? (
        <div className="space-y-3">
          {trips.map((t) => {
            const copy = riderStatusCopy(t.status, t.driver?.user.fullName);
            return (
              <Link key={t.id} href={`/customer/trips/${t.id}`} className="block">
                <Card elevated className="p-4 transition hover:-translate-y-0.5 sm:p-5">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display font-semibold text-ink">{t.dropoffAddress}</p>
                      <p className="mt-1 text-sm text-text-secondary">{copy.title}</p>
                    </div>
                    <p className="shrink-0 font-display font-bold tabular text-ink">
                      {formatCurrency(t.fareCents)}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No rides yet"
          description="Book your first ride in Mitchells Plain — clear fare before you confirm."
          action={
            <Link href="/customer">
              <Button>Book a Ride</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
