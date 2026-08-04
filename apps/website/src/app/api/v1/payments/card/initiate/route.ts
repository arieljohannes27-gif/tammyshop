import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { initiateCardCheckout } from "@/modules/payment/service";

/** Provider-agnostic card checkout — clients must not know PayFast/Yoco/etc. */
export async function POST(req: Request) {
  try {
    const session = await requireRole("CUSTOMER");
    const body = z.object({ tripId: z.string().uuid() }).parse(await req.json());

    const customer = await prisma.customerProfile.findUnique({ where: { userId: session.userId } });
    const trip = await prisma.trip.findUnique({ where: { id: body.tripId } });
    if (!trip || !customer || trip.customerId !== customer.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (trip.status !== "COMPLETED" && trip.status !== "FAILED_PAYMENT") {
      return NextResponse.json({ error: "Trip not ready for payment" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    const result = await initiateCardCheckout({
      tripId: body.tripId,
      customerEmail: user?.email,
      customerName: user?.fullName,
      customerPhone: user?.phone,
    });
    return NextResponse.json(result);
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof Error) {
      const friendly: Record<string, string> = {
        CARD_PROVIDER_NOT_CONFIGURED:
          "Card payments are not configured yet. Please pay with cash or try again later.",
        APP_URL_REQUIRED:
          "Card checkout needs NEXT_PUBLIC_APP_URL set to your HTTPS site (for PayFast return + notify URLs).",
        PAYFAST_NOT_CONFIGURED:
          "Card payments are not configured yet. Please pay with cash or try again later.",
        ALREADY_PAID: "This trip is already paid.",
        NOT_CARD: "This trip is set to cash payment.",
        NOT_PAYFAST: "This trip is set to cash payment.",
        INVALID_STATUS: "Trip is not ready for payment yet.",
      };
      return NextResponse.json(
        { error: friendly[e.message] || e.message, code: e.message },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
