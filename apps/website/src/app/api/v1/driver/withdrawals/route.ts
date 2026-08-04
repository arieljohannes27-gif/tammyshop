import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "No profile" }, { status: 400 });
    const withdrawals = await prisma.withdrawalRequest.findMany({
      where: { driverId: driver.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ withdrawals });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("DRIVER");
    const body = z.object({ amountCents: z.number().int().positive() }).parse(await req.json());
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: { wallet: true },
    });
    if (!driver?.wallet) return NextResponse.json({ error: "No wallet" }, { status: 400 });
    if (driver.wallet.availableCents < body.amountCents) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const w = await tx.withdrawalRequest.create({
        data: { driverId: driver.id, amountCents: body.amountCents },
      });
      const balanceAfter = driver.wallet!.availableCents - body.amountCents;
      await tx.wallet.update({
        where: { id: driver.wallet!.id },
        data: {
          availableCents: balanceAfter,
          pendingCents: { increment: body.amountCents },
        },
      });
      await tx.walletLedgerEntry.create({
        data: {
          walletId: driver.wallet!.id,
          type: "WITHDRAWAL_HOLD",
          amountCents: -body.amountCents,
          balanceAfter,
          note: `Withdrawal request ${w.id}`,
        },
      });
      return w;
    });

    return NextResponse.json({ withdrawal: result }, { status: 201 });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
