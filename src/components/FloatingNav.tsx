"use client";

import React, { useState } from "react";
import {
  CompassIcon,
  LayersIcon,
  RouteIcon,
  SlidersIcon,
  SparkleIcon,
} from "@/components/Icons";

export type WorkspaceTab =
  | "overview"
  | "dossier"
  | "trajectories"
  | "roadmap"
  | "studio";

interface FloatingNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  targetRoleTitle: string | null;
  matchScore: number | null;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: "overview", label: "Overview", icon: <CompassIcon className="w-3.5 h-3.5" /> },
  { id: "dossier", label: "Dossier", icon: <SlidersIcon className="w-3.5 h-3.5" /> },
  { id: "trajectories", label: "Trajectories", icon: <LayersIcon className="w-3.5 h-3.5" /> },
  { id: "roadmap", label: "Roadmap", icon: <RouteIcon className="w-3.5 h-3.5" /> },
  { id: "studio", label: "AI Studio", icon: <SparkleIcon className="w-3.5 h-3.5" /> },
];

export function FloatingNav({
  activeTab,
  onSelectTab,
  targetRoleTitle,
  matchScore,
}: FloatingNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-4 z-30 mx-auto max-w-6xl px-4">
        <div className="mx-auto flex items-center justify-between gap-3 rounded-full bg-[#FDFCF9]/88 backdrop-blur-xl px-3 py-2 ring-1 ring-[#141311]/[0.08] shadow-[0_12px_36px_-18px_rgba(20,19,17,0.22)]">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => handleSelect("overview")}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84B31]"
          >
            <span className="w-7 h-7 rounded-full bg-[#141311] text-[#F6F3EC] flex items-center justify-center">
              <CompassIcon className="w-3.5 h-3.5" />
            </span>
            <span className="font-display text-xl tracking-tight text-[#141311]">
              Atlas
            </span>
          </button>

          {/* Desktop Fluid Pill Tabs */}
          <nav
            aria-label="Primary workspace navigation"
            className="hidden md:flex items-center gap-1 rounded-full bg-[#EAE4D8]/65 p-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-all duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-2 focus-visible:outline-[#C84B31] ${
                    active
                      ? "bg-[#141311] text-[#F6F3EC] shadow-xs"
                      : "text-[#4A463E] hover:text-[#141311] hover:bg-[#FDFCF9]/70"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Status Pill + Mobile Morph Trigger */}
          <div className="flex items-center gap-2">
            {targetRoleTitle ? (
              <div className="hidden lg:flex items-center gap-2 rounded-full bg-[#F6F3EC] px-3 py-1.5 border border-[#141311]/[0.07]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43]" />
                <span className="text-[11px] font-medium text-[#4A463E] max-w-[150px] truncate">
                  {targetRoleTitle}
                </span>
                {matchScore !== null && (
                  <span className="font-mono-tabular text-[11px] font-medium text-[#141311]">
                    {matchScore}%
                  </span>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleSelect("dossier")}
                className="hidden lg:inline-flex items-center gap-2 rounded-full bg-[#F6F3EC] px-3 py-1.5 border border-[#141311]/[0.07] text-[11px] font-medium text-[#4A463E] hover:text-[#141311] cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#C84B31]" />
                <span>Setup Profile</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className="md:hidden relative w-10 h-10 rounded-full bg-[#EAE4D8]/80 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84B31]"
            >
              <span
                className={`absolute w-4 h-[1.5px] bg-[#141311] transition-transform duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  mobileOpen ? "rotate-45 translate-y-0" : "-translate-y-1"
                }`}
              />
              <span
                className={`absolute w-4 h-[1.5px] bg-[#141311] transition-transform duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  mobileOpen ? "-rotate-45 translate-y-0" : "translate-y-1"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Glass Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 md:hidden bg-[#F6F3EC]/92 backdrop-blur-2xl pt-24 px-6 pb-10 flex flex-col justify-between"
          role="dialog"
          aria-label="Mobile Navigation"
        >
          <div className="flex flex-col gap-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#6E685C] mb-2">
              Workspace Modules
            </p>
            {NAV_ITEMS.map((item, idx) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  style={{ transitionDelay: `${idx * 45}ms` }}
                  className={`flex items-center justify-between rounded-2xl px-5 py-4 text-left transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] cursor-pointer ${
                    active
                      ? "bg-[#141311] text-[#F6F3EC]"
                      : "bg-[#EAE4D8]/70 text-[#141311]"
                  }`}
                >
                  <span className="flex items-center gap-3 font-display text-2xl">
                    {item.icon}
                    {item.label}
                  </span>
                  <span className="font-mono-tabular text-xs opacity-70">
                    0{idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="rounded-2xl bg-[#EAE4D8]/80 p-4 text-xs text-[#4A463E]">
            {targetRoleTitle ? (
              <>
                Active Target: <strong className="text-[#141311]">{targetRoleTitle}</strong>
                {matchScore !== null ? ` (${matchScore}% readiness)` : ""}
              </>
            ) : (
              "Complete your profile in Dossier to calculate role matches."
            )}
          </div>
        </div>
      )}
    </>
  );
}
