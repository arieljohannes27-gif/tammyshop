import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTripRequest } from "@/modules/trip/service";
import { quoteFare } from "@/modules/pricing/service";
import {
  assertCommunityLiveForRide,
  assertPickupInCommunity,
} from "@mitchellscab/community";

const schema = z.object({
  communityId: z.string().uuid(),
  paymentMethod: z.enum(["CASH", "CARD", "PAYFAST"]),
  serviceType: z.enum(["RIDE", "FOOD", "PARCEL", "BUSINESS", "COMMERCE"]).optional(),
  vehicleCategory: z
    .enum(["CAR", "SCOOTER", "MOTORBIKE", "BICYCLE", "VAN", "TAXI", "TRUCK"])
    .optional(),
  rideClass: z.enum(["HATCHBACK", "SEDAN", "SEVEN_SEATER", "LUXURY"]).optional(),
  pickup: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(2) }),
  dropoff: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(2) }),
  promoCode: z.string().optional(),
  bookedForOther: z.boolean().optional(),
  passengerName: z.string().min(1).max(80).optional(),
  passengerIsChild: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    const body = schema.parse(await req.json());
    const customer = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
    if (!customer) return NextResponse.json({ error: "Customer profile missing" }, { status: 400 });

    const community = await assertCommunityLiveForRide(body.communityId);
    assertPickupInCommunity(community, body.pickup);

    if (body.bookedForOther) {
      const { isFeatureEnabled } = await import("@mitchellscab/config");
      if (!isFeatureEnabled("PARENT_BOOKING")) {
        return NextResponse.json({ error: "Booking for someone else is not enabled yet." }, { status: 400 });
      }
      if (!body.passengerName?.trim()) {
        return NextResponse.json({ error: "Passenger name is required when booking for someone else." }, { status: 400 });
      }
    }

    const quote = await quoteFare({
      communityId: body.communityId,
      pickup: body.pickup,
      dropoff: body.dropoff,
      promoCode: body.promoCode,
      serviceType: body.serviceType,
      vehicleCategory: body.vehicleCategory,
      rideClass: body.rideClass,
    });

    const result = await createTripRequest({
      communityId: body.communityId,
      customerProfileId: customer.id,
      paymentMethod: body.paymentMethod,
      serviceType: body.serviceType,
      vehicleCategory: body.vehicleCategory,
      rideClass: body.rideClass,
      pickup: body.pickup,
      dropoff: body.dropoff,
      distanceMeters: quote.distanceMeters,
      durationSeconds: quote.durationSeconds,
      estimatedFareCents: quote.estimatedFareCents,
      discountCents: quote.discountCents,
      promoCode: body.promoCode,
      bookedForOther: body.bookedForOther,
      passengerName: body.passengerName,
      passengerIsChild: body.passengerIsChild,
    });

    // Keep user home community in sync with last live booking area
    if (session.communityId !== body.communityId) {
      await prisma.user.update({
        where: { id: session.userId },
        data: { communityId: body.communityId },
      });
    }

    return NextResponse.json(
      { trip: result.trip, request: result.request, offers: result.offers },
      { status: 201 },
    );
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    if (e instanceof Error) {
      const friendly: Record<string, string> = {
        SERVICE_NOT_LIVE: "That service is not available in this community yet.",
        VEHICLE_NOT_ELIGIBLE: "That vehicle type is not available for this service.",
        SERVICE_NOT_IMPLEMENTED: "That service is not available yet.",
        COMMUNITY_NOT_LIVE: "That service area is not live for rides yet.",
        COMMUNITY_UNAVAILABLE: "That service area is not available.",
        RIDE_CLASS_UNAVAILABLE: "That vehicle option is not available yet.",
      };
      const key = e.message.split(":")[0];
      if (key === "PICKUP_OUTSIDE_COMMUNITY") {
        return NextResponse.json(
          { error: `Pickup is outside ${e.message.split(":")[1] || "this service area"}.`, code: e.message },
          { status: 400 },
        );
      }
      if (friendly[key]) return NextResponse.json({ error: friendly[key], code: e.message }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
