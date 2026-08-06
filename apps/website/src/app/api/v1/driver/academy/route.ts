import { NextResponse } from "next/server";
import { authErrorResponse, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACADEMY_MODULES } from "@/lib/driver-academy";

export async function GET() {
  try {
    const session = await requireRole("DRIVER");
    const driver = await prisma.driverProfile.findUnique({
      where: { userId: session.userId },
      include: {
        academyCompletions: true,
        badges: { orderBy: { earnedAt: "desc" } },
      },
    });
    if (!driver) return NextResponse.json({ error: "No driver profile" }, { status: 400 });

    const completed = new Set(driver.academyCompletions.filter((c) => c.passed).map((c) => c.moduleId));

    return NextResponse.json({
      headline: "Complete courses to earn badges — and unlock higher bonus eligibility when demand is high.",
      modules: ACADEMY_MODULES.map((m) => ({
        id: m.id,
        title: m.title,
        subtitle: m.subtitle,
        earnMoreHint: m.earnMoreHint,
        badgeLabel: m.badgeLabel,
        questionCount: m.questions.length,
        completed: completed.has(m.id),
        lessonCount: m.lessons.length,
      })),
      badges: driver.badges.map((b) => ({
        id: b.badgeId,
        label: b.label,
        earnedAt: b.earnedAt,
      })),
      completedCount: completed.size,
      totalCount: ACADEMY_MODULES.length,
    });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
