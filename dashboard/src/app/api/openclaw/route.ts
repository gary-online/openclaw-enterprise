import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOpenClawClient } from "@/lib/openclaw";

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const client = getOpenClawClient();
    const health = await client.getHealth();
    return NextResponse.json(health);
  } catch {
    return NextResponse.json(
      { status: "error", message: "Gateway unreachable" },
      { status: 502 }
    );
  }
}
