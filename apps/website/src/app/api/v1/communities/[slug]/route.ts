import { NextResponse } from "next/server";
import { getCommunityBySlug, listLiveCommunities } from "@mitchellscab/community";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const row = await getCommunityBySlug(slug);
  if (!row || !row.isActive) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (row.launchStatus === "LIVE") {
    const live = await listLiveCommunities();
    const match = live.find((c) => c.slug === slug);
    if (match) return NextResponse.json({ community: match });
  }

  return NextResponse.json({
    community: {
      id: row.id,
      name: row.name,
      slug: row.slug,
      city: row.city,
      province: row.province,
      launchStatus: row.launchStatus,
      acceptingSignups: row.acceptingSignups,
      claimLabel: row.claimLabel,
      isPilot: row.isPilot,
      centerLat: row.centerLat,
      centerLng: row.centerLng,
      radiusKm: row.radiusKm,
      timezone: row.timezone,
      rideLive: false,
      services: [],
    },
  });
}
