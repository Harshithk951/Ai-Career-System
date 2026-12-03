"use client";

import React from "react";
import { DoubleBezel } from "@/components/DoubleBezel";
import { ArrowUpRightIcon, CheckIcon } from "@/components/Icons";
import { CareerRoadmap, MilestoneStatus, RoadmapMilestone } from "@/types/career";

interface RoadmapViewProps {
  roadmap: CareerRoadmap | null;
  onUpdateMilestone: (
    milestoneId: string,
    status: MilestoneStatus
  ) => Promise<void>;
  updatingId: string | null;
}

const STATUS_META: Record<
  MilestoneStatus,
  { label: string; badgeClass: string }
> = {
  todo: {
    label: "Queued",
    badgeClass: "bg-[#EAE4D8] text-[#4A463E]",
  },
  in_progress: {
    label: "In Progress",
    badgeClass: "bg-[#C84B31]/15 text-[#C84B31]",
  },
  done: {
    label: "Completed",
    badgeClass: "bg-[#2D5A43] text-[#FDFCF9]",
  },
};

export function RoadmapView({
  roadmap,
  onUpdateMilestone,
  updatingId,
}: RoadmapViewProps) {
  if (!roadmap) {
    return (
      <DoubleBezel coreClassName="p-10 text-center">
        <p className="font-display text-3xl text-[#141311]">
          No active transition roadmap selected.
        </p>
        <p className="text-sm text-[#4A463E] mt-2">
          Visit Trajectories to adopt a target role.
        </p>
      </DoubleBezel>
    );
  }

  const completedHours = roadmap.milestones
    .filter((m) => m.status === "done")
    .reduce((sum, m) => sum + m.estimatedHours, 0);
  const doneCount = roadmap.milestones.filter((m) => m.status === "done").length;
  const pct =
    roadmap.milestones.length > 0
      ? Math.round((doneCount / roadmap.milestones.length) * 100)
      : 0;

  // Group milestones by phase
  const phasesMap = new Map<
    number,
    { phaseTitle: string; items: RoadmapMilestone[] }
  >();
  for (const ms of roadmap.milestones) {
    const existing = phasesMap.get(ms.phaseNumber);
    if (existing) {
      existing.items.push(ms);
    } else {
      phasesMap.set(ms.phaseNumber, {
        phaseTitle: ms.phaseTitle,
        items: [ms],
      });
    }
  }
  const phases = Array.from(phasesMap.entries()).sort((a, b) => a[0] - b[0]);

  return (
    <div className="space-y-6 animate-rise">
      {/* Header Telemetry */}
      <DoubleBezel tone="obsidian" coreClassName="p-7 sm:p-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#EAE4D8]/60">
              Active Transition Roadmap
            </span>
            <h1 className="font-display text-4xl sm:text-5xl text-[#F6F3EC] mt-1">
              {roadmap.roleTitle}
            </h1>
            <p className="text-sm text-[#EAE4D8]/75 mt-2">
              Proof-of-work deliverables sequenced to eliminate hiring objections.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#EAE4D8]/60">
                Effort Logged
              </div>
              <div className="font-mono-tabular text-2xl text-[#F6F3EC] mt-0.5">
                {completedHours}/{roadmap.totalHours}h
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#EAE4D8]/60">
                Progress
              </div>
              <div className="font-mono-tabular text-2xl text-[#C84B31] mt-0.5">
                {pct}%
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#C84B31] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
            style={{ width: `${pct}%` }}
          />
        </div>
      </DoubleBezel>

      {/* Phases */}
      <div className="space-y-6">
        {phases.map(([phaseNumber, group]) => (
          <DoubleBezel key={phaseNumber} coreClassName="p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#141311]/[0.08] pb-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-[#C84B31]">
                  Phase 0{phaseNumber}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl text-[#141311]">
                  {group.phaseTitle}
                </h2>
              </div>
              <span className="font-mono-tabular text-xs text-[#6E685C]">
                {group.items.filter((i) => i.status === "done").length}/
                {group.items.length} done
              </span>
            </div>

            <div className="space-y-4">
              {group.items.map((ms) => (
                <div
                  key={ms.id}
                  className={`rounded-2xl p-5 border transition-colors ${
                    ms.status === "done"
                      ? "bg-[#2D5A43]/[0.04] border-[#2D5A43]/20"
                      : "bg-[#F6F3EC]/70 border-[#141311]/[0.07]"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_META[ms.status].badgeClass}`}
                        >
                          {STATUS_META[ms.status].label}
                        </span>
                        <span className="font-mono-tabular text-xs text-[#6E685C]">
                          ~{ms.estimatedHours} hrs
                        </span>
                      </div>

                      <h3 className="font-display text-2xl text-[#141311]">
                        {ms.title}
                      </h3>

                      <p className="text-sm text-[#4A463E] leading-relaxed">
                        {ms.description}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                        <div>
                          <span className="text-[#6E685C]">Deliverable: </span>
                          <span className="font-medium text-[#141311]">
                            {ms.deliverable}
                          </span>
                        </div>
                        <a
                          href={ms.resourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#C84B31] hover:underline"
                        >
                          <span>{ms.resourceTitle}</span>
                          <ArrowUpRightIcon className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    {/* Status Controls */}
                    <div className="grid grid-cols-3 sm:flex sm:flex-col gap-1.5 shrink-0 w-full sm:w-auto">
                      {(["todo", "in_progress", "done"] as MilestoneStatus[]).map(
                        (st) => {
                          const active = ms.status === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              disabled={updatingId === ms.id}
                              onClick={() => onUpdateMilestone(ms.id, st)}
                              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 sm:px-3.5 py-2 sm:py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                                active
                                  ? st === "done"
                                    ? "bg-[#2D5A43] text-[#FDFCF9]"
                                    : st === "in_progress"
                                    ? "bg-[#C84B31] text-[#FDFCF9]"
                                    : "bg-[#141311] text-[#F6F3EC]"
                                  : "bg-[#FDFCF9] text-[#4A463E] ring-1 ring-[#141311]/10 hover:bg-[#EAE4D8]"
                              }`}
                            >
                              {st === "done" && active && (
                                <CheckIcon className="w-3 h-3" />
                              )}
                              <span>{STATUS_META[st].label}</span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DoubleBezel>
        ))}
      </div>
    </div>
  );
}
