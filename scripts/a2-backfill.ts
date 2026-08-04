import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function phaseForStatus(s: string) {
  if (s === "REQUESTED" || s === "SEARCHING") return "MATCHING";
  if (["ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED", "IN_PROGRESS"].includes(s)) return "ACTIVE";
  if (s === "COMPLETED" || s === "FAILED_PAYMENT") return "SETTLING";
  if (s === "PAID" || s === "RATED") return "CLOSED";
  if (s.startsWith("CANCELLED")) return "CANCELLED";
  return "DRAFT";
}

async function main() {
  const communities = await prisma.community.findMany();
  for (const c of communities) {
    await prisma.serviceOffering.upsert({
      where: { communityId_serviceType: { communityId: c.id, serviceType: "RIDE" } },
      create: { communityId: c.id, serviceType: "RIDE", isLive: true, label: "Ride" },
      update: { isLive: true, label: "Ride" },
    });
    for (const st of ["FOOD", "PARCEL"] as const) {
      await prisma.serviceOffering.upsert({
        where: { communityId_serviceType: { communityId: c.id, serviceType: st } },
        create: {
          communityId: c.id,
          serviceType: st,
          isLive: false,
          label: st === "FOOD" ? "Food Delivery" : "Parcel Delivery",
        },
        update: {},
      });
    }
    await prisma.serviceVehiclePolicy.upsert({
      where: {
        communityId_serviceType_vehicleCategory: {
          communityId: c.id,
          serviceType: "RIDE",
          vehicleCategory: "CAR",
        },
      },
      create: {
        communityId: c.id,
        serviceType: "RIDE",
        vehicleCategory: "CAR",
        isEnabled: true,
        commissionBps: 1000,
      },
      update: { isEnabled: true },
    });
    await prisma.farePolicy.updateMany({
      where: { communityId: c.id },
      data: { serviceType: "RIDE", vehicleCategory: "CAR" },
    });
    await prisma.vehicle.updateMany({ data: { category: "CAR" } });

    const trips = await prisma.trip.findMany({ select: { id: true, status: true } });
    for (const t of trips) {
      await prisma.trip.update({
        where: { id: t.id },
        data: {
          serviceType: "RIDE",
          vehicleCategory: "CAR",
          phase: phaseForStatus(t.status) as "MATCHING",
        },
      });
    }
    const reqs = await prisma.tripRequest.findMany({ select: { id: true, status: true } });
    for (const r of reqs) {
      await prisma.tripRequest.update({
        where: { id: r.id },
        data: {
          serviceType: "RIDE",
          vehicleCategory: "CAR",
          phase: phaseForStatus(r.status) as "MATCHING",
        },
      });
    }
    console.log("Backfilled", c.slug, "trips", trips.length, "requests", reqs.length);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
