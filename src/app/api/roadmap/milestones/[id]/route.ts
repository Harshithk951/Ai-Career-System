import { NextRequest, NextResponse } from "next/server";
import { updateMilestoneStatus } from "@/lib/db";
import { MilestoneStatus } from "@/types/career";

const VALID_STATUSES = new Set<MilestoneStatus>(["todo", "in_progress", "done"]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { status } = (await req.json()) as { status?: MilestoneStatus };

    if (!status || !VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Valid status (todo | in_progress | done) is required" },
        { status: 400 }
      );
    }

    const milestone = updateMilestoneStatus(id, status);
    if (!milestone) {
      return NextResponse.json(
        { error: "Milestone not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ milestone });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update milestone" },
      { status: 400 }
    );
  }
}
