import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireSession } from "@/lib/auth";
import { rateTrip } from "@/modules/rating/service";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    const session = await requireSession();
    const { id } = await ctx.params;
    const body = z
      .object({ stars: z.number().int().min(1).max(5), comment: z.string().max(500).optional() })
      .parse(await req.json());

    const result = await rateTrip({
      tripId: id,
      fromUserId: session.userId,
      role: session.role,
      stars: body.stars,
      comment: body.comment,
    });
    return NextResponse.json(result, { status: result.alreadyRated ? 200 : 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    if (e instanceof Error) {
      const map: Record<string, { status: number; error: string }> = {
        NOT_FOUND: { status: 404, error: "Not found" },
        NOT_READY: { status: 400, error: "Pay for the trip before rating" },
        FORBIDDEN: { status: 403, error: "Forbidden" },
      };
      const m = map[e.message];
      if (m) return NextResponse.json({ error: m.error }, { status: m.status });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
