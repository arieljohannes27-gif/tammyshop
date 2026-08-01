import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { quoteFare } from "@/modules/pricing/service";

const schema = z.object({
  communityId: z.string().uuid(),
  pickup: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(2) }),
  dropoff: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(2) }),
  promoCode: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    await requireRole("CUSTOMER", "ADMIN", "SUPER_ADMIN");
    const body = schema.parse(await req.json());
    const quote = await quoteFare(body);
    return NextResponse.json({ quote });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Quote failed" }, { status: 500 });
  }
}
