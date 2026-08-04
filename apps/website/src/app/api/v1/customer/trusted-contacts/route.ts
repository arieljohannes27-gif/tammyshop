import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isFeatureEnabled } from "@mitchellscab/config";

const contactSchema = z.object({
  name: z.string().min(1).max(80),
  phone: z.string().min(7).max(32),
  relation: z.string().max(40).optional().nullable(),
  notifyTrips: z.boolean().optional().default(true),
});

const putSchema = z.object({
  contacts: z.array(contactSchema).min(1).max(5),
});

async function ensureMigratedFromEmergency(customerId: string) {
  const existing = await prisma.trustedContact.count({ where: { customerId } });
  if (existing > 0) return;
  const profile = await prisma.customerProfile.findUnique({ where: { id: customerId } });
  if (profile?.emergencyPhone) {
    await prisma.trustedContact.create({
      data: {
        customerId,
        name: profile.emergencyName || "Trusted contact",
        phone: profile.emergencyPhone,
        relation: "Emergency",
        notifyTrips: true,
        sortOrder: 0,
      },
    });
  }
}

export async function GET() {
  try {
    const session = await requireRole("CUSTOMER");
    if (!isFeatureEnabled("SAFEJOURNEY")) {
      return NextResponse.json({ error: "SafeJourney is not enabled" }, { status: 404 });
    }
    const profile = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
    if (!profile) return NextResponse.json({ error: "Profile missing" }, { status: 400 });

    await ensureMigratedFromEmergency(profile.id);

    const contacts = await prisma.trustedContact.findMany({
      where: { customerId: profile.id },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({
      product: "SafeJourney",
      contacts,
      disclaimer:
        "MitchellsCAB helps you share trips and reach people you trust. We are not an emergency response service — call 10111 if you need police.",
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

/** Replace trusted contact list (1–5). First contact mirrors legacy emergency fields. */
export async function PUT(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    if (!isFeatureEnabled("SAFEJOURNEY")) {
      return NextResponse.json({ error: "SafeJourney is not enabled" }, { status: 404 });
    }
    const body = putSchema.parse(await req.json());
    const profile = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
    if (!profile) return NextResponse.json({ error: "Profile missing" }, { status: 400 });

    const contacts = await prisma.$transaction(async (tx) => {
      await tx.trustedContact.deleteMany({ where: { customerId: profile.id } });
      const created = [];
      for (let i = 0; i < body.contacts.length; i++) {
        const c = body.contacts[i]!;
        created.push(
          await tx.trustedContact.create({
            data: {
              customerId: profile.id,
              name: c.name.trim(),
              phone: c.phone.trim(),
              relation: c.relation?.trim() || null,
              notifyTrips: c.notifyTrips ?? true,
              sortOrder: i,
            },
          }),
        );
      }
      const primary = created[0]!;
      await tx.customerProfile.update({
        where: { id: profile.id },
        data: {
          emergencyName: primary.name,
          emergencyPhone: primary.phone,
        },
      });
      return created;
    });

    return NextResponse.json({ product: "SafeJourney", contacts });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0]?.message || "Invalid contacts" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
