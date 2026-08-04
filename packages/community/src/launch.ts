import { prisma } from "@mitchellscab/database";
import type { LaunchCheckStatus } from "@prisma/client";

async function getCommunityById(id: string) {
  return prisma.community.findUnique({ where: { id } });
}

/** Minimum approved drivers before READY → LIVE (Company OS: supply before demand). */
export const MIN_APPROVED_DRIVERS_TO_LIVE = 3;

/** Soft cap on open support tickets before ops should pause expansion. */
export const MAX_OPEN_TICKETS_SOFT = 25;

export type LaunchCategory = "config" | "supply" | "verification" | "support" | "claims";

export type LaunchItemDef = {
  key: string;
  category: LaunchCategory;
  label: string;
  description: string;
  /** auto = computed from DB; manual = ops marks DONE/WAIVED */
  mode: "auto" | "manual";
  required: boolean;
};

/**
 * X2 city-launch checklist — Company OS non-negotiables:
 * supply before ads · ops before map paint · honest claims.
 */
export const LAUNCH_CHECKLIST: LaunchItemDef[] = [
  {
    key: "CONFIG_GEO",
    category: "config",
    label: "Service area geo set",
    description: "Centre coordinates and radius configured",
    mode: "auto",
    required: true,
  },
  {
    key: "CONFIG_FARE",
    category: "config",
    label: "Ride fare policy",
    description: "At least one RIDE fare policy exists",
    mode: "auto",
    required: true,
  },
  {
    key: "CONFIG_RIDE_OFFERING",
    category: "config",
    label: "Ride service offering",
    description: "RIDE catalogue row exists for this community",
    mode: "auto",
    required: true,
  },
  {
    key: "SUPPLY_APPROVED_DRIVERS",
    category: "supply",
    label: `≥ ${MIN_APPROVED_DRIVERS_TO_LIVE} approved drivers`,
    description: "Verified supply before public Ride goes live",
    mode: "auto",
    required: true,
  },
  {
    key: "SUPPLY_BEFORE_ADS",
    category: "supply",
    label: "Supply before demand ads",
    description: "Ops confirms driver supply before heavy rider marketing",
    mode: "manual",
    required: true,
  },
  {
    key: "VERIFICATION_BACKLOG",
    category: "verification",
    label: "Verification backlog manageable",
    description: "Pending drivers are not drowning the review queue",
    mode: "auto",
    required: false,
  },
  {
    key: "VERIFICATION_PROCESS",
    category: "verification",
    label: "Doc review process staffed",
    description: "Someone can approve LICENCE / PDP / ID / VEHICLE_REG",
    mode: "manual",
    required: true,
  },
  {
    key: "SUPPORT_CAPACITY",
    category: "support",
    label: "Support capacity ready",
    description: "Support / escalation path covers this community",
    mode: "manual",
    required: true,
  },
  {
    key: "SUPPORT_QUEUE",
    category: "support",
    label: "Support queue healthy",
    description: `Open tickets for this community under ${MAX_OPEN_TICKETS_SOFT}`,
    mode: "auto",
    required: false,
  },
  {
    key: "CLAIMS_LABEL",
    category: "claims",
    label: "Claim label matches status",
    description: "claimLabel honest vs LIVE / READY (G1)",
    mode: "auto",
    required: true,
  },
  {
    key: "CLAIMS_COPY_REVIEW",
    category: "claims",
    label: "Marketing copy reviewed",
    description: "Public pages do not claim this area live before promote",
    mode: "manual",
    required: true,
  },
];

export type CommunityMetrics = {
  approvedDrivers: number;
  pendingDrivers: number;
  onlineDrivers: number;
  openTickets: number;
  activeTrips: number;
  completedTrips: number;
  hasFarePolicy: boolean;
  hasRideOffering: boolean;
  rideIsLive: boolean;
};

