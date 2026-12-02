import { NextRequest, NextResponse } from "next/server";
import { setTargetRoleAndRoadmap } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { roleSlug } = (await req.json()) as { roleSlug?: string };
    if (!roleSlug) {
      return NextResponse.json(
        { error: "roleSlug is required" },
        { status: 400 }
      );
    }

    const result = setTargetRoleAndRoadmap(roleSlug);
    return NextResponse.json({
      matches: result.matches,
      activeRoadmap: result.roadmap,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to switch roadmap" },
      { status: 400 }
    );
  }
}
