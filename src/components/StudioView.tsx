"use client";

import React, { useEffect, useState } from "react";
import { DoubleBezel, KineticButton } from "@/components/DoubleBezel";
import {
  ArrowUpRightIcon,
  CheckIcon,
  MicIcon,
  SparkleIcon,
} from "@/components/Icons";
import {
  CareerMatch,
  MentorMode,
  MentorSession,
  MockInterviewRecord,
} from "@/types/career";

interface StudioViewProps {
  mentorSession: MentorSession;
  interviews: MockInterviewRecord[];
  targetMatch: CareerMatch | null;
  llmConfigured: boolean;
  onSendMessage: (message: string, mode: MentorMode) => Promise<void>;
  onSubmitInterview: (payload: {
    roleTitle: string;
    question: string;
    category: MockInterviewRecord["category"];
    userAnswer: string;
  }) => Promise<MockInterviewRecord>;
}

const MODES: Array<{ id: MentorMode; label: string; promptPlaceholder: string }> = [
  {
    id: "strategy",
    label: "Transition Strategy",
    promptPlaceholder: "Ask how to close your top skill gap or sequence the next 30 days...",
  },
  {
    id: "resume",
    label: "Resume Rewrite",
    promptPlaceholder: "Paste a resume bullet to upgrade for impact & ATS clarity...",
  },
  {
    id: "negotiation",
    label: "Offer & Comp",
    promptPlaceholder: "Ask for a recruiter screen script or counter-offer framing...",
  },
  {
    id: "interview",
    label: "Loop Prep",
    promptPlaceholder: "Ask what hiring committees will probe hardest in your background...",
  },
];

const QUICK_PROMPTS: Record<MentorMode, string[]> = {
  strategy: [
    "What is my highest-leverage 14-day sprint right now?",
    "How do I frame my current role for this target track?",
  ],
  resume: [
    "Upgrade my frontend architecture experience for an AI Product Engineer CV",
    "How should I present my prototype LLM work as production impact?",
  ],
  negotiation: [
    "Give me a recruiter compensation screen script for $210k+ total comp",
    "How do I negotiate equity and a 6-month scope review?",
  ],
  interview: [
    "What are the 3 toughest objections interviewers will have about my profile?",
    "Give me a system design checklist for AI product interviews",
  ],
};