export type LaunchCheckItem = LaunchItemDef & {
  status: LaunchCheckStatus;
  pass: boolean;
  detail: string;
  note: string | null;
  updatedAt: string | null;
};

export type LaunchReadiness = {
  communityId: string;
  name: string;
  slug: string;
  launchStatus: string;
  acceptingSignups: boolean;
  claimLabel: string | null;
  isPilot: boolean;
  metrics: CommunityMetrics;
  checks: LaunchCheckItem[];
  requiredRemaining: number;
  readyToPromote: boolean;
  coverageLine: string;
};

function claimLabelHonest(
  launchStatus: string,
  claimLabel: string | null,
  name: string,
): { pass: boolean; detail: string } {
  if (!claimLabel?.trim()) {
    return { pass: false, detail: "claimLabel is empty" };
  }
  const lower = claimLabel.toLowerCase();
  if (launchStatus === "LIVE") {
    const ok = lower.includes("live") && !lower.includes("not live");
    return {
      pass: ok,
      detail: ok ? claimLabel : `LIVE communities need an honest “Live in …” claim (got: ${claimLabel})`,
    };
  }
  const falselyLive = lower.includes("live") && !lower.includes("not live") && !lower.includes("configured");
  if (falselyLive) {
    return { pass: false, detail: `Non-LIVE claim must not imply live Ride (got: ${claimLabel})` };
  }
  return { pass: true, detail: claimLabel || name };
}

export async function getCommunityMetrics(communityId: string): Promise<CommunityMetrics> {
  const [
    approvedDrivers,
    pendingDrivers,
    onlineDrivers,
    openTickets,
    activeTrips,
    completedTrips,
    fareCount,
    rideOffering,
  ] = await Promise.all([
    prisma.driverProfile.count({ where: { communityId, status: "APPROVED" } }),
    prisma.driverProfile.count({ where: { communityId, status: "PENDING" } }),
    prisma.driverProfile.count({ where: { communityId, status: "APPROVED", isOnline: true } }),
    prisma.supportTicket.count({
      where: { communityId, status: { in: ["OPEN", "IN_PROGRESS"] } },
    }),
    prisma.trip.count({
      where: {
        communityId,
        status: {
          in: ["SEARCHING", "ACCEPTED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED", "IN_PROGRESS"],
        },
      },
    }),
    prisma.trip.count({ where: { communityId, status: { in: ["PAID", "RATED", "COMPLETED"] } } }),
    prisma.farePolicy.count({ where: { communityId, serviceType: "RIDE" } }),
    prisma.serviceOffering.findUnique({
      where: { communityId_serviceType: { communityId, serviceType: "RIDE" } },
    }),
  ]);

  return {
    approvedDrivers,
    pendingDrivers,
    onlineDrivers,
    openTickets,
    activeTrips,
    completedTrips,
    hasFarePolicy: fareCount > 0,
    hasRideOffering: Boolean(rideOffering),
    rideIsLive: Boolean(rideOffering?.isLive),
  };
}

function evaluateAuto(
  key: string,
  community: { launchStatus: string; claimLabel: string | null; name: string; radiusKm: number },
  metrics: CommunityMetrics,
): { pass: boolean; detail: string } {
  switch (key) {
    case "CONFIG_GEO":
      return {
        pass: community.radiusKm > 0,
        detail: `Radius ${community.radiusKm} km`,
      };
    case "CONFIG_FARE":
      return {
        pass: metrics.hasFarePolicy,
        detail: metrics.hasFarePolicy ? "RIDE fare policy present" : "Missing RIDE fare policy",
      };
    case "CONFIG_RIDE_OFFERING":
      return {
        pass: metrics.hasRideOffering,
        detail: metrics.hasRideOffering
          ? `RIDE offering (isLive=${metrics.rideIsLive})`
          : "Missing RIDE service offering",
      };
    case "SUPPLY_APPROVED_DRIVERS":
      return {
        pass: metrics.approvedDrivers >= MIN_APPROVED_DRIVERS_TO_LIVE,
        detail: `${metrics.approvedDrivers} approved (need ${MIN_APPROVED_DRIVERS_TO_LIVE})`,
      };
    case "VERIFICATION_BACKLOG": {
      const softCap = Math.max(3, Math.ceil(metrics.approvedDrivers * 0.5) || 3);
      const pass = metrics.pendingDrivers <= softCap;
      return {
        pass,
        detail: `${metrics.pendingDrivers} pending (soft cap ${softCap})`,
      };
    }
    case "SUPPORT_QUEUE":
      return {
        pass: metrics.openTickets < MAX_OPEN_TICKETS_SOFT,
        detail: `${metrics.openTickets} open tickets`,
      };
    case "CLAIMS_LABEL":
      return claimLabelHonest(community.launchStatus, community.claimLabel, community.name);
    default:
      return { pass: false, detail: "Unknown auto check" };
  }
}

