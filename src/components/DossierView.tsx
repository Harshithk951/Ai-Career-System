"use client";

import React, { useState } from "react";
import { DoubleBezel, KineticButton } from "@/components/DoubleBezel";
import {
  CheckIcon,
  PlusIcon,
  SparkleIcon,
  TrashIcon,
} from "@/components/Icons";
import {
  CareerProfile,
  DimensionKey,
  DimensionsMap,
  SkillEntry,
} from "@/types/career";

interface DossierViewProps {
  profile: CareerProfile;
  onSaveProfile: (
    updates: Partial<CareerProfile> & { parseResume?: boolean }
  ) => Promise<void>;
  onResetProfile: () => Promise<void>;
  saving: boolean;
}

const VALUE_OPTIONS = [
  "High Autonomy",
  "Deep Craft",
  "User Impact",
  "Rapid Iteration",
  "Technical Rigor",
  "Systems Leverage",
  "Mentorship",
  "Strategic Clarity",
  "Scale",
];

const DIMENSION_META: Array<{
  key: DimensionKey;
  label: string;
  hint: string;
}> = [
  { key: "systems", label: "Systems & Architecture", hint: "Distributed infra, APIs, reliability" },
  { key: "product", label: "Product Judgment", hint: "Discovery, user framing, prioritization" },
  { key: "analytics", label: "Analytics & AI Rigor", hint: "Evals, experimentation, data modeling" },
  { key: "leadership", label: "Technical Leadership", hint: "RFCs, alignment, mentoring" },
  { key: "craft", label: "Execution & Design Craft", hint: "UX fidelity, polish, developer ergonomics" },
];

