import { NextResponse } from "next/server";
import {
  getActiveProfile,
  getActiveRoadmap,
  getMatches,
  getMentorSession,
  getMockInterviews,
} from "@/lib/db";

export async function GET() {
  const profile = getActiveProfile();
  const matches = getMatches(profile.id);
  const activeRoadmap = getActiveRoadmap(profile.id);
  const mentorSession = getMentorSession(profile.id);
  const interviews = getMockInterviews(profile.id);
  const llmConfigured = Boolean(
    process.env.OPENAI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim()
  );

  return NextResponse.json({
    profile,
    matches,
    activeRoadmap,
    mentorSession,
    interviews,
    llmConfigured,
  });
}
