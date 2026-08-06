import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rideClassOption } from "@mitchellscab/types";

const vehicleSchema = z.object({
  make: z.string().trim().min(1).max(40).optional(),
  model: z.string().trim().min(1).max(40).optional(),
  colour: z.string().trim().min(1).max(30).optional(),
  plateNumber: z.string().trim().min(2).max(20).optional(),
  year: z.number().int().min(1980).max(2100).optional().nullable(),
  rideClass: z.enum(["HATCHBACK", "SEDAN", "SEVEN_SEATER", "LUXURY"]).optional(),
});

const patchSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^[+0-9\s()-]+$/, "Enter a valid phone number")
    .optional()
    .nullable(),
  bio: z.string().trim().max(280).optional().nullable(),
  vehicle: vehicleSchema.optional(),
});

function statusLabel(status: string) {
  switch (status) {
    case "APPROVED":
      return { label: "Approved", detail: "Ready to go online and earn" };
    case "PENDING":
      return { label: "Pending review", detail: "Finish documents, then wait for admin" };
    case "REJECTED":
      return { label: "Needs changes", detail: "Update documents and resubmit" };
    case "SUSPENDED":
      return { label: "Suspended", detail: "Contact support" };
    default:
      return { label: status, detail: null as string | null };
  }
}

async function loadProfile(userId: string) {
  const driver = await prisma.driverProfile.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          avatarUrl: true,
        },
      },
      community: { select: { id: true, name: true, slug: true } },
      vehicles: { where: { isActive: true }, orderBy: { createdAt: "desc" }, take: 1 },
      badges: { orderBy: { earnedAt: "desc" } },
    },
  });
  if (!driver) return null;

  const vehicle = driver.vehicles[0] || null;
  const status = statusLabel(driver.status);

  return {
    driver: {
      id: driver.id,
      status: driver.status,
      statusLabel: status.label,
      statusDetail: status.detail,
      rejectionReason: driver.rejectionReason,
      bio: driver.bio,
      isOnline: driver.isOnline,
      ratingAvg: driver.ratingAvg,
      ratingCount: driver.ratingCount,
      approvedAt: driver.approvedAt,
      community: driver.community,
      badges: driver.badges.map((b) => ({
        id: b.badgeId,
        label: b.label,
        earnedAt: b.earnedAt,
      })),
    },
    user: driver.user,
    vehicle: vehicle
      ? {
          id: vehicle.id,
          make: vehicle.make,
          model: vehicle.model,
          colour: vehicle.colour,
          plateNumber: vehicle.plateNumber,
          year: vehicle.year,
          rideClass: vehicle.rideClass,
          rideClassLabel: rideClassOption(vehicle.rideClass).label,
          isActive: vehicle.isActive,
          photoUrl: vehicle.photoUrl,
          category: vehicle.category,
        }
      : null,
    hasVehicle: Boolean(vehicle),
  };
}

/** D1 — full driver identity for Settings / Expo. */
export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const profile = await loadProfile(session.userId);
    if (!profile) return NextResponse.json({ error: "No driver profile" }, { status: 400 });
    return NextResponse.json(profile);
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireRole("DRIVER");
    const body = patchSchema.parse(await req.json());

    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: { vehicles: { where: { isActive: true }, orderBy: { createdAt: "desc" }, take: 1 } },
    });
    if (!driver) return NextResponse.json({ error: "No driver profile" }, { status: 400 });

    if (body.phone) {
      const phone = body.phone.replace(/\s+/g, " ").trim();
      const clash = await prisma.user.findFirst({
        where: { phone, NOT: { id: session.userId } },
        select: { id: true },
      });
      if (clash) {
        return NextResponse.json({ error: "That phone number is already in use" }, { status: 409 });
      }
      body.phone = phone;
    }

    await prisma.$transaction(async (tx) => {
      if (body.fullName !== undefined || body.phone !== undefined) {
        await tx.user.update({
          where: { id: session.userId },
          data: {
            ...(body.fullName !== undefined ? { fullName: body.fullName } : {}),
            ...(body.phone !== undefined ? { phone: body.phone } : {}),
          },
        });
      }

      if (body.bio !== undefined) {
        await tx.driverProfile.update({
          where: { id: driver.id },
          data: { bio: body.bio?.trim() ? body.bio.trim() : null },
        });
      }

      if (body.vehicle) {
        const v = body.vehicle;
        const existing = driver.vehicles[0];
        if (existing) {
          await tx.vehicle.update({
            where: { id: existing.id },
            data: {
              ...(v.make !== undefined ? { make: v.make } : {}),
              ...(v.model !== undefined ? { model: v.model } : {}),
              ...(v.colour !== undefined ? { colour: v.colour } : {}),
              ...(v.plateNumber !== undefined ? { plateNumber: v.plateNumber.toUpperCase() } : {}),
              ...(v.year !== undefined ? { year: v.year } : {}),
              ...(v.rideClass !== undefined ? { rideClass: v.rideClass } : {}),
            },
          });
        } else if (v.make && v.model && v.colour && v.plateNumber) {
          await tx.vehicle.create({
            data: {
              driverId: driver.id,
              category: "CAR",
              make: v.make,
              model: v.model,
              colour: v.colour,
              plateNumber: v.plateNumber.toUpperCase(),
              year: v.year ?? undefined,
              rideClass: v.rideClass ?? "SEDAN",
            },
          });
        }
      }
    });

    const profile = await loadProfile(session.userId);
    return NextResponse.json(profile);
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0]?.message || "Invalid input" }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

/** Avatar upload (profile photo riders see). */
export async function POST(req: Request) {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "No driver profile" }, { status: 400 });

    const form = await req.formData();
    const file = form.get("avatar");
    if (!(file instanceof File) || file.size < 1) {
      return NextResponse.json({ error: "Choose a photo to upload" }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Photo too large (max 5MB)" }, { status: 400 });
    }
    const type = file.type || "";
    if (!type.startsWith("image/")) {
      return NextResponse.json({ error: "Upload an image file" }, { status: 400 });
    }

    const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
    const dir = path.join(process.cwd(), "public", "uploads", "drivers", driver.id);
    await mkdir(dir, { recursive: true });
    const stored = `avatar-${Date.now()}.${ext}`;
    await writeFile(path.join(dir, stored), Buffer.from(await file.arrayBuffer()));
    const avatarUrl = `/uploads/drivers/${driver.id}/${stored}`;

    await prisma.user.update({
      where: { id: session.userId },
      data: { avatarUrl },
    });

    const profile = await loadProfile(session.userId);
    return NextResponse.json(profile);
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    console.error(e);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
