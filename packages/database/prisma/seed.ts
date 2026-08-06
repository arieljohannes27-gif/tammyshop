import bcrypt from "bcryptjs";
import { PrismaClient, type CommunityLaunchStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function createCommunityConfig(params: {
  name: string;
  slug: string;
  city: string;
  centerLat: number;
  centerLng: number;
  radiusKm: number;
  launchStatus: CommunityLaunchStatus;
  acceptingSignups: boolean;
  displayOrder: number;
  claimLabel: string;
  rideLive: boolean;
  isPilot?: boolean;
}) {
  return prisma.community.create({
    data: {
      name: params.name,
      slug: params.slug,
      city: params.city,
      province: "Western Cape",
      centerLat: params.centerLat,
      centerLng: params.centerLng,
      radiusKm: params.radiusKm,
      launchStatus: params.launchStatus,
      acceptingSignups: params.acceptingSignups,
      displayOrder: params.displayOrder,
      claimLabel: params.claimLabel,
      isPilot: params.isPilot ?? false,
      farePolicies: {
        create: {
          name: "Standard",
          serviceType: "RIDE",
          vehicleCategory: "CAR",
          baseFareCents: 1500,
          perKmCents: 900,
          perMinuteCents: 50,
          minimumCents: 2500,
          commissionBps: 1000,
        },
      },
      serviceOfferings: {
        create: [
          { serviceType: "RIDE", isLive: params.rideLive, label: "Ride" },
          { serviceType: "FOOD", isLive: false, label: "Food Delivery" },
          { serviceType: "PARCEL", isLive: false, label: "Parcel Delivery" },
        ],
      },
      vehiclePolicies: {
        create: [
          { serviceType: "RIDE", vehicleCategory: "CAR", isEnabled: params.rideLive, commissionBps: 1000 },
          { serviceType: "FOOD", vehicleCategory: "CAR", isEnabled: false },
          { serviceType: "FOOD", vehicleCategory: "SCOOTER", isEnabled: false },
          { serviceType: "PARCEL", vehicleCategory: "CAR", isEnabled: false },
          { serviceType: "PARCEL", vehicleCategory: "MOTORBIKE", isEnabled: false },
        ],
      },
    },
  });
}

async function createApprovedDriver(params: {
  communityId: string;
  adminId: string;
  email: string;
  phone: string;
  fullName: string;
  passwordHash: string;
  plateNumber: string;
  lat: number;
  lng: number;
  online?: boolean;
  avatarUrl?: string | null;
  bio?: string | null;
  rideClass?: "HATCHBACK" | "SEDAN" | "SEVEN_SEATER" | "LUXURY";
  make?: string;
  model?: string;
  colour?: string;
  year?: number;
}) {
  return prisma.user.create({
    data: {
      communityId: params.communityId,
      email: params.email,
      phone: params.phone,
      passwordHash: params.passwordHash,
      fullName: params.fullName,
      role: "DRIVER",
      emailVerified: true,
      avatarUrl: params.avatarUrl ?? null,
      driverProfile: {
        create: {
          communityId: params.communityId,
          status: "APPROVED",
          bio: params.bio ?? null,
          isOnline: params.online ?? true,
          approvedAt: new Date(),
          lastLat: params.lat,
          lastLng: params.lng,
          lastLocationAt: new Date(),
          vehicles: {
            create: {
              category: "CAR",
              rideClass: params.rideClass ?? "SEDAN",
              make: params.make ?? "Toyota",
              model: params.model ?? "Corolla",
              colour: params.colour ?? "White",
              plateNumber: params.plateNumber,
              year: params.year ?? 2018,
            },
          },
          wallet: { create: { availableCents: 0 } },
          documents: {
            create: (["LICENCE", "PDP", "ID", "VEHICLE_REG"] as const).map((type) => ({
              type,
              storagePath: `seed/${type.toLowerCase()}.pdf`,
              fileName: `${type.toLowerCase()}.pdf`,
              status: "APPROVED" as const,
              reviewedAt: new Date(),
              reviewedById: params.adminId,
            })),
          },
        },
      },
    },
  });
}

async function main() {
  await prisma.promotionRedemption.deleteMany();
  await prisma.promotion.deleteMany();
  await prisma.supportTicketMessage.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.tripMessage.deleteMany();
  await prisma.tripEvent.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.commission.deleteMany();
  await prisma.walletLedgerEntry.deleteMany();
  await prisma.withdrawalRequest.deleteMany();
  await prisma.dispatchOffer.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.tripRequest.deleteMany();
  await prisma.favouriteLocation.deleteMany();
  await prisma.trustedContact.deleteMany();
  await prisma.driverDocument.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.session.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.driverProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.farePolicy.deleteMany();
  await prisma.serviceVehiclePolicy.deleteMany();
  await prisma.serviceOffering.deleteMany();
  await prisma.communityLaunchCheck.deleteMany();
  await prisma.community.deleteMany();

  /** LIVE — Year-1-A theatre */
  const community = await createCommunityConfig({
    name: "Mitchells Plain",
    slug: "mitchells-plain",
    city: "Cape Town",
    centerLat: -34.0506,
    centerLng: 18.6181,
    radiusKm: 12,
    launchStatus: "LIVE",
    acceptingSignups: true,
    displayOrder: 1,
    claimLabel: "Live in Mitchells Plain",
    rideLive: true,
  });

  /** READY — next Cape Flats community config (X1); not live for Ride */
  const athlone = await createCommunityConfig({
    name: "Athlone",
    slug: "athlone",
    city: "Cape Town",
    centerLat: -33.9667,
    centerLng: 18.505,
    radiusKm: 8,
    launchStatus: "READY",
    acceptingSignups: false,
    displayOrder: 2,
    claimLabel: "Configured — not live yet",
    rideLive: false,
  });

  /** X2 — city-launch checklist rows (manual items). X3 clears Athlone then promotes. */
  const liveManualDone = ["SUPPLY_BEFORE_ADS", "VERIFICATION_PROCESS", "SUPPORT_CAPACITY", "CLAIMS_COPY_REVIEW"] as const;
  for (const itemKey of liveManualDone) {
    await prisma.communityLaunchCheck.create({
      data: { communityId: community.id, itemKey, status: "DONE" },
    });
  }
  for (const itemKey of liveManualDone) {
    await prisma.communityLaunchCheck.create({
      data: { communityId: athlone.id, itemKey, status: "DONE", note: "X3 founder-authorised pilot" },
    });
  }

  const passwordHash = await bcrypt.hash("Demo1234!", 12);
  const adminHash = await bcrypt.hash("AdminDemo2026!", 12);

  const admin = await prisma.user.create({
    data: {
      communityId: community.id,
      email: "admin@mitchellscab.co.za",
      phone: "+27820000001",
      passwordHash: adminHash,
      fullName: "MitchellsCAB Admin",
      role: "SUPER_ADMIN",
      emailVerified: true,
    },
  });

  const customerUser = await prisma.user.create({
    data: {
      communityId: community.id,
      email: "customer@mitchellscab.co.za",
      phone: "+27820000002",
      passwordHash,
      fullName: "Demo Customer",
      role: "CUSTOMER",
      emailVerified: true,
      customerProfile: {
        create: {
          emergencyName: "Family Contact",
          emergencyPhone: "+27820000099",
          trustedContacts: {
            create: [
              {
                name: "Family Contact",
                phone: "+27820000099",
                relation: "Family",
                notifyTrips: true,
                sortOrder: 0,
              },
            ],
          },
        },
      },
    },
    include: { customerProfile: true },
  });

  const driverUser = await createApprovedDriver({
    communityId: community.id,
    adminId: admin.id,
    email: "driver@mitchellscab.co.za",
    phone: "+27820000003",
    fullName: "Thabo Mokoena",
    passwordHash,
    plateNumber: "CA 482-919",
    lat: -34.048,
    lng: 18.62,
    avatarUrl: "/mock/driver-thabo.jpg",
    bio: "Mitchells Plain local · safe, on time, respectful rides for the community.",
    rideClass: "SEDAN",
    make: "Toyota",
    model: "Corolla",
    colour: "White",
    year: 2019,
  });

  /** X3 — Athlone pilot supply (≥3 approved drivers). */
  const athloneDrivers = [
    {
      email: "driver.athlone@mitchellscab.co.za",
      phone: "+27820000013",
      fullName: "Athlone Pilot Driver",
      plateNumber: "CA 200-001",
    },
    {
      email: "driver.athlone2@mitchellscab.co.za",
      phone: "+27820000014",
      fullName: "Athlone Pilot Driver 2",
      plateNumber: "CA 200-002",
    },
    {
      email: "driver.athlone3@mitchellscab.co.za",
      phone: "+27820000015",
      fullName: "Athlone Pilot Driver 3",
      plateNumber: "CA 200-003",
    },
  ];
  for (const d of athloneDrivers) {
    await createApprovedDriver({
      communityId: athlone.id,
      adminId: admin.id,
      email: d.email,
      phone: d.phone,
      fullName: d.fullName,
      passwordHash,
      plateNumber: d.plateNumber,
      lat: -33.9667,
      lng: 18.505,
      online: true,
    });
  }

  /** X3 — promote Athlone to LIVE pilot (checklist already DONE + supply met). */
  await prisma.community.update({
    where: { id: athlone.id },
    data: {
      launchStatus: "LIVE",
      acceptingSignups: true,
      claimLabel: "Live in Athlone (pilot)",
      isPilot: true,
    },
  });
  await prisma.serviceOffering.updateMany({
    where: { communityId: athlone.id, serviceType: "RIDE" },
    data: { isLive: true },
  });
  await prisma.serviceVehiclePolicy.updateMany({
    where: { communityId: athlone.id, serviceType: "RIDE", vehicleCategory: "CAR" },
    data: { isEnabled: true },
  });
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: "COMMUNITY_PROMOTE_PILOT",
      entityType: "Community",
      entityId: athlone.id,
      summary: "Promoted Athlone to LIVE (pilot) — X3 founder-authorised",
      metadata: { claimLabel: "Live in Athlone (pilot)", isPilot: true, package: "X3" },
    },
  });

  await prisma.user.create({
    data: {
      communityId: community.id,
      email: "dispatch@mitchellscab.co.za",
      passwordHash,
      fullName: "Demo Dispatcher",
      role: "DISPATCHER",
      emailVerified: true,
    },
  });

  await prisma.promotion.create({
    data: {
      communityId: community.id,
      code: "PLAIN10",
      description: "10% off your first ride",
      discountPercent: 10,
      maxUses: 1000,
    },
  });

  await prisma.promotion.create({
    data: {
      communityId: athlone.id,
      code: "ATHLONE10",
      description: "10% off Athlone pilot rides",
      discountPercent: 10,
      maxUses: 500,
    },
  });

  console.log("MitchellsCAB seed complete (X3 Athlone pilot LIVE)");
  console.log({
    live: [community.slug, `${athlone.slug} (pilot)`],
    admin: admin.email,
    customer: customerUser.email,
    driver: driverUser.email,
    athloneDriver: athloneDrivers[0]!.email,
    password: "Demo1234! / AdminDemo2026!",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
