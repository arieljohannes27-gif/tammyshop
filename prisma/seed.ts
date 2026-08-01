import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean cab tables (order matters)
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
  await prisma.community.deleteMany();

  const community = await prisma.community.create({
    data: {
      name: "Mitchells Plain",
      slug: "mitchells-plain",
      city: "Cape Town",
      province: "Western Cape",
      centerLat: -34.0506,
      centerLng: 18.6181,
      radiusKm: 12,
      farePolicies: {
        create: {
          name: "Standard",
          baseFareCents: 1500,
          perKmCents: 900,
          perMinuteCents: 50,
          minimumCents: 2500,
          commissionBps: 1000,
        },
      },
    },
  });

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
        },
      },
    },
    include: { customerProfile: true },
  });

  const driverUser = await prisma.user.create({
    data: {
      communityId: community.id,
      email: "driver@mitchellscab.co.za",
      phone: "+27820000003",
      passwordHash,
      fullName: "Demo Driver",
      role: "DRIVER",
      emailVerified: true,
      driverProfile: {
        create: {
          communityId: community.id,
          status: "APPROVED",
          isOnline: true,
          approvedAt: new Date(),
          lastLat: -34.048,
          lastLng: 18.62,
          lastLocationAt: new Date(),
          vehicles: {
            create: {
              make: "Toyota",
              model: "Corolla",
              colour: "White",
              plateNumber: "CA 123-456",
              year: 2018,
            },
          },
          wallet: { create: { availableCents: 0 } },
          documents: {
            create: [
              {
                type: "LICENCE",
                storagePath: "seed/licence.pdf",
                fileName: "licence.pdf",
                status: "APPROVED",
                reviewedAt: new Date(),
                reviewedById: admin.id,
              },
              {
                type: "PDP",
                storagePath: "seed/pdp.pdf",
                fileName: "pdp.pdf",
                status: "APPROVED",
                reviewedAt: new Date(),
                reviewedById: admin.id,
              },
            ],
          },
        },
      },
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

  console.log("MitchellsCAB seed complete");
  console.log({
    community: community.slug,
    admin: admin.email,
    customer: customerUser.email,
    driver: driverUser.email,
    password: "Demo1234! / AdminDemo2026!",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