export function DossierView({
  profile,
  onSaveProfile,
  onResetProfile,
  saving,
}: DossierViewProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [headline, setHeadline] = useState(profile.headline);
  const [currentRole, setCurrentRole] = useState(profile.currentRole);
  const [yearsExperience, setYearsExperience] = useState(profile.yearsExperience);
  const [locationPref, setLocationPref] = useState(profile.locationPref);
  const [targetCompensation, setTargetCompensation] = useState(
    profile.targetCompensation
  );
  const [resumeText, setResumeText] = useState(profile.resumeText);
  const [skills, setSkills] = useState<SkillEntry[]>(profile.skills);
  const [dimensions, setDimensions] = useState<DimensionsMap>(profile.dimensions);
  const [workValues, setWorkValues] = useState<string[]>(profile.workValues);

  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCategory, setNewSkillCategory] =
    useState<SkillEntry["category"]>("ai_data");
  const [newSkillLevel, setNewSkillLevel] = useState(3);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleAddSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillName("");
      return;
    }
    setSkills((prev) => [
      ...prev,
      { name: trimmed, level: newSkillLevel, category: newSkillCategory },
    ]);
    setNewSkillName("");
  };

  const handleSkillLevel = (index: number, level: number) => {
    setSkills((prev) =>
      prev.map((s, i) => (i === index ? { ...s, level } : s))
    );
  };

  const handleRemoveSkill = (index: number) => {
    setSkills((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleValue = (val: string) => {
    setWorkValues((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
    );
  };

  const handleSave = async (parseResume = false) => {
    await onSaveProfile({
      fullName,
      headline,
      currentRole,
      yearsExperience: Number(yearsExperience) || 1,
      locationPref,
      targetCompensation,
      resumeText,
      skills,
      dimensions,
      workValues,
      parseResume,
    });
    setSavedNotice(
      parseResume
        ? "Resume parsed, skills extracted, and career matches recalculated."
        : "Dossier saved and career matches recalculated."
    );
    setTimeout(() => setSavedNotice(null), 4000);
  };

  return (
    <div className="space-y-6 animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E685C]">
            Profile & Intake
          </span>
          <h1 className="font-display text-4xl sm:text-5xl text-[#141311] mt-1">
            Career Profile
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2D5A43]/10 text-[#2D5A43] px-3.5 py-1.5 text-xs font-medium">
              <CheckIcon className="w-3.5 h-3.5" />
              {savedNotice}
            </span>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={onResetProfile}
            className="rounded-full px-4 py-2 text-xs font-medium text-[#6E685C] hover:text-[#C84B31] ring-1 ring-[#141311]/10 bg-[#FDFCF9] cursor-pointer transition-colors"
          >
            Reset Profile
          </button>
          <KineticButton
            label={saving ? "Recalculating..." : "Save & Compute Matches"}
            disabled={saving}
            icon={<CheckIcon className="w-4 h-4" />}
            onClick={() => handleSave(false)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Identity & Resume Extractor */}
        <div className="lg:col-span-6 space-y-6">
          <DoubleBezel coreClassName="p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl text-[#141311]">
              Profile Coordinates
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-medium text-[#4A463E]">
                  Full Name
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-sm text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#4A463E]">
                  Current Role
                </span>
                <input
                  type="text"
                  value={currentRole}
                  onChange={(e) => setCurrentRole(e.target.value)}
                  className="mt-1.5 w-full rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-sm text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#4A463E]">
                  Years of Experience
                </span>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-sm font-mono-tabular text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#4A463E]">
                  Target Compensation
                </span>
                <input
                  type="text"
                  value={targetCompensation}
                  onChange={(e) => setTargetCompensation(e.target.value)}
                  className="mt-1.5 w-full rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-sm font-mono-tabular text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-[#4A463E]">
                Location / Work Mode
              </span>
              <input
                type="text"
                value={locationPref}
                onChange={(e) => setLocationPref(e.target.value)}
                className="mt-1.5 w-full rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-sm text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#4A463E]">
                Career Thesis / Headline
              </span>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-1.5 w-full rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-sm text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
              />
            </label>
          </DoubleBezel>

          {/* Resume Intake & Extractor */}
          <DoubleBezel coreClassName="p-6 sm:p-8 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-[#141311]">
                  Resume & Experience Parser
                </h2>
                <p className="text-xs text-[#6E685C] mt-1">
                  Paste your CV or summary—Atlas extracts technical signals, experience years, and capability boosts.
                </p>
              </div>
            </div>

            <label className="block">
              <span className="sr-only">Resume or background text</span>
              <textarea
                rows={5}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste resume bullets, projects, stack, and measurable outcomes..."
                className="w-full rounded-2xl bg-[#F6F3EC] p-4 text-sm leading-relaxed text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
              />
            </label>

            <KineticButton
              label={saving ? "Parsing..." : "Extract Skills & Recompute"}
              variant="signal"
              disabled={saving}
              icon={<SparkleIcon className="w-4 h-4" />}
              onClick={() => handleSave(true)}
            />
          </DoubleBezel>
        </div>

        {/* Right: Skill Inventory & 5-Axis Capability Sliders */}
        <div className="lg:col-span-6 space-y-6">
          <DoubleBezel coreClassName="p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#141311]">
                Verified Skill Inventory
              </h2>
              <span className="font-mono-tabular text-xs text-[#6E685C]">
                {skills.length} skills · 1–5 scale
              </span>
            </div>

            {/* Add Skill Bar */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
              <input
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add skill (e.g., Python & PyTorch, System Architecture)"
                aria-label="New skill name"
                className="w-full sm:flex-1 sm:min-w-[180px] rounded-full bg-[#F6F3EC] px-4 py-2.5 sm:py-2 text-sm sm:text-xs text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
              />
              <div className="flex items-center gap-2">
                <select
                  value={newSkillCategory}
                  onChange={(e) =>
                    setNewSkillCategory(e.target.value as SkillEntry["category"])
                  }
                  aria-label="Skill category"
                  className="flex-1 sm:flex-none rounded-full bg-[#F6F3EC] px-3 py-2.5 sm:py-2 text-xs text-[#141311] ring-1 ring-[#141311]/10"
                >
                  <option value="engineering">Engineering</option>
                  <option value="ai_data">AI & Data</option>
                  <option value="product">Product</option>
                  <option value="design">Design</option>
                  <option value="leadership">Leadership</option>
                </select>
                <select
                  value={newSkillLevel}
                  onChange={(e) => setNewSkillLevel(Number(e.target.value))}
                  aria-label="Skill proficiency level"
                  className="rounded-full bg-[#F6F3EC] px-3 py-2.5 sm:py-2 text-xs font-mono-tabular text-[#141311] ring-1 ring-[#141311]/10"
                >
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Lvl {lvl}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  aria-label="Add skill"
                  className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#141311] text-[#F6F3EC] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#C84B31] transition-colors"
                >
                  <PlusIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
              {skills.length === 0 ? (
                <p className="rounded-xl bg-[#F6F3EC] p-4 text-xs text-[#6E685C] text-center">
                  No skills added yet. Paste your resume on the left or add skills above.
                </p>
              ) : null}
              {skills.map((skill, idx) => (
                <div
                  key={`${skill.name}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 rounded-xl bg-[#F6F3EC]/85 px-3.5 py-3 sm:py-2.5 border border-[#141311]/[0.06]"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#141311] truncate">
                      {skill.name}
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.15em] text-[#6E685C]">
                      {skill.category.replace("_", " ")}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <div className="flex items-center gap-1.5 sm:gap-1" role="group" aria-label={`${skill.name} proficiency`}>
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handleSkillLevel(idx, lvl)}
                          className={`w-8 h-8 sm:w-6 sm:h-6 rounded-full font-mono-tabular text-xs sm:text-[11px] cursor-pointer transition-colors ${
                            skill.level >= lvl
                              ? "bg-[#141311] text-[#F6F3EC]"
                              : "bg-[#EAE4D8] text-[#6E685C] hover:bg-[#DFD7C8]"
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(idx)}
                      aria-label={`Remove ${skill.name}`}
                      className="w-8 h-8 sm:w-auto sm:h-auto sm:p-1.5 flex items-center justify-center text-[#6E685C] hover:text-[#C84B31] cursor-pointer"
                    >
                      <TrashIcon className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </DoubleBezel>

          {/* 5-Axis Diagnostic Calibration & Work Values */}
          <DoubleBezel coreClassName="p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl text-[#141311]">
              5-Axis Capability & Values
            </h2>

            <div className="space-y-3.5">
              {DIMENSION_META.map((dim) => (
                <label key={dim.key} className="block">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-[#141311]">
                      {dim.label}
                      <span className="text-[#6E685C] font-normal ml-2 hidden sm:inline">
                        {dim.hint}
                      </span>
                    </span>
                    <span className="font-mono-tabular font-medium text-[#C84B31]">
                      {dimensions[dim.key]}/100
                    </span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={98}
                    value={dimensions[dim.key]}
                    onChange={(e) =>
                      setDimensions((prev) => ({
                        ...prev,
                        [dim.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#C84B31] cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className="pt-2 border-t border-[#141311]/[0.08]">
              <div className="text-xs font-medium text-[#4A463E] mb-2.5">
                Core Career Values
              </div>
              <div className="flex flex-wrap gap-2">
                {VALUE_OPTIONS.map((val) => {
                  const selected = workValues.includes(val);
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => toggleValue(val)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        selected
                          ? "bg-[#2D5A43] text-[#FDFCF9]"
                          : "bg-[#F6F3EC] text-[#4A463E] ring-1 ring-[#141311]/10 hover:bg-[#EAE4D8]"
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          </DoubleBezel>
        </div>
      </div>
    </div>
  );
}
