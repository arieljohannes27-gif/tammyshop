import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const session = await requireRole("CUSTOMER", "DRIVER", "SUPPORT", "ADMIN", "SUPER_ADMIN", "DISPATCHER");
    const { id } = await ctx.params;
    const isStaff = ["SUPPORT", "ADMIN", "SUPER_ADMIN", "DISPATCHER"].includes(session.role);

    const ticket = await prisma.supportTicket.findUnique({
      where: { id },
      include: {
        opener: { select: { id: true, fullName: true, email: true, phone: true, role: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (!isStaff && ticket.openerId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ ticket });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const session = await requireRole("SUPPORT", "ADMIN", "SUPER_ADMIN", "DISPATCHER");
    const { id } = await ctx.params;
    const body = z
      .object({
        status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
        body: z.string().min(1).optional(),
      })
      .parse(await req.json());

    const existing = await prisma.supportTicket.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (body.body) {
      await prisma.supportTicketMessage.create({
        data: { ticketId: id, senderId: session.userId, body: body.body },
      });
    }

    const nextStatus = body.status ?? (body.body ? "IN_PROGRESS" : undefined);

    const ticket = await prisma.supportTicket.update({
      where: { id },
      data: {
        ...(nextStatus ? { status: nextStatus } : {}),
        assigneeId: session.userId,
      },
      include: {
        opener: { select: { id: true, fullName: true, email: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({ ticket });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
