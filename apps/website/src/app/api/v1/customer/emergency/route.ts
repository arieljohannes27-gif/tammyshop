import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Legacy single contact — keeps call button working; prefers primary TrustedContact. */
export async function GET() {
  try {
    const session = await requireRole("CUSTOMER");
    const profile = await prisma.customerProfile.findUnique({
      where: { userId: session.userId },
      include: { trustedContacts: { orderBy: { sortOrder: "asc" }, take: 1 } },
    });
    const primary = profile?.trustedContacts[0];
    return NextResponse.json({
      emergency: {
        name: primary?.name || profile?.emergencyName || null,
        phone: primary?.phone || profile?.emergencyPhone || null,
      },
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    const body = z
      .object({ emergencyName: z.string().min(1), emergencyPhone: z.string().min(7) })
      .parse(await req.json());

    const profile = await prisma.customerProfile.findUnique({
      where: { userId: session.userId },
      include: { trustedContacts: { orderBy: { sortOrder: "asc" } } },
    });
    if (!profile) return NextResponse.json({ error: "Profile missing" }, { status: 400 });

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.customerProfile.update({
        where: { id: profile.id },
        data: body,
      });
      const first = profile.trustedContacts[0];
      if (first) {
        await tx.trustedContact.update({
          where: { id: first.id },
          data: { name: body.emergencyName, phone: body.emergencyPhone },
        });
      } else {
        await tx.trustedContact.create({
          data: {
            customerId: profile.id,
            name: body.emergencyName,
            phone: body.emergencyPhone,
            relation: "Emergency",
            notifyTrips: true,
            sortOrder: 0,
          },
        });
      }
      return p;
    });

    return NextResponse.json({
      profile: updated,
      emergency: { name: updated.emergencyName, phone: updated.emergencyPhone },
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
