import { NextRequest, NextResponse } from "next/server";
import { extractSkillsFromResumeAsync } from "@/lib/career-engine";
import {
  getActiveProfile,
  resetWorkspace,
  updateProfileAndRecompute,
} from "@/lib/db";
import { CareerProfile } from "@/types/career";

export async function DELETE() {
  const data = resetWorkspace();
  return NextResponse.json(data);
}

export async function PUT(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<CareerProfile> & {
      parseResume?: boolean;
    };

    const current = getActiveProfile();
    const nextUpdates: Partial<CareerProfile> = { ...body };

    if (body.parseResume && typeof body.resumeText === "string") {
      const extracted = await extractSkillsFromResumeAsync(
        body.resumeText,
        body.skills ?? current.skills
      );
      nextUpdates.skills = extracted.skills;
      if (extracted.inferredYears && !body.yearsExperience) {
        nextUpdates.yearsExperience = extracted.inferredYears;
      }
      if (!body.dimensions) {
        nextUpdates.dimensions = {
          ...current.dimensions,
          ...Object.fromEntries(
            Object.entries(extracted.dimensionBoosts).map(([k, v]) => [
              k,
              Math.max(
                current.dimensions[k as keyof typeof current.dimensions],
                v ?? 0
              ),
            ])
          ),
        };
      }
    }

    delete (nextUpdates as { parseResume?: boolean }).parseResume;
    const result = updateProfileAndRecompute(nextUpdates);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update profile" },
      { status: 400 }
    );
  }
}
