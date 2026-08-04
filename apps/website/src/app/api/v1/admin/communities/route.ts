import { NextResponse } from "next/server";
import { authErrorResponse, requireAdmin } from "@/lib/auth";
import { listAllCommunities } from "@mitchellscab/community";
import { getCommunityCatalogue } from "@mitchellscab/journey";

/** Admin — all communities including READY / PLANNED. */
export async function GET() {
  try {
    await requireAdmin();
    const rows = await listAllCommunities();
    const communities = await Promise.all(
      rows.map(async (c) => ({
        ...c,
        services: await getCommunityCatalogue(c.id),
      })),
    );
    return NextResponse.json({ communities });
  } catch (e) {
    const mapped = authErrorResponse(e);
    if (mapped) return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
