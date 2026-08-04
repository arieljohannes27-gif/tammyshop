import { getAppUrl, isFeatureEnabled } from "@mitchellscab/config";
import { notify, notifyUser } from "@mitchellscab/notifications";
import { prisma } from "@mitchellscab/database";

export type SafeJourneyEvent = "assigned" | "arrived" | "completed";

function shareUrl(shareToken: string) {
  return `${getAppUrl()}/share/${shareToken}`;
}

function eventCopy(
  event: SafeJourneyEvent,
  opts: { driverName?: string | null; passengerName?: string | null },
) {
  const who = opts.passengerName ? ` for ${opts.passengerName}` : "";
  switch (event) {
    case "assigned":
      return {
        title: "SafeJourney — driver assigned",
        message: opts.driverName
          ? `${opts.driverName} is on the way${who}. Open the live track link for map and vehicle details.`
          : `A driver was assigned${who}. Open the live track for details.`,
      };
    case "arrived":
      return {
        title: "SafeJourney — driver arrived",
        message: opts.driverName
          ? `${opts.driverName} has arrived at pickup${who}.`
          : `Your driver has arrived at pickup${who}.`,
      };
    case "completed":
      return {
        title: "SafeJourney — trip completed",
        message: `The ride${who} is complete. Thanks for riding with MitchellsCAB.`,
      };
  }
}

/** Fan-out SafeJourney updates to trusted contacts (SMS stub) + rider in-app. */
export async function notifySafeJourneyEvent(tripId: string, event: SafeJourneyEvent) {
  if (!isFeatureEnabled("SAFEJOURNEY")) return;

  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      customer: {
        include: {
          user: { select: { id: true, fullName: true } },
          trustedContacts: { where: { notifyTrips: true }, orderBy: { sortOrder: "asc" } },
        },
      },
      driver: { include: { user: { select: { fullName: true } } } },
    },
  });
  if (!trip) return;

  const contacts = trip.customer.trustedContacts;
  // Legacy single emergency fields if no trusted contacts yet
  const legacy =
    contacts.length === 0 && trip.customer.emergencyPhone
      ? [
          {
            name: trip.customer.emergencyName || "Trusted contact",
            phone: trip.customer.emergencyPhone,
          },
        ]
      : [];

  const recipients = [
    ...contacts.map((c) => ({ name: c.name, phone: c.phone })),
    ...legacy,
  ];

  const copy = eventCopy(event, {
    driverName: trip.driver?.user.fullName,
    passengerName: trip.bookedForOther ? trip.passengerName : null,
  });
  const link = shareUrl(trip.shareToken);

  await notifyUser(trip.customer.user.id, copy.title, copy.message, { link });

  await Promise.all(
    recipients.map((r) =>
      notify({
        userId: trip.customer.user.id,
        channel: "SMS",
        title: copy.title,
        message: `${copy.message} Track: ${link}`,
        link,
        template: `safejourney_${event}`,
        data: { toPhone: r.phone, toName: r.name, tripId, event },
      }),
    ),
  );
}

export function estimateEtaMinutes(trip: {
  status: string;
  durationSeconds: number;
  acceptedAt: Date | null;
  arrivedAt: Date | null;
  startedAt: Date | null;
}): number | null {
  const mins = Math.max(1, Math.round(trip.durationSeconds / 60));
  switch (trip.status) {
    case "ACCEPTED":
    case "DRIVER_EN_ROUTE":
      return Math.min(20, Math.max(3, Math.round(mins * 0.35)));
    case "DRIVER_ARRIVED":
      return 0;
    case "IN_PROGRESS":
      if (trip.startedAt) {
        const elapsed = (Date.now() - trip.startedAt.getTime()) / 1000;
        const left = Math.max(60, trip.durationSeconds - elapsed);
        return Math.max(1, Math.round(left / 60));
      }
      return mins;
    default:
      return null;
  }
}
