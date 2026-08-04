import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { sessionExpiry, setSessionCookie, signSessionToken } from "@/lib/auth";
import {
  assertCommunityAcceptsSignups,
  DEFAULT_COMMUNITY_SLUG,
  getCommunityBySlug,
  getDefaultCommunity,
} from "@mitchellscab/community";

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8),
  role: z.enum(["CUSTOMER", "DRIVER"]),
  communitySlug: z.string().min(2).optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

    const slug = body.communitySlug || DEFAULT_COMMUNITY_SLUG;
    const community =
      (await getCommunityBySlug(slug)) || (await getDefaultCommunity());
    if (!community) return NextResponse.json({ error: "Service area not configured" }, { status: 503 });

    try {
      await assertCommunityAcceptsSignups(community.id);
    } catch {
      return NextResponse.json(
        { error: "This service area is not open for new sign-ups yet." },
        { status: 403 },
      );
    }

    const passwordHash = await bcrypt.hash(body.password, 12);

    const user = await prisma.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: {
          communityId: community.id,
          email,
          phone: body.phone,
          passwordHash,
          fullName: body.fullName,
          role: body.role,
          emailVerified: true,
        },
      });

      if (body.role === "CUSTOMER") {
        await tx.customerProfile.create({ data: { userId: u.id } });
      } else {
        const driver = await tx.driverProfile.create({
          data: { userId: u.id, communityId: community.id, status: "PENDING" },
        });
        await tx.wallet.create({ data: { driverId: driver.id } });
      }
      return u;
    });

    const expiresAt = sessionExpiry();
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        refreshHash: await bcrypt.hash(randomBytes(16).toString("hex"), 8),
        expiresAt,
      },
    });

    const payload = {
      sessionId: session.id,
      userId: user.id,
      role: user.role,
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      communityId: user.communityId,
    };
    const token = await signSessionToken(payload, expiresAt);
    await setSessionCookie(token, expiresAt);

    return NextResponse.json(
      {
        token,
        tokenType: "Bearer",
        expiresAt: expiresAt.toISOString(),
        user: payload,
        community: { id: community.id, slug: community.slug, name: community.name },
        redirect: body.role === "DRIVER" ? "/driver" : "/customer",
      },
      { status: 201 },
    );
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0]?.message }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
