import { NextResponse } from "next/server";
import { authErrorResponse, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();
    const drivers = await prisma.driverProfile.findMany({
      include: {
        user: true,
        vehicles: true,
        documents: true,
        wallet: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ drivers });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
