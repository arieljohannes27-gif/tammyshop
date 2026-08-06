import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const kindSchema = z.enum(["HOME", "WORK", "SCHOOL", "CUSTOM"]);

export async function GET() {
  try {
    const session = await requireRole("CUSTOMER");
    const customer = await prisma.customerProfile.findUnique({
      where: { userId: session.userId },
      include: { favouriteLocations: { orderBy: { updatedAt: "desc" } } },
    });
    return NextResponse.json({ favourites: customer?.favouriteLocations || [] });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    const customer = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
    if (!customer) return NextResponse.json({ error: "No profile" }, { status: 400 });
    const body = z
      .object({
        label: z.string().min(1).max(80),
        kind: kindSchema.optional().default("CUSTOM"),
        address: z.string().min(2),
        lat: z.number(),
        lng: z.number(),
      })
      .parse(await req.json());

    const kind = body.kind;
    const label =
      kind === "HOME" ? "Home" : kind === "WORK" ? "Work" : kind === "SCHOOL" ? "School" : body.label;

    if (kind === "HOME" || kind === "WORK" || kind === "SCHOOL") {
      const existing = await prisma.favouriteLocation.findFirst({
        where: { customerId: customer.id, kind },
      });
      const fav = existing
        ? await prisma.favouriteLocation.update({
            where: { id: existing.id },
            data: { label, address: body.address, lat: body.lat, lng: body.lng },
          })
        : await prisma.favouriteLocation.create({
            data: {
              customerId: customer.id,
              kind,
              label,
              address: body.address,
              lat: body.lat,
              lng: body.lng,
            },
          });
      return NextResponse.json({ favourite: fav }, { status: existing ? 200 : 201 });
    }

    const fav = await prisma.favouriteLocation.create({
      data: {
        customerId: customer.id,
        kind: "CUSTOM",
        label,
        address: body.address,
        lat: body.lat,
        lng: body.lng,
      },
    });
    return NextResponse.json({ favourite: fav }, { status: 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
