import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();
    const promotions = await prisma.promotion.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ promotions });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = z
      .object({
        communityId: z.string().uuid(),
        code: z.string().min(2),
        description: z.string().optional(),
        discountPercent: z.number().optional(),
        discountCents: z.number().int().optional(),
        maxUses: z.number().int().optional(),
      })
      .parse(await req.json());
    const promotion = await prisma.promotion.create({ data: body });
    return NextResponse.json({ promotion }, { status: 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
