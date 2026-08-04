import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireAdmin } from "@/lib/auth";
import {
  getCommunityLaunchReadiness,
  promoteCommunityToLive,
  upsertLaunchCheck,
} from "@mitchellscab/community";

type Ctx = { params: Promise<{ id: string }> };

/** Admin — city-launch checklist + supply/verification/support metrics (X2). */
export async function GET(_req: Request, ctx: Ctx) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const readiness = await getCommunityLaunchReadiness(id);
    return NextResponse.json({ readiness });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof Error && e.message === "COMMUNITY_UNAVAILABLE") {
      return NextResponse.json({ error: "Community not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

/** Update a manual checklist item. */
export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const session = await requireAdmin();
    const { id } = await ctx.params;
    const body = z
      .object({
        itemKey: z.string().min(2),
        status: z.enum(["PENDING", "DONE", "WAIVED"]),
        note: z.string().max(500).optional().nullable(),
      })
      .parse(await req.json());

    await upsertLaunchCheck({
      communityId: id,
      itemKey: body.itemKey,
      status: body.status,
      note: body.note,
      updatedById: session.userId,
    });

    const readiness = await getCommunityLaunchReadiness(id);
    return NextResponse.json({ readiness });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    if (e instanceof Error) {
      const friendly: Record<string, string> = {
        LAUNCH_CHECK_UNKNOWN: "Unknown checklist item",
        LAUNCH_CHECK_AUTO_ONLY: "That item is computed automatically — cannot mark manually",
        COMMUNITY_UNAVAILABLE: "Community not found",
      };
      if (friendly[e.message]) {
        return NextResponse.json({ error: friendly[e.message], code: e.message }, { status: 400 });
      }
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

/** Promote READY → LIVE when checklist passes. Body `{ pilot: true }` for X3 soft launch. */
export async function POST(req: Request, ctx: Ctx) {
  try {
    const session = await requireAdmin();
    const { id } = await ctx.params;
    let pilot = false;
    try {
      const body = await req.json();
      if (typeof body?.pilot === "boolean") pilot = body.pilot;
    } catch {
      /* empty body — full LIVE unless pilot requested */
    }
    const readiness = await promoteCommunityToLive(id, session.userId, { pilot });
    return NextResponse.json({ readiness, promoted: true, pilot });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof Error) {
      const friendly: Record<string, string> = {
        COMMUNITY_ALREADY_LIVE: "Community is already LIVE",
        COMMUNITY_NOT_READY_STATUS: "Only READY communities can be promoted",
        LAUNCH_CHECKLIST_INCOMPLETE: "Finish required checklist items before going live",
        COMMUNITY_UNAVAILABLE: "Community not found",
      };
      if (friendly[e.message]) {
        return NextResponse.json({ error: friendly[e.message], code: e.message }, { status: 400 });
      }
    }
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
