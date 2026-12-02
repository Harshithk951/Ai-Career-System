"use client";

import React, { useState } from "react";
import { DossierView } from "@/components/DossierView";
import { FloatingNav, WorkspaceTab } from "@/components/FloatingNav";
import { OverviewView } from "@/components/OverviewView";
import { RoadmapView } from "@/components/RoadmapView";
import { StudioView } from "@/components/StudioView";
import { TrajectoriesView } from "@/components/TrajectoriesView";
import {
  CareerMatch,
  CareerProfile,
  CareerRoadmap,
  MentorMode,
  MentorSession,
  MilestoneStatus,
  MockInterviewRecord,
  WorkspaceBootstrap,
} from "@/types/career";

interface AtlasAppProps {
  initialData: WorkspaceBootstrap;
}

export function AtlasApp({ initialData }: AtlasAppProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [profile, setProfile] = useState<CareerProfile>(initialData.profile);
  const [matches, setMatches] = useState<CareerMatch[]>(initialData.matches);
  const [activeRoadmap, setActiveRoadmap] = useState<CareerRoadmap | null>(
    initialData.activeRoadmap
  );
  const [mentorSession, setMentorSession] = useState<MentorSession>(
    initialData.mentorSession
  );
  const [interviews, setInterviews] = useState<MockInterviewRecord[]>(
    initialData.interviews
  );

  const [savingProfile, setSavingProfile] = useState(false);
  const [switchingSlug, setSwitchingSlug] = useState<string | null>(null);
  const [updatingMilestoneId, setUpdatingMilestoneId] = useState<string | null>(
    null
  );

  const targetMatch = matches.find((m) => m.isTarget) ?? matches[0] ?? null;

  const handleSaveProfile = async (
    updates: Partial<CareerProfile> & { parseResume?: boolean }
  ) => {
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to save profile");
      const data = (await res.json()) as {
        profile: CareerProfile;
        matches: CareerMatch[];
      };
      setProfile(data.profile);
      setMatches(data.matches);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResetProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to reset profile");
      const data = (await res.json()) as WorkspaceBootstrap;
      setProfile(data.profile);
      setMatches(data.matches);
      setActiveRoadmap(data.activeRoadmap);
      setMentorSession(data.mentorSession);
      setInterviews(data.interviews);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSelectTargetRole = async (roleSlug: string) => {
    setSwitchingSlug(roleSlug);
    try {
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleSlug }),
      });
      if (!res.ok) throw new Error("Failed to switch target role");
      const data = (await res.json()) as {
        matches: CareerMatch[];
        activeRoadmap: CareerRoadmap;
      };
      setMatches(data.matches);
      setActiveRoadmap(data.activeRoadmap);
    } finally {
      setSwitchingSlug(null);
    }
  };

  const handleUpdateMilestone = async (
    milestoneId: string,
    status: MilestoneStatus
  ) => {
    setUpdatingMilestoneId(milestoneId);
    try {
      const res = await fetch(`/api/roadmap/milestones/${milestoneId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update milestone");
      const data = await res.json();
      if (activeRoadmap && data.milestone) {
        setActiveRoadmap({
          ...activeRoadmap,
          milestones: activeRoadmap.milestones.map((m) =>
            m.id === milestoneId ? data.milestone : m
          ),
        });
      }
    } finally {
      setUpdatingMilestoneId(null);
    }
  };

  const handleSendMessage = async (message: string, mode: MentorMode) => {
    const res = await fetch("/api/mentor/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, mode }),
    });
    if (!res.ok) throw new Error("Failed to send message");
    const data = (await res.json()) as { mentorSession: MentorSession };
    setMentorSession(data.mentorSession);
  };

  const handleSubmitInterview = async (payload: {
    roleTitle: string;
    question: string;
    category: MockInterviewRecord["category"];
    userAnswer: string;
  }) => {
    const res = await fetch("/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error ?? "Failed to evaluate interview");
    }
    setInterviews(data.interviews);
    return data.interview as MockInterviewRecord;
  };

  return (
    <div className="min-h-[100dvh] pb-20">
      <FloatingNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        targetRoleTitle={targetMatch?.roleTitle ?? null}
        matchScore={targetMatch ? targetMatch.matchScore : null}
      />

      <main className="mx-auto max-w-6xl px-4 pt-10 sm:pt-14">
        {activeTab === "overview" && (
          <OverviewView
            profile={profile}
            matches={matches}
            activeRoadmap={activeRoadmap}
            onNavigate={setActiveTab}
            onSelectTargetRole={handleSelectTargetRole}
          />
        )}

        {activeTab === "dossier" && (
          <DossierView
            key={profile.updatedAt}
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onResetProfile={handleResetProfile}
            saving={savingProfile}
          />
        )}

        {activeTab === "trajectories" && (
          <TrajectoriesView
            matches={matches}
            userDimensions={profile.dimensions}
            onAdoptRole={handleSelectTargetRole}
            switchingSlug={switchingSlug}
          />
        )}

        {activeTab === "roadmap" && (
          <RoadmapView
            roadmap={activeRoadmap}
            onUpdateMilestone={handleUpdateMilestone}
            updatingId={updatingMilestoneId}
          />
        )}

        {activeTab === "studio" && (
          <StudioView
            mentorSession={mentorSession}
            interviews={interviews}
            targetMatch={targetMatch}
            llmConfigured={initialData.llmConfigured}
            onSendMessage={handleSendMessage}
            onSubmitInterview={handleSubmitInterview}
          />
        )}
      </main>
    </div>
  );
}
