import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await requireRole("CUSTOMER");
    const customer = await prisma.customerProfile.findUnique({
      where: { userId: session.userId },
      include: { favouriteLocations: { orderBy: { createdAt: "desc" } } },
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
        label: z.string().min(1),
        address: z.string().min(2),
        lat: z.number(),
        lng: z.number(),
      })
      .parse(await req.json());
    const fav = await prisma.favouriteLocation.create({
      data: { customerId: customer.id, ...body },
    });
    return NextResponse.json({ favourite: fav }, { status: 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
