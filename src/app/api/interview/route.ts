import { NextRequest, NextResponse } from "next/server";
import { ROLE_BLUEPRINTS } from "@/lib/career-catalog";
import { evaluateInterviewResponse } from "@/lib/career-engine";
import {
  getActiveProfile,
  getMatches,
  getMockInterviews,
  saveMockInterview,
} from "@/lib/db";

export async function GET(req: NextRequest) {
  const roleSlug = req.nextUrl.searchParams.get("roleSlug");
  const profile = getActiveProfile();
  const matches = getMatches(profile.id);
  const targetSlug =
    roleSlug ?? matches.find((m) => m.isTarget)?.roleSlug ?? ROLE_BLUEPRINTS[0].slug;
  const blueprint =
    ROLE_BLUEPRINTS.find((r) => r.slug === targetSlug) ?? ROLE_BLUEPRINTS[0];

  return NextResponse.json({
    roleTitle: blueprint.title,
    prompts: blueprint.interviewBank,
    interviews: getMockInterviews(profile.id),
  });
}

export async function POST(req: NextRequest) {
  try {
    const { roleTitle, question, category, userAnswer } = (await req.json()) as {
      roleTitle?: string;
      question?: string;
      category?: "Behavioral" | "Architecture" | "Product Sense" | "Leadership";
      userAnswer?: string;
    };

    if (!question || !userAnswer || userAnswer.trim().length < 15) {
      return NextResponse.json(
        { error: "Please provide a substantive answer (at least 15 characters)." },
        { status: 400 }
      );
    }

    const evaluation = await evaluateInterviewResponse({
      roleTitle: roleTitle ?? "AI Product Engineer",
      question,
      category: category ?? "Behavioral",
      userAnswer,
    });

    const saved = saveMockInterview({
      roleTitle: roleTitle ?? "AI Product Engineer",
      question,
      category: category ?? "Behavioral",
      userAnswer: userAnswer.trim(),
      score: evaluation.score,
      feedback: evaluation.feedback,
    });

    return NextResponse.json({
      interview: saved,
      interviews: getMockInterviews(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to evaluate interview" },
      { status: 400 }
    );
  }
}
