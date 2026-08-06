import { NextResponse } from "next/server";
import { z } from "zod";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAcademyModule, scoreQuiz } from "@/lib/driver-academy";

type Ctx = { params: Promise<{ moduleId: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const session = await requireRole("DRIVER");
    const { moduleId } = await ctx.params;
    const mod = getAcademyModule(moduleId);
    if (!mod) return NextResponse.json({ error: "Module not found" }, { status: 404 });

    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "No driver profile" }, { status: 400 });

    const prior = await prisma.driverAcademyCompletion.findUnique({
      where: { driverId_moduleId: { driverId: driver.id, moduleId } },
    });

    return NextResponse.json({
      module: {
        id: mod.id,
        title: mod.title,
        subtitle: mod.subtitle,
        earnMoreHint: mod.earnMoreHint,
        badgeLabel: mod.badgeLabel,
        lessons: mod.lessons,
        questions: mod.questions.map((q) => ({
          id: q.id,
          prompt: q.prompt,
          choices: q.choices,
        })),
        passPercent: mod.passPercent,
      },
      alreadyPassed: Boolean(prior?.passed),
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

const submitSchema = z.object({
  answers: z.record(z.number().int().min(0).max(10)),
});

export async function POST(req: Request, ctx: Ctx) {
  try {
    const session = await requireRole("DRIVER");
    const { moduleId } = await ctx.params;
    const mod = getAcademyModule(moduleId);
    if (!mod) return NextResponse.json({ error: "Module not found" }, { status: 404 });

    const driver = await prisma.driverProfile.findUnique({ where: { userId: session.userId } });
    if (!driver) return NextResponse.json({ error: "No driver profile" }, { status: 400 });

    const body = submitSchema.parse(await req.json());
    const result = scoreQuiz(mod, body.answers);

    if (result.passed) {
      await prisma.driverAcademyCompletion.upsert({
        where: { driverId_moduleId: { driverId: driver.id, moduleId } },
        create: {
          driverId: driver.id,
          moduleId,
          score: result.percent,
          passed: true,
        },
        update: { score: result.percent, passed: true, completedAt: new Date() },
      });
      await prisma.driverBadge.upsert({
        where: { driverId_badgeId: { driverId: driver.id, badgeId: mod.badgeId } },
        create: {
          driverId: driver.id,
          badgeId: mod.badgeId,
          label: mod.badgeLabel,
        },
        update: { label: mod.badgeLabel },
      });
    }

    return NextResponse.json({
      ...result,
      badge: result.passed ? { id: mod.badgeId, label: mod.badgeLabel } : null,
      message: result.passed
        ? `Passed · you earned the ${mod.badgeLabel} badge. Riders can see it on your profile.`
        : `Score ${result.percent}%. You need ${mod.passPercent}% to pass — review the lessons and try again.`,
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors[0]?.message || "Invalid" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
