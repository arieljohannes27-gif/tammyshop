import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTripRequest } from "@/modules/trip/service";
import { quoteFare } from "@/modules/pricing/service";

const schema = z.object({
  communityId: z.string().uuid(),
  paymentMethod: z.enum(["CASH", "PAYFAST"]),
  pickup: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(2) }),
  dropoff: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(2) }),
  promoCode: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    const body = schema.parse(await req.json());
    const customer = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
    if (!customer) return NextResponse.json({ error: "Customer profile missing" }, { status: 400 });

    const quote = await quoteFare({
      communityId: body.communityId,
      pickup: body.pickup,
      dropoff: body.dropoff,
      promoCode: body.promoCode,
    });

    const result = await createTripRequest({
      communityId: body.communityId,
      customerProfileId: customer.id,
      paymentMethod: body.paymentMethod,
      pickup: body.pickup,
      dropoff: body.dropoff,
      distanceMeters: quote.distanceMeters,
      durationSeconds: quote.durationSeconds,
      estimatedFareCents: quote.estimatedFareCents,
      discountCents: quote.discountCents,
      promoCode: body.promoCode,
    });

    return NextResponse.json(
      { trip: result.trip, request: result.request, offers: result.offers },
      { status: 201 },
    );
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
