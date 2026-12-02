import React from "react";
import { AtlasApp } from "@/components/AtlasApp";
import {
  getActiveProfile,
  getActiveRoadmap,
  getMatches,
  getMentorSession,
  getMockInterviews,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const profile = getActiveProfile();
  const matches = getMatches(profile.id);
  const activeRoadmap = getActiveRoadmap(profile.id);
  const mentorSession = getMentorSession(profile.id);
  const interviews = getMockInterviews(profile.id);
  const llmConfigured = Boolean(
    process.env.OPENAI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim()
  );

  return (
    <AtlasApp
      initialData={{
        profile,
        matches,
        activeRoadmap,
        mentorSession,
        interviews,
        llmConfigured,
      }}
    />
  );
}
