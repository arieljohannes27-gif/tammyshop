import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { missingRequiredDocTypes, REQUIRED_DRIVER_DOC_TYPES } from "@/lib/trust";

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: { documents: { orderBy: { createdAt: "desc" } }, vehicles: true },
    });
    if (!driver) return NextResponse.json({ error: "No profile" }, { status: 400 });

    const latestByType: Record<string, (typeof driver.documents)[number]> = {};
    for (const doc of driver.documents) {
      if (!latestByType[doc.type]) latestByType[doc.type] = doc;
    }

    const checklist = REQUIRED_DRIVER_DOC_TYPES.map((type) => ({
      type,
      status: latestByType[type]?.status || "MISSING",
      fileName: latestByType[type]?.fileName || null,
    }));

    const presentTypes = Object.keys(latestByType);
    const missing = missingRequiredDocTypes(presentTypes);
    const hasVehicle = driver.vehicles.length > 0;

    return NextResponse.json({
      driver,
      checklist,
      readyForReview: missing.length === 0 && hasVehicle,
      hasVehicle,
      missing,
    });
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

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const type = String(form.get("type") || "");
      const file = form.get("file");
      if (!["LICENCE", "PDP", "ID", "VEHICLE_REG", "VEHICLE_PHOTO"].includes(type)) {
        return NextResponse.json({ error: "Invalid document type" }, { status: 400 });
      }
      if (!(file instanceof File) || file.size < 1) {
        return NextResponse.json({ error: "Choose a file to upload" }, { status: 400 });
      }
      if (file.size > 8 * 1024 * 1024) {
        return NextResponse.json({ error: "File too large (max 8MB)" }, { status: 400 });
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
      const dir = path.join(process.cwd(), "public", "uploads", "drivers", driver.id);
      await mkdir(dir, { recursive: true });
      const stored = `${Date.now()}-${safeName}`;
      const fullPath = path.join(dir, stored);
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(fullPath, buffer);
      const storagePath = `/uploads/drivers/${driver.id}/${stored}`;

      const make = String(form.get("make") || "").trim();
      const model = String(form.get("model") || "").trim();
      const colour = String(form.get("colour") || "").trim();
      const plateNumber = String(form.get("plateNumber") || "").trim();
      const rideClassRaw = String(form.get("rideClass") || "SEDAN").trim().toUpperCase();
      const rideClass = ["HATCHBACK", "SEDAN", "SEVEN_SEATER", "LUXURY"].includes(rideClassRaw)
        ? (rideClassRaw as "HATCHBACK" | "SEDAN" | "SEVEN_SEATER" | "LUXURY")
        : "SEDAN";

      const doc = await prisma.driverDocument.create({
        data: {
          driverId: driver.id,
          type: type as "LICENCE" | "PDP" | "ID" | "VEHICLE_REG" | "VEHICLE_PHOTO",
          fileName: safeName,
          storagePath,
          status: "PENDING",
        },
      });

      if ((type === "VEHICLE_REG" || type === "VEHICLE_PHOTO") && make && model && colour && plateNumber) {
        await prisma.vehicle.create({
          data: { driverId: driver.id, make, model, colour, plateNumber, rideClass, category: "CAR" },
        });
      }

      if (driver.status === "REJECTED") {
        await prisma.driverProfile.update({
          where: { id: driver.id },
          data: { status: "PENDING", rejectionReason: null },
        });
      }

      return NextResponse.json({ document: doc, storagePath }, { status: 201 });
    }

    // Legacy JSON path (filename only) — still accepted but marked as metadata-only
    const body = z
      .object({
        type: z.enum(["LICENCE", "PDP", "ID", "VEHICLE_REG", "VEHICLE_PHOTO"]),
        fileName: z.string().min(1),
        storagePath: z.string().min(1),
        vehicle: z
          .object({
            make: z.string(),
            model: z.string(),
            colour: z.string(),
            plateNumber: z.string(),
            year: z.number().optional(),
            rideClass: z.enum(["HATCHBACK", "SEDAN", "SEVEN_SEATER", "LUXURY"]).optional(),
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
        data: {
          driverId: driver.id,
          make: body.vehicle.make,
          model: body.vehicle.model,
          colour: body.vehicle.colour,
          plateNumber: body.vehicle.plateNumber,
          year: body.vehicle.year,
          rideClass: body.vehicle.rideClass ?? "SEDAN",
          category: "CAR",
        },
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
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
