import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "Password reset via email coming in V1" }, { status: 501 });
}
