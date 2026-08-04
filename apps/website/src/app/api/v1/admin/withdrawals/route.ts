import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();
    const withdrawals = await prisma.withdrawalRequest.findMany({
      include: {
        driver: { include: { user: true, wallet: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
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
    const session = await requireAdmin();
    const body = z
      .object({
        id: z.string().uuid(),
        action: z.enum(["approve", "reject", "paid"]),
        note: z.string().optional(),
      })
      .parse(await req.json());

    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: body.id },
      include: { driver: { include: { wallet: true } } },
    });
    if (!withdrawal) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (body.action === "reject") {
      if (withdrawal.status !== "PENDING") {
        return NextResponse.json({ error: "Only pending withdrawals can be rejected" }, { status: 400 });
      }
      const result = await prisma.$transaction(async (tx) => {
        const w = await tx.withdrawalRequest.update({
          where: { id: withdrawal.id },
          data: { status: "REJECTED" },
        });
        const wallet = withdrawal.driver.wallet;
        if (wallet) {
          const balanceAfter = wallet.availableCents + withdrawal.amountCents;
          await tx.wallet.update({
            where: { id: wallet.id },
            data: {
              availableCents: balanceAfter,
              pendingCents: { decrement: withdrawal.amountCents },
            },
          });
          await tx.walletLedgerEntry.create({
            data: {
              walletId: wallet.id,
              type: "WITHDRAWAL_RELEASE",
              amountCents: withdrawal.amountCents,
              balanceAfter,
              note: body.note || `Withdrawal rejected ${withdrawal.id}`,
            },
          });
        }
        await tx.auditLog.create({
          data: {
            userId: session.userId,
            action: "WITHDRAWAL_REJECT",
            entityType: "withdrawal",
            entityId: withdrawal.id,
            summary: body.note || "Rejected withdrawal",
          },
        });
        return w;
      });
      return NextResponse.json({ withdrawal: result });
    }

    if (body.action === "approve") {
      if (withdrawal.status !== "PENDING") {
        return NextResponse.json({ error: "Only pending can be approved" }, { status: 400 });
      }
      const w = await prisma.withdrawalRequest.update({
        where: { id: withdrawal.id },
        data: { status: "APPROVED" },
      });
      await prisma.auditLog.create({
        data: {
          userId: session.userId,
          action: "WITHDRAWAL_APPROVE",
          entityType: "withdrawal",
          entityId: withdrawal.id,
          summary: "Approved withdrawal",
        },
      });
      return NextResponse.json({ withdrawal: w });
    }

    // paid — mark paid and clear pending hold
    if (withdrawal.status !== "PENDING" && withdrawal.status !== "APPROVED") {
      return NextResponse.json({ error: "Invalid status for paid" }, { status: 400 });
    }
    const result = await prisma.$transaction(async (tx) => {
      const w = await tx.withdrawalRequest.update({
        where: { id: withdrawal.id },
        data: { status: "PAID" },
      });
      const wallet = withdrawal.driver.wallet;
      if (wallet && wallet.pendingCents >= withdrawal.amountCents) {
        await tx.wallet.update({
          where: { id: wallet.id },
          data: { pendingCents: { decrement: withdrawal.amountCents } },
        });
      }
      await tx.auditLog.create({
        data: {
          userId: session.userId,
          action: "WITHDRAWAL_PAID",
          entityType: "withdrawal",
          entityId: withdrawal.id,
          summary: body.note || "Marked withdrawal paid",
        },
      });
      return w;
    });
    return NextResponse.json({ withdrawal: result });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
