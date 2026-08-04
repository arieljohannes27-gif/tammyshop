import { NextResponse } from "next/server";
import { listLiveCommunities, listUpcomingCommunities, getLiveCoverageLine } from "@mitchellscab/community";

/** Public catalogue — LIVE communities for booking + upcoming (READY/PLANNED) for honesty. */
export async function GET() {
  const [communities, upcoming, coverageLine] = await Promise.all([
    listLiveCommunities(),
    listUpcomingCommunities(),
    getLiveCoverageLine(),
  ]);
  return NextResponse.json({
    communities: communities.filter((c) => c.rideLive),
    upcoming,
    coverageLine,
  });
}
