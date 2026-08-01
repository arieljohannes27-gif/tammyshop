import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const communities = await prisma.community.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      city: true,
      centerLat: true,
      centerLng: true,
      radiusKm: true,
    },
  });
  return NextResponse.json({ communities });
}