/** Public coverage line from LIVE communities (claims language). */
export function formatLiveCoverageLine(
  communities: Array<{ name: string; claimLabel?: string | null; isPilot?: boolean }>,
): string {
  if (communities.length === 0) return "Ride is not live in a public community yet.";
  if (communities.length === 1) {
    const c = communities[0]!;
    return c.claimLabel?.trim() || `Live in ${c.name}${c.isPilot ? " (pilot)" : ""}`;
  }
  const names = communities.map((c) => (c.isPilot ? `${c.name} (pilot)` : c.name));
  const last = names.pop();
  return `Ride live in ${names.join(", ")} and ${last}`;
}

export async function getLiveCoverageLine(): Promise<string> {
  const rows = await prisma.community.findMany({
    where: { isActive: true, launchStatus: "LIVE" },
    orderBy: { displayOrder: "asc" },
    select: { name: true, claimLabel: true, isPilot: true },
  });
  return formatLiveCoverageLine(rows);
}

export async function getCommunityLaunchReadiness(communityId: string): Promise<LaunchReadiness> {
  const community = await getCommunityById(communityId);
  if (!community) throw new Error("COMMUNITY_UNAVAILABLE");

  const [metrics, stored] = await Promise.all([
    getCommunityMetrics(communityId),
    prisma.communityLaunchCheck.findMany({ where: { communityId } }),
  ]);
  const byKey = new Map(stored.map((r) => [r.itemKey, r]));

  const checks: LaunchCheckItem[] = LAUNCH_CHECKLIST.map((def) => {
    const row = byKey.get(def.key);
    if (def.mode === "auto") {
      const evaled = evaluateAuto(def.key, community, metrics);
      return {
        ...def,
        status: (evaled.pass ? "DONE" : "PENDING") as LaunchCheckStatus,
        pass: evaled.pass,
        detail: evaled.detail,
        note: row?.note ?? null,
        updatedAt: row?.updatedAt?.toISOString() ?? null,
      };
    }
    const status = (row?.status ?? "PENDING") as LaunchCheckStatus;
    const pass = status === "DONE" || status === "WAIVED";
    return {
      ...def,
      status,
      pass,
      detail: status === "WAIVED" ? "Waived by ops" : status === "DONE" ? "Marked done" : "Awaiting ops",
      note: row?.note ?? null,
      updatedAt: row?.updatedAt?.toISOString() ?? null,
    };
  });

  const requiredRemaining = checks.filter((c) => c.required && !c.pass).length;
  const readyToPromote =
    community.launchStatus === "READY" && requiredRemaining === 0 && community.isActive;

  return {
    communityId: community.id,
    name: community.name,
    slug: community.slug,
    launchStatus: community.launchStatus,
    acceptingSignups: community.acceptingSignups,
    claimLabel: community.claimLabel,
    isPilot: community.isPilot,
    metrics,
    checks,
    requiredRemaining,
    readyToPromote,
    coverageLine: formatLiveCoverageLine(
      community.launchStatus === "LIVE"
        ? [{ name: community.name, claimLabel: community.claimLabel, isPilot: community.isPilot }]
        : [],
    ),
  };
}