export function StudioView({
  mentorSession,
  interviews,
  targetMatch,
  llmConfigured,
  onSendMessage,
  onSubmitInterview,
}: StudioViewProps) {
  const [mode, setMode] = useState<MentorMode>(mentorSession.mode ?? "strategy");
  const [mobilePanel, setMobilePanel] = useState<"advisor" | "interview">("advisor");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  // Interview lab state
  const [prompts, setPrompts] = useState<
    Array<{ category: MockInterviewRecord["category"]; question: string }>
  >([]);
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [grading, setGrading] = useState(false);
  const [latestResult, setLatestResult] = useState<MockInterviewRecord | null>(
    interviews[0] ?? null
  );
  const [interviewError, setInterviewError] = useState<string | null>(null);

  const targetRoleSlug = targetMatch?.roleSlug ?? "ai-product-engineer";
  const targetRoleTitle = targetMatch?.roleTitle ?? "General Engineering & Product";

  useEffect(() => {
    let active = true;
    fetch(`/api/interview?roleSlug=${encodeURIComponent(targetRoleSlug)}`)
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.prompts)) {
          setPrompts(data.prompts);
          setSelectedPromptIdx(0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [targetRoleSlug]);

  const activeModeMeta = MODES.find((m) => m.id === mode) ?? MODES[0];
  const currentPrompt = prompts[selectedPromptIdx] ?? {
    category: "Architecture" as const,
    question:
      "Walk through how you design an AI-assisted workflow with strict latency budgets and verifiable output quality.",
  };

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;
    setSending(true);
    if (!textOverride) setInput("");
    try {
      await onSendMessage(text, mode);
    } finally {
      setSending(false);
    }
  };

  const handleGrade = async () => {
    setInterviewError(null);
    if (userAnswer.trim().length < 15) {
      setInterviewError("Write at least 2–3 sentences so the STAR rubric can evaluate your response.");
      return;
    }
    setGrading(true);
    try {
      const result = await onSubmitInterview({
        roleTitle: targetRoleTitle,
        question: currentPrompt.question,
        category: currentPrompt.category,
        userAnswer,
      });
      setLatestResult(result);
    } catch (err) {
      setInterviewError(
        err instanceof Error ? err.message : "Could not evaluate response."
      );
    } finally {
      setGrading(false);
    }
  };

  return (
    <div className="space-y-6 animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E685C]">
            Advisor & Interview Lab
          </span>
          <h1 className="font-display text-4xl sm:text-5xl text-[#141311] mt-1">
            AI Career Studio
          </h1>
        </div>
        <span className="rounded-full bg-[#EAE4D8] px-3.5 py-1.5 text-xs font-medium text-[#4A463E]">
          Engine:{" "}
          <strong className="text-[#141311]">
            {llmConfigured ? "Live LLM + Profile Context" : "Local Career Engine"}
          </strong>
        </span>
      </div>

      {/* Mobile Panel Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#EAE4D8]/80 p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePanel("advisor")}
          className={`rounded-full py-2 text-xs font-medium cursor-pointer transition-colors ${
            mobilePanel === "advisor"
              ? "bg-[#141311] text-[#F6F3EC]"
              : "text-[#4A463E]"
          }`}
        >
          Career Advisor
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel("interview")}
          className={`rounded-full py-2 text-xs font-medium cursor-pointer transition-colors ${
            mobilePanel === "interview"
              ? "bg-[#141311] text-[#F6F3EC]"
              : "text-[#4A463E]"
          }`}
        >
          Mock Interviews
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Career Advisor */}
        <DoubleBezel
          className={`lg:col-span-7 ${mobilePanel === "advisor" ? "block" : "hidden lg:block"}`}
          coreClassName="p-5 sm:p-8 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141311]/[0.08] pb-4">
            <div>
              <h2 className="font-display text-2xl text-[#141311]">
                Career Advisor
              </h2>
              <p className="text-xs text-[#6E685C]">
                {targetMatch
                  ? `Context: ${targetRoleTitle} target & active roadmap.`
                  : "Ask about transition strategy, resume bullets, or offer negotiation."}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    mode === m.id
                      ? "bg-[#141311] text-[#F6F3EC]"
                      : "bg-[#F6F3EC] text-[#4A463E] hover:bg-[#EAE4D8]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="space-y-4 max-h-[440px] overflow-y-auto pr-1">
            {mentorSession.messages.length === 0 && (
              <div className="rounded-2xl bg-[#F6F3EC] p-5 border border-[#141311]/[0.07] text-xs text-[#4A463E]">
                No messages yet. Pick a quick prompt below or ask a specific question about your target role, resume, or compensation.
              </div>
            )}
            {mentorSession.messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-2xl p-4 sm:p-5 ${
                  msg.role === "user"
                    ? "bg-[#141311] text-[#F6F3EC] ml-6 sm:ml-12"
                    : "bg-[#F6F3EC] text-[#141311] border border-[#141311]/[0.07] mr-2 sm:mr-6"
                }`}
              >
                <div className="text-[10px] uppercase tracking-[0.18em] opacity-60 mb-1.5">
                  {msg.role === "user" ? "You" : "Atlas Strategist"}
                </div>
                <div className="text-sm leading-relaxed whitespace-pre-line">
                  {msg.content}
                </div>

                {msg.structured && (
                  <div className="mt-4 rounded-xl bg-[#FDFCF9] p-4 border border-[#141311]/[0.08] space-y-2.5">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-[#C84B31] font-medium">
                      {msg.structured.label}
                    </div>
                    <div className="font-display text-xl text-[#141311]">
                      {msg.structured.headline}
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#4A463E]">
                      {msg.structured.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#2D5A43] shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    {msg.structured.nextAction && (
                      <div className="pt-2 border-t border-[#141311]/[0.07] text-xs font-medium text-[#2D5A43]">
                        Next move: {msg.structured.nextAction}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS[mode].map((q) => (
              <button
                key={q}
                type="button"
                disabled={sending}
                onClick={() => handleSend(q)}
                className="rounded-full bg-[#EAE4D8]/75 hover:bg-[#EAE4D8] px-3 py-1.5 text-xs text-[#141311] text-left cursor-pointer transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-[#141311]/[0.08]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={activeModeMeta.promptPlaceholder}
              aria-label="Message Atlas Career Strategist"
              className="flex-1 rounded-full bg-[#F6F3EC] px-4 py-3 text-sm text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
            />
            <KineticButton
              type="submit"
              label={sending ? "Thinking..." : "Consult"}
              variant="signal"
              disabled={sending || !input.trim()}
              icon={<SparkleIcon className="w-4 h-4" />}
            />
          </form>
        </DoubleBezel>

        {/* Right: Mock Interview STAR Rubric Studio */}
        <DoubleBezel
          className={`lg:col-span-5 ${mobilePanel === "interview" ? "block" : "hidden lg:block"}`}
          coreClassName="p-5 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-[#141311]">
                Mock Interview Studio
              </h2>
              <p className="text-xs text-[#6E685C]">
                Evaluated on Situation, Task, Action & Result impact.
              </p>
            </div>
            <span className="w-9 h-9 rounded-full bg-[#F6F3EC] flex items-center justify-center text-[#C84B31] ring-1 ring-[#141311]/10">
              <MicIcon className="w-4 h-4" />
            </span>
          </div>

          {/* Prompt Selector */}
          {prompts.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {prompts.map((p, idx) => (
                <button
                  key={p.question}
                  type="button"
                  onClick={() => setSelectedPromptIdx(idx)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                    selectedPromptIdx === idx
                      ? "bg-[#141311] text-[#F6F3EC]"
                      : "bg-[#F6F3EC] text-[#4A463E] hover:bg-[#EAE4D8]"
                  }`}
                >
                  {p.category} · 0{idx + 1}
                </button>
              ))}
            </div>
          )}

          <div className="rounded-2xl bg-[#F6F3EC] p-4 border border-[#141311]/[0.08]">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#C84B31]">
              {currentPrompt.category} Prompt · {targetRoleTitle}
            </div>
            <p className="text-sm font-medium text-[#141311] mt-1.5 leading-relaxed">
              {currentPrompt.question}
            </p>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[#4A463E]">
              Your Response
            </span>
            <textarea
              rows={4}
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Outline the context, your decision trade-offs, technical execution, and measurable results (e.g., cut P95 latency by 38%)..."
              className="mt-1.5 w-full rounded-2xl bg-[#F6F3EC] p-3.5 text-sm text-[#141311] ring-1 ring-[#141311]/10 focus:outline-none focus:ring-2 focus:ring-[#C84B31]"
            />
          </label>

          {interviewError && (
            <p className="text-xs text-[#C84B31]">{interviewError}</p>
          )}

          <KineticButton
            label={grading ? "Scoring STAR Rubric..." : "Evaluate Response"}
            disabled={grading}
            icon={<ArrowUpRightIcon className="w-4 h-4" />}
            onClick={handleGrade}
            className="w-full justify-between"
          />

          {/* Latest Graded Feedback */}
          {latestResult && (
            <div className="pt-4 border-t border-[#141311]/[0.08] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.15em] text-[#6E685C]">
                  Latest Evaluation
                </span>
                <span className="font-mono-tabular text-xl font-medium text-[#2D5A43]">
                  {latestResult.score}/100
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {(
                  [
                    ["Sit.", latestResult.feedback.starScores.situation],
                    ["Task", latestResult.feedback.starScores.task],
                    ["Action", latestResult.feedback.starScores.action],
                    ["Result", latestResult.feedback.starScores.result],
                  ] as const
                ).map(([lbl, val]) => (
                  <div
                    key={lbl}
                    className="rounded-xl bg-[#F6F3EC] py-2 px-1 border border-[#141311]/[0.05]"
                  >
                    <div className="text-[10px] uppercase text-[#6E685C]">
                      {lbl}
                    </div>
                    <div className="font-mono-tabular text-sm font-medium text-[#141311]">
                      {val}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-xs">
                {latestResult.feedback.strengths.map((s, i) => (
                  <div key={i} className="flex items-start gap-2 text-[#2D5A43]">
                    <CheckIcon className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>{s}</span>
                  </div>
                ))}
                {latestResult.feedback.improvements.map((imp, i) => (
                  <div key={i} className="flex items-start gap-2 text-[#C84B31]">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#C84B31] shrink-0" />
                    <span>{imp}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#EAE4D8]/60 p-3.5 text-xs text-[#4A463E] leading-relaxed">
                <strong className="text-[#141311] block mb-1">
                  Upgraded Framing Example:
                </strong>
                {latestResult.feedback.upgradedExample}
              </div>
            </div>
          )}
        </DoubleBezel>
      </div>
    </div>
  );
}
