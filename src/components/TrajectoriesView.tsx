"use client";

import React, { useState } from "react";
import { DoubleBezel, KineticButton } from "@/components/DoubleBezel";
import { ArrowUpRightIcon, CheckIcon } from "@/components/Icons";
import { SkillCartography } from "@/components/SkillCartography";
import { ROLE_BLUEPRINTS } from "@/lib/career-catalog";
import { CareerMatch, DimensionsMap } from "@/types/career";

interface TrajectoriesViewProps {
  matches: CareerMatch[];
  userDimensions: DimensionsMap;
  onAdoptRole: (roleSlug: string) => Promise<void>;
  switchingSlug: string | null;
}

export function TrajectoriesView({
  matches,
  userDimensions,
  onAdoptRole,
  switchingSlug,
}: TrajectoriesViewProps) {
  const hasPersonalMatches = matches.length > 0;
  const displayTracks: CareerMatch[] = hasPersonalMatches
    ? matches
    : ROLE_BLUEPRINTS.map((role) => ({
        id: `catalog_${role.slug}`,
        profileId: "catalog",
        roleSlug: role.slug,
        roleTitle: role.title,
        category: role.category,
        matchScore: 0,
        readinessWeeks: 0,
        salaryRange: role.salaryRange,
        demandSignal: role.demandSignal,
        matchedSkills: [],
        gapSkills: role.requiredSkills.map((req) => ({
          skill: req.name,
          currentLevel: 0,
          requiredLevel: req.requiredLevel,
          priority: req.weight >= 1.3 ? "critical" : "high",
        })),
        targetDimensions: role.targetDimensions,
        rationale: role.summary,
        isTarget: false,
        createdAt: "",
      }));

  const [selectedSlug, setSelectedSlug] = useState(
    displayTracks.find((m) => m.isTarget)?.roleSlug ?? displayTracks[0]?.roleSlug
  );
  const [demandFilter, setDemandFilter] = useState<string>("All");

  const filtered =
    demandFilter === "All"
      ? displayTracks
      : displayTracks.filter((m) => m.demandSignal === demandFilter);

  const selectedMatch =
    displayTracks.find((m) => m.roleSlug === selectedSlug) ?? displayTracks[0];

  return (
    <div className="space-y-6 animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E685C]">
            Role Cartography
          </span>
          <h1 className="font-display text-4xl sm:text-5xl text-[#141311] mt-1">
            Matched Career Trajectories
          </h1>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-[#EAE4D8]/80 p-1">
          {["All", "Surging", "High", "Steady"].map((signal) => (
            <button
              key={signal}
              type="button"
              onClick={() => setDemandFilter(signal)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                demandFilter === signal
                  ? "bg-[#141311] text-[#F6F3EC]"
                  : "text-[#4A463E] hover:text-[#141311]"
              }`}
            >
              {signal}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ranked List */}
        <div className="lg:col-span-7 space-y-4">
          {filtered.map((match) => {
            const isSelected = selectedMatch?.roleSlug === match.roleSlug;
            return (
              <DoubleBezel
                key={match.id}
                tone={isSelected ? "stone" : "alabaster"}
                coreClassName={`p-5 sm:p-6 transition-colors ${
                  isSelected ? "ring-1 ring-[#C84B31]/45" : ""
                }`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedSlug(match.roleSlug)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedSlug(match.roleSlug);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E685C]">
                          {match.category}
                        </span>
                        {match.isTarget && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#2D5A43] text-[#FDFCF9] px-2.5 py-0.5 text-[10px] font-medium">
                            <CheckIcon className="w-3 h-3" />
                            Active Target
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl text-[#141311] mt-1">
                        {match.roleTitle}
                      </h2>
                    </div>

                    <div className="text-right">
                      {hasPersonalMatches ? (
                        <>
                          <div className="font-mono-tabular text-2xl font-medium text-[#C84B31]">
                            {match.matchScore}%
                          </div>
                          <div className="font-mono-tabular text-[11px] text-[#6E685C]">
                            ~{match.readinessWeeks} weeks
                          </div>
                        </>
                      ) : (
                        <span className="font-mono-tabular text-xs text-[#6E685C]">
                          Catalog Track
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-[#4A463E] mt-3 leading-relaxed">
                    {match.rationale}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#141311]/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 font-mono-tabular text-[#141311]">
                      <span>{match.salaryRange}</span>
                      <span className="text-[#6E685C]">·</span>
                      <span className="text-[#2D5A43]">{match.demandSignal} Demand</span>
                    </div>

                    {!match.isTarget && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAdoptRole(match.roleSlug);
                        }}
                        disabled={switchingSlug === match.roleSlug}
                        className="inline-flex items-center gap-1 font-medium text-[#C84B31] hover:underline cursor-pointer"
                      >
                        <span>
                          {switchingSlug === match.roleSlug
                            ? "Building Roadmap..."
                            : "Adopt Target Roadmap"}
                        </span>
                        <ArrowUpRightIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </DoubleBezel>
            );
          })}
        </div>

        {/* Selected Trajectory Inspector */}
        {selectedMatch && (
          <DoubleBezel
            className="lg:col-span-5 lg:sticky lg:top-24"
            coreClassName="p-6 sm:p-8 space-y-6"
          >
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E685C]">
                Trajectory Inspector
              </span>
              <h2 className="font-display text-3xl text-[#141311] mt-1">
                {selectedMatch.roleTitle}
              </h2>
              <p className="font-mono-tabular text-xs text-[#4A463E] mt-1">
                {selectedMatch.salaryRange} · {selectedMatch.readinessWeeks}-week ramp
              </p>
            </div>

            <SkillCartography
              userDimensions={userDimensions}
              targetDimensions={selectedMatch.targetDimensions}
              targetLabel={selectedMatch.roleTitle}
            />

            {/* Skill Gap Breakdown */}
            <div className="space-y-3 pt-2 border-t border-[#141311]/[0.08]">
              <div className="text-xs font-medium uppercase tracking-[0.15em] text-[#4A463E]">
                Skill Gap Calibration
              </div>
              {selectedMatch.gapSkills.length === 0 ? (
                <p className="text-xs text-[#2D5A43] bg-[#2D5A43]/10 rounded-xl p-3">
                  All baseline role requirements satisfied—focus on flagship portfolio differentiation.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedMatch.gapSkills.map((gap) => (
                    <div
                      key={gap.skill}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-medium text-[#141311]">
                          {gap.skill}
                        </span>
                        <span
                          className={`ml-2 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                            gap.priority === "critical"
                              ? "bg-[#C84B31]/15 text-[#C84B31]"
                              : gap.priority === "high"
                              ? "bg-[#A96A14]/15 text-[#A96A14]"
                              : "bg-[#EAE4D8] text-[#4A463E]"
                          }`}
                        >
                          {gap.priority}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-[#4A463E]">
                        {gap.currentLevel}/5 → {gap.requiredLevel}/5
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!selectedMatch.isTarget && (
              <KineticButton
                label={
                  switchingSlug === selectedMatch.roleSlug
                    ? "Generating Roadmap..."
                    : "Adopt as Active Roadmap"
                }
                variant="signal"
                disabled={switchingSlug === selectedMatch.roleSlug}
                icon={<ArrowUpRightIcon className="w-4 h-4" />}
                onClick={() => onAdoptRole(selectedMatch.roleSlug)}
                className="w-full justify-between"
              />
            )}
          </DoubleBezel>
        )}
      </div>
    </div>
  );
}
