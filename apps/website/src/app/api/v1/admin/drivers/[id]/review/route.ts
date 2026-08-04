import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { missingRequiredDocTypes } from "@/lib/trust";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    const session = await requireAdmin();
    const { id } = await ctx.params;
    const body = z
      .object({
        action: z.enum(["approve", "reject", "suspend"]),
        reason: z.string().optional(),
      })
      .parse(await req.json());

    if (body.action === "approve") {
      const full = await prisma.driverProfile.findUnique({
        where: { id },
        include: { documents: true, vehicles: { where: { isActive: true } } },
      });
      if (!full) return NextResponse.json({ error: "Not found" }, { status: 404 });

      const presentTypes = [...new Set(full.documents.map((d) => d.type))];
      const missing = missingRequiredDocTypes(presentTypes);
      if (missing.length) {
        return NextResponse.json(
          {
            error: `Cannot approve — missing documents: ${missing.join(", ")}`,
            missing,
          },
          { status: 400 },
        );
      }
      if (!full.vehicles.length) {
        return NextResponse.json(
          { error: "Cannot approve — driver has no active vehicle" },
          { status: 400 },
        );
      }
    }

    if (body.action === "reject" && !body.reason?.trim()) {
      return NextResponse.json({ error: "Rejection reason required" }, { status: 400 });
    }

    const status =
      body.action === "approve" ? "APPROVED" : body.action === "reject" ? "REJECTED" : "SUSPENDED";

    const driver = await prisma.driverProfile.update({
      where: { id },
      data: {
        status,
        rejectionReason: body.reason,
        approvedAt: body.action === "approve" ? new Date() : undefined,
        isOnline: body.action === "approve" ? undefined : false,
      },
    });

    await prisma.driverDocument.updateMany({
      where: { driverId: id, status: "PENDING" },
      data:
        body.action === "approve"
          ? { status: "APPROVED", reviewedAt: new Date(), reviewedById: session.userId }
          : body.action === "reject"
            ? {
                status: "REJECTED",
                reviewedAt: new Date(),
                reviewedById: session.userId,
                reviewNote: body.reason,
              }
            : {},
    });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: body.action.toUpperCase(),
        entityType: "driver",
        entityId: id,
        summary: `${body.action} driver ${id}`,
      },
    });

    return NextResponse.json({ driver });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
