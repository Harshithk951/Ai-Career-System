import { NextRequest, NextResponse } from "next/server";
import { generateStrategistReply } from "@/lib/career-engine";
import {
  appendMentorMessages,
  getActiveProfile,
  getActiveRoadmap,
  getMatches,
  getMentorSession,
} from "@/lib/db";
import { MentorMode } from "@/types/career";

export async function POST(req: NextRequest) {
  try {
    const { message, mode = "strategy" } = (await req.json()) as {
      message?: string;
      mode?: MentorMode;
    };

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const profile = getActiveProfile();
    const matches = getMatches(profile.id);
    const activeRoadmap = getActiveRoadmap(profile.id);
    const session = getMentorSession(profile.id);

    const reply = await generateStrategistReply({
      profile,
      matches,
      activeRoadmap,
      mode,
      userMessage: message.trim(),
    });

    const updatedSession = appendMentorMessages({
      sessionId: session.id,
      mode,
      userContent: message.trim(),
      assistantContent: reply.content,
      structured: reply.structured,
    });

    return NextResponse.json({ mentorSession: updatedSession });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to process mentor request" },
      { status: 500 }
    );
  }
}
