import { prisma } from "@mitchellscab/database";
import { getCommunityCatalogue } from "@mitchellscab/journey";
import { haversineMeters } from "@mitchellscab/maps";
import type { Community, CommunityLaunchStatus } from "@prisma/client";

export const DEFAULT_COMMUNITY_SLUG = "mitchells-plain";

export type CommunityPublic = {
  id: string;
  name: string;
  slug: string;
  city: string;
  province: string;
  launchStatus: CommunityLaunchStatus;
  acceptingSignups: boolean;
  claimLabel: string | null;
  isPilot: boolean;
  centerLat: number;
  centerLng: number;
  radiusKm: number;
  timezone: string;
};

export type CommunityWithCatalogue = CommunityPublic & {
  services: Awaited<ReturnType<typeof getCommunityCatalogue>>;
  rideLive: boolean;
};

function toPublic(c: Community): CommunityPublic {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    city: c.city,
    province: c.province,
    launchStatus: c.launchStatus,
    acceptingSignups: c.acceptingSignups,
    claimLabel: c.claimLabel,
    isPilot: c.isPilot,
    centerLat: c.centerLat,
    centerLng: c.centerLng,
    radiusKm: c.radiusKm,
    timezone: c.timezone,
  };
}

export async function getCommunityById(id: string) {
  return prisma.community.findUnique({ where: { id } });
}

export async function getCommunityBySlug(slug: string) {
  return prisma.community.findUnique({ where: { slug } });
}

export async function getDefaultCommunity() {
  const bySlug = await getCommunityBySlug(DEFAULT_COMMUNITY_SLUG);
  if (bySlug?.isActive) return bySlug;
  return prisma.community.findFirst({
    where: { isActive: true, launchStatus: "LIVE" },
    orderBy: { displayOrder: "asc" },
  });
}

/** Communities open for public Ride booking. */
export async function listLiveCommunities(): Promise<CommunityWithCatalogue[]> {
  const rows = await prisma.community.findMany({
    where: { isActive: true, launchStatus: "LIVE" },
    orderBy: { displayOrder: "asc" },
  });
  return Promise.all(
    rows.map(async (c) => {
      const services = await getCommunityCatalogue(c.id);
      const ride = services.find((s) => s.serviceType === "RIDE");
      return {
        ...toPublic(c),
        services,
        rideLive: Boolean(ride?.isLive),
      };
    }),
  );
}

/** Configured-but-not-live areas (X1 next community). */
export async function listUpcomingCommunities(): Promise<CommunityPublic[]> {
  const rows = await prisma.community.findMany({
    where: { isActive: true, launchStatus: { in: ["READY", "PLANNED"] } },
    orderBy: { displayOrder: "asc" },
  });
  return rows.map(toPublic);
}

/** Admin / ops — all communities. */
export async function listAllCommunities() {
  return prisma.community.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] });
}

export async function assertCommunityAcceptsSignups(communityId: string) {
  const c = await getCommunityById(communityId);
  if (!c || !c.isActive) throw new Error("COMMUNITY_UNAVAILABLE");
  if (!c.acceptingSignups) throw new Error("COMMUNITY_NOT_ACCEPTING_SIGNUPS");
  return c;
}

export async function assertCommunityLiveForRide(communityId: string) {
  const c = await getCommunityById(communityId);
  if (!c || !c.isActive || c.launchStatus !== "LIVE") throw new Error("COMMUNITY_NOT_LIVE");
  return c;
}

/** Soft geofence — pickup should be within community radius. */
export function isPointInCommunity(
  community: { centerLat: number; centerLng: number; radiusKm: number },
  point: { lat: number; lng: number },
) {
  const meters = haversineMeters(
    { lat: community.centerLat, lng: community.centerLng },
    point,
  );
  return meters <= community.radiusKm * 1000;
}

export function assertPickupInCommunity(
  community: { name: string; centerLat: number; centerLng: number; radiusKm: number },
  pickup: { lat: number; lng: number },
) {
  if (!isPointInCommunity(community, pickup)) {
    throw new Error(`PICKUP_OUTSIDE_COMMUNITY:${community.name}`);
  }
}

export type { Community, CommunityLaunchStatus };
export * from "./launch";
