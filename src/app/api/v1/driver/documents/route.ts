import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: { documents: { orderBy: { createdAt: "desc" } }, vehicles: true },
    });
    return NextResponse.json({ driver });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "No profile" }, { status: 400 });

    const body = z
      .object({
        type: z.enum(["LICENCE", "PDP", "ID", "VEHICLE_REG", "VEHICLE_PHOTO"]),
        fileName: z.string().min(1),
        storagePath: z.string().min(1),
        // optional vehicle create
        vehicle: z
          .object({
            make: z.string(),
            model: z.string(),
            colour: z.string(),
            plateNumber: z.string(),
            year: z.number().optional(),
          })
          .optional(),
      })
      .parse(await req.json());

    const doc = await prisma.driverDocument.create({
      data: {
        driverId: driver.id,
        type: body.type,
        fileName: body.fileName,
        storagePath: body.storagePath,
        status: "PENDING",
      },
    });

    if (body.vehicle) {
      await prisma.vehicle.create({
        data: { driverId: driver.id, ...body.vehicle },
      });
    }

    if (driver.status === "REJECTED") {
      await prisma.driverProfile.update({
        where: { id: driver.id },
        data: { status: "PENDING", rejectionReason: null },
      });
    }

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