export async function upsertLaunchCheck(params: {
  communityId: string;
  itemKey: string;
  status: LaunchCheckStatus;
  note?: string | null;
  updatedById?: string | null;
}) {
  const def = LAUNCH_CHECKLIST.find((i) => i.key === params.itemKey);
  if (!def) throw new Error("LAUNCH_CHECK_UNKNOWN");
  if (def.mode === "auto") throw new Error("LAUNCH_CHECK_AUTO_ONLY");

  return prisma.communityLaunchCheck.upsert({
    where: {
      communityId_itemKey: { communityId: params.communityId, itemKey: params.itemKey },
    },
    create: {
      communityId: params.communityId,
      itemKey: params.itemKey,
      status: params.status,
      note: params.note ?? null,
      updatedById: params.updatedById ?? null,
    },
    update: {
      status: params.status,
      note: params.note ?? null,
      updatedById: params.updatedById ?? null,
    },
  });
}

/** Seed / bootstrap all manual checklist rows as PENDING (or provided status). */
export async function ensureLaunchChecklistRows(
  communityId: string,
  defaults?: Partial<Record<string, LaunchCheckStatus>>,
) {
  const manuals = LAUNCH_CHECKLIST.filter((i) => i.mode === "manual");
  await Promise.all(
    manuals.map((item) =>
      prisma.communityLaunchCheck.upsert({
        where: { communityId_itemKey: { communityId, itemKey: item.key } },
        create: {
          communityId,
          itemKey: item.key,
          status: defaults?.[item.key] ?? "PENDING",
        },
        update: {},
      }),
    ),
  );
}

/**
 * Promote READY → LIVE when checklist passes.
 * X3: pass `{ pilot: true }` for soft-launch theatres (Athlone).
 */
export async function promoteCommunityToLive(
  communityId: string,
  updatedById?: string,
  opts?: { pilot?: boolean },
) {
  const readiness = await getCommunityLaunchReadiness(communityId);
  if (readiness.launchStatus === "LIVE") throw new Error("COMMUNITY_ALREADY_LIVE");
  if (readiness.launchStatus !== "READY") throw new Error("COMMUNITY_NOT_READY_STATUS");
  if (!readiness.readyToPromote) throw new Error("LAUNCH_CHECKLIST_INCOMPLETE");

  const community = await getCommunityById(communityId);
  if (!community) throw new Error("COMMUNITY_UNAVAILABLE");

  const isPilot = Boolean(opts?.pilot);
  const claimLabel = isPilot ? `Live in ${community.name} (pilot)` : `Live in ${community.name}`;

  await prisma.$transaction([
    prisma.community.update({
      where: { id: communityId },
      data: {
        launchStatus: "LIVE",
        acceptingSignups: true,
        claimLabel,
        isPilot,
      },
    }),
    prisma.serviceOffering.updateMany({
      where: { communityId, serviceType: "RIDE" },
      data: { isLive: true },
    }),
    prisma.serviceVehiclePolicy.updateMany({
      where: { communityId, serviceType: "RIDE", vehicleCategory: "CAR" },
      data: { isEnabled: true },
    }),
  ]);

  if (updatedById) {
    await prisma.auditLog
      .create({
        data: {
          userId: updatedById,
          action: isPilot ? "COMMUNITY_PROMOTE_PILOT" : "COMMUNITY_PROMOTE_LIVE",
          entityType: "Community",
          entityId: communityId,
          summary: `Promoted ${community.name} to LIVE${isPilot ? " (pilot)" : ""}`,
          metadata: {
            claimLabel,
            isPilot,
            checklist: readiness.checks.map((c) => ({ key: c.key, status: c.status })),
          },
        },
      })
      .catch(() => undefined);
  }

  return getCommunityLaunchReadiness(communityId);
}
