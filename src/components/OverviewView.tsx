"use client";

import React from "react";
import { DoubleBezel, KineticButton } from "@/components/DoubleBezel";
import {
  ArrowUpRightIcon,
  CheckIcon,
  LayersIcon,
  RouteIcon,
  SlidersIcon,
  SparkleIcon,
} from "@/components/Icons";
import { SkillCartography } from "@/components/SkillCartography";
import { WorkspaceTab } from "@/components/FloatingNav";
import {
  CareerMatch,
  CareerProfile,
  CareerRoadmap,
} from "@/types/career";

interface OverviewViewProps {
  profile: CareerProfile;
  matches: CareerMatch[];
  activeRoadmap: CareerRoadmap | null;
  onNavigate: (tab: WorkspaceTab) => void;
  onSelectTargetRole: (roleSlug: string) => void;
}

export function OverviewView({
  profile,
  matches,
  activeRoadmap,
  onNavigate,
  onSelectTargetRole,
}: OverviewViewProps) {
  const isConfigured = Boolean(
    profile.fullName.trim() ||
      profile.currentRole.trim() ||
      profile.skills.length > 0 ||
      matches.length > 0
  );

  if (!isConfigured) {
    return (
      <div className="space-y-8 animate-rise">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <DoubleBezel
            className="lg:col-span-7"
            coreClassName="p-7 sm:p-10 flex flex-col justify-between gap-8"
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F6F3EC] px-3 py-1 border border-[#141311]/[0.07] text-[10px] uppercase tracking-[0.2em] font-medium text-[#4A463E]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C84B31]" />
                Atlas Career Workspace
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.03] tracking-tight text-[#141311] mt-5">
                Map your skills to the right{" "}
                <span className="italic text-[#C84B31]">next role</span>.
              </h1>

              <p className="text-base sm:text-[17px] leading-relaxed text-[#4A463E] mt-5 max-w-2xl">
                Add your background, paste a resume, or rate your core skills to compute role matches, pinpoint skill gaps, and generate a structured transition roadmap.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <KineticButton
                label="Set Up Career Profile"
                variant="signal"
                icon={<SlidersIcon className="w-4 h-4" />}
                onClick={() => onNavigate("dossier")}
              />
              <KineticButton
                label="Browse Career Tracks"
                variant="secondary"
                icon={<LayersIcon className="w-4 h-4" />}
                onClick={() => onNavigate("trajectories")}
              />
            </div>
          </DoubleBezel>

          <DoubleBezel
            tone="obsidian"
            className="lg:col-span-5"
            coreClassName="p-7 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#EAE4D8]/60">
                Workflow
              </span>
              <h2 className="font-display text-3xl text-[#F6F3EC] mt-1">
                Three Steps to Start
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <span className="font-mono-tabular text-xs text-[#C84B31]">
                  01
                </span>
                <div className="font-medium text-[#F6F3EC] mt-1">
                  Add your background & skills
                </div>
                <p className="text-xs text-[#EAE4D8]/70 mt-1">
                  Paste your resume or manually enter your role, skills, and career priorities.
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <span className="font-mono-tabular text-xs text-[#C84B31]">
                  02
                </span>
                <div className="font-medium text-[#F6F3EC] mt-1">
                  Compare role matches & gaps
                </div>
                <p className="text-xs text-[#EAE4D8]/70 mt-1">
                  Review ranked roles, salary ranges, and missing skills, then pick a target track.
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <span className="font-mono-tabular text-xs text-[#C84B31]">
                  03
                </span>
                <div className="font-medium text-[#F6F3EC] mt-1">
                  Track milestones & practice interviews
                </div>
                <p className="text-xs text-[#EAE4D8]/70 mt-1">
                  Work through your learning roadmap and test answers in the interview studio.
                </p>
              </div>
            </div>
          </DoubleBezel>
        </section>
      </div>
    );
  }

  const targetMatch = matches.find((m) => m.isTarget) ?? matches[0];
  const topThree = matches.slice(0, 3);

  const totalMilestones = activeRoadmap?.milestones.length ?? 0;
  const doneMilestones =
    activeRoadmap?.milestones.filter((m) => m.status === "done").length ?? 0;
  const nextMilestone =
    activeRoadmap?.milestones.find((m) => m.status === "in_progress") ??
    activeRoadmap?.milestones.find((m) => m.status === "todo");
  const completionPct =
    totalMilestones > 0
      ? Math.round((doneMilestones / totalMilestones) * 100)
      : 0;

  return (
    <div className="space-y-8 animate-rise">
      {/* Asymmetrical Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <DoubleBezel
          className="lg:col-span-7"
          coreClassName="p-7 sm:p-10 flex flex-col justify-between gap-8"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F6F3EC] px-3 py-1 border border-[#141311]/[0.07] text-[10px] uppercase tracking-[0.2em] font-medium text-[#4A463E]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C84B31]" />
              Career Profile · {profile.yearsExperience} yrs experience
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.03] tracking-tight text-[#141311] mt-5">
              {profile.fullName ? `${profile.fullName}'s path to ` : "Path to "}
              <span className="italic text-[#C84B31]">
                {targetMatch?.roleTitle ?? "your next role"}
              </span>
              .
            </h1>

            <p className="text-base sm:text-[17px] leading-relaxed text-[#4A463E] mt-5 max-w-2xl">
              {profile.headline ? `${profile.headline}. ` : ""}
              {profile.currentRole ? (
                <>
                  Currently{" "}
                  <span className="font-medium text-[#141311]">
                    {profile.currentRole}
                  </span>
                </>
              ) : null}
              {profile.targetCompensation ? (
                <>
                  {profile.currentRole ? ", targeting " : "Targeting "}
                  <span className="font-mono-tabular text-sm font-medium text-[#141311]">
                    {profile.targetCompensation}
                  </span>
                </>
              ) : null}
              {profile.locationPref ? ` (${profile.locationPref}).` : "."}
            </p>
          </div>

          <div className="space-y-5">
            {targetMatch && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-b border-[#141311]/[0.08] py-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#6E685C]">
                    Readiness
                  </div>
                  <div className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#141311] mt-1">
                    {targetMatch.matchScore}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#6E685C]">
                    Est. Ramp
                  </div>
                  <div className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#141311] mt-1">
                    {targetMatch.readinessWeeks}w
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#6E685C]">
                    Market Band
                  </div>
                  <div className="font-mono-tabular text-lg sm:text-xl font-medium text-[#2D5A43] mt-1 sm:mt-2">
                    {targetMatch.salaryRange}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <KineticButton
                label="Edit Profile & Resume"
                icon={<SlidersIcon className="w-4 h-4" />}
                onClick={() => onNavigate("dossier")}
              />
              <KineticButton
                label="Open Career Advisor"
                variant="secondary"
                icon={<SparkleIcon className="w-4 h-4" />}
                onClick={() => onNavigate("studio")}
              />
            </div>
          </div>
        </DoubleBezel>

        {/* Right Telemetry Column: Skill Map */}
        <DoubleBezel
          className="lg:col-span-5"
          coreClassName="p-6 sm:p-8 flex flex-col justify-between gap-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E685C]">
                Capability Profile
              </span>
              <h2 className="font-display text-2xl text-[#141311] mt-0.5">
                Skill Envelope Map
              </h2>
            </div>
            {targetMatch && (
              <span className="rounded-full bg-[#2D5A43]/10 text-[#2D5A43] px-2.5 py-1 text-[11px] font-medium">
                {targetMatch.demandSignal} Demand
              </span>
            )}
          </div>

          <SkillCartography
            userDimensions={profile.dimensions}
            targetDimensions={targetMatch?.targetDimensions}
            targetLabel={targetMatch?.roleTitle}
          />
        </DoubleBezel>
      </section>

      {/* Secondary Bento: Top Ranked Tracks + Roadmap Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <DoubleBezel
          className="lg:col-span-8"
          coreClassName="p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E685C]">
                Matched Roles
              </span>
              <h2 className="font-display text-3xl text-[#141311] mt-1">
                Top Role Matches
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("trajectories")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C84B31] hover:underline cursor-pointer"
            >
              <span>Compare all {matches.length} roles</span>
              <ArrowUpRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((match) => (
              <div
                key={match.id}
                className={`rounded-2xl p-5 border transition-all duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] flex flex-col justify-between gap-4 ${
                  match.isTarget
                    ? "bg-[#141311] text-[#F6F3EC] border-[#141311]"
                    : "bg-[#F6F3EC]/70 text-[#141311] border-[#141311]/[0.08] hover:bg-[#F6F3EC]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] uppercase tracking-[0.16em] ${
                        match.isTarget ? "text-[#EAE4D8]/70" : "text-[#6E685C]"
                      }`}
                    >
                      {match.category}
                    </span>
                    <span
                      className={`font-mono-tabular text-sm font-medium px-2 py-0.5 rounded-full ${
                        match.isTarget
                          ? "bg-[#C84B31] text-[#FDFCF9]"
                          : "bg-[#FDFCF9] text-[#141311] border border-[#141311]/10"
                      }`}
                    >
                      {match.matchScore}%
                    </span>
                  </div>

                  <h3 className="font-display text-2xl leading-tight mt-3">
                    {match.roleTitle}
                  </h3>
                  <p
                    className={`font-mono-tabular text-xs mt-1.5 ${
                      match.isTarget ? "text-[#EAE4D8]/80" : "text-[#4A463E]"
                    }`}
                  >
                    {match.salaryRange} · ~{match.readinessWeeks}w ramp
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-current/10">
                  <div className="text-xs">
                    <span className="opacity-70">Top gap: </span>
                    <span className="font-medium">
                      {match.gapSkills[0]?.skill ?? "None"}
                    </span>
                  </div>
                  {match.isTarget ? (
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EAE4D8]">
                      <CheckIcon className="w-3.5 h-3.5 text-[#C84B31]" />
                      Active Target
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectTargetRole(match.roleSlug)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#C84B31] hover:underline cursor-pointer"
                    >
                      <span>Switch target</span>
                      <ArrowUpRightIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </DoubleBezel>

        {/* Active Roadmap Progress */}
        <DoubleBezel
          tone="obsidian"
          className="lg:col-span-4"
          coreClassName="p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          {activeRoadmap ? (
            <>
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#EAE4D8]/60">
                  Learning Plan
                </span>
                <h2 className="font-display text-3xl text-[#F6F3EC] mt-1">
                  Roadmap Progress
                </h2>
                <div className="mt-5 flex items-baseline justify-between">
                  <span className="font-mono-tabular text-4xl text-[#F6F3EC]">
                    {completionPct}%
                  </span>
                  <span className="font-mono-tabular text-xs text-[#EAE4D8]/70">
                    {doneMilestones}/{totalMilestones} milestones
                  </span>
                </div>
                <div className="mt-3 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C84B31] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>

              {nextMilestone && (
                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#C84B31]">
                    Next Milestone · {nextMilestone.estimatedHours}h
                  </div>
                  <div className="text-sm font-medium text-[#F6F3EC] mt-1">
                    {nextMilestone.title}
                  </div>
                  <p className="text-xs text-[#EAE4D8]/70 mt-1 line-clamp-2">
                    {nextMilestone.deliverable}
                  </p>
                </div>
              )}

              <KineticButton
                label="Open Roadmap"
                variant="signal"
                icon={<RouteIcon className="w-4 h-4" />}
                onClick={() => onNavigate("roadmap")}
                className="w-full justify-between"
              />
            </>
          ) : (
            <div className="flex flex-col justify-between h-full gap-6">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#EAE4D8]/60">
                  Learning Plan
                </span>
                <h2 className="font-display text-3xl text-[#F6F3EC] mt-1">
                  No Roadmap Yet
                </h2>
                <p className="text-xs text-[#EAE4D8]/70 mt-3 leading-relaxed">
                  Adopt a target role in Career Tracks to generate a phase-by-phase learning roadmap.
                </p>
              </div>
              <KineticButton
                label="Choose Target Role"
                variant="signal"
                icon={<LayersIcon className="w-4 h-4" />}
                onClick={() => onNavigate("trajectories")}
                className="w-full justify-between"
              />
            </div>
          )}
        </DoubleBezel>
      </section>
    </div>
  );
}
