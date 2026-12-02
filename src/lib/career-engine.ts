import { ROLE_BLUEPRINTS, RoleBlueprint } from "@/lib/career-catalog";
import {
  CareerMatch,
  CareerProfile,
  CareerRoadmap,
  DimensionKey,
  DimensionsMap,
  InterviewFeedback,
  MentorMode,
  MentorStructuredCard,
  SkillEntry,
  SkillGapItem,
} from "@/types/career";

const SKILL_KEYWORDS: Array<{
  pattern: RegExp;
  name: string;
  category: SkillEntry["category"];
  defaultLevel: number;
}> = [
  { pattern: /\btypescript\b|\bts\b/i, name: "TypeScript", category: "engineering", defaultLevel: 4 },
  { pattern: /\breact\b|\bnext\.?js\b/i, name: "React / Next.js", category: "engineering", defaultLevel: 4 },
  { pattern: /\bpython\b|\bpytorch\b|\btensorflow\b/i, name: "Python & PyTorch", category: "ai_data", defaultLevel: 4 },
  { pattern: /\bllm\b|\bopenai\b|\banthropic\b|\blangchain\b|\bagent\b/i, name: "LLM Orchestration", category: "ai_data", defaultLevel: 3 },
  { pattern: /\beval\b|\bprompt\b|\bbenchmark\b/i, name: "Prompt & Eval Harnesses", category: "ai_data", defaultLevel: 3 },
  { pattern: /\barchitecture\b|\bdistributed\b|\bmicroservice/i, name: "System Architecture", category: "engineering", defaultLevel: 4 },
  { pattern: /\bsql\b|\bpostgres\b|\bvector\b|\brag\b|\bpinecone\b|\bpgvector\b/i, name: "SQL & Vector Retrieval", category: "ai_data", defaultLevel: 3 },
  { pattern: /\bdesign system\b|\bfigma\b|\bcomponent library\b|\btoken/i, name: "Design Systems", category: "design", defaultLevel: 4 },
  { pattern: /\bmotion\b|\banimation\b|\bframer\b|\bcss\b/i, name: "Motion & Interaction Craft", category: "design", defaultLevel: 4 },
  { pattern: /\baccessibility\b|\bwcag\b|\ba11y\b|\baria\b/i, name: "Accessibility (WCAG)", category: "design", defaultLevel: 4 },
  { pattern: /\bperformance\b|\bcore web vitals\b|\blcp\b|\bprofiler\b/i, name: "Web Performance", category: "engineering", defaultLevel: 4 },
  { pattern: /\bproduct\b|\bdiscovery\b|\broadmap\b|\buser research\b/i, name: "Product Discovery", category: "product", defaultLevel: 4 },
  { pattern: /\ba\/b\b|\bexperiment\b|\bmetrics\b|\banalytics\b/i, name: "Statistical Experimentation", category: "ai_data", defaultLevel: 3 },
  { pattern: /\bapi\b|\bgraphql\b|\brest\b|\bevent\b|\bkafka\b/i, name: "API & Event Design", category: "engineering", defaultLevel: 4 },
  { pattern: /\bobservability\b|\bsre\b|\bdatadog\b|\bopentelemetry\b/i, name: "Observability & SRE", category: "engineering", defaultLevel: 3 },
  { pattern: /\bstrategy\b|\brfc\b|\bstakeholder\b|\bmentor\b|\blead/i, name: "Technical Strategy", category: "leadership", defaultLevel: 4 },
  { pattern: /\balignment\b|\bcross-functional\b|\bexecutive\b/i, name: "Stakeholder Alignment", category: "leadership", defaultLevel: 4 },
  { pattern: /\bdatabase\b|\bredis\b|\bdynamodb\b|\bsharding\b/i, name: "Distributed Databases", category: "engineering", defaultLevel: 3 },
];

function stripJsonFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function callStructuredLLM<T>(
  systemPrompt: string,
  userPrompt: string
): Promise<T | null> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.35,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = data.choices?.[0]?.message?.content;
        if (raw) {
          return JSON.parse(stripJsonFences(raw)) as T;
        }
      }
    } catch {
      // Fall through to deterministic fallback
    }
  }

  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: userPrompt }],
              },
            ],
            generationConfig: {
              temperature: 0.35,
              responseMimeType: "application/json",
            },
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          return JSON.parse(stripJsonFences(raw)) as T;
        }
      }
    } catch {
      // Fall through to deterministic fallback
    }
  }

  return null;
}

export async function extractSkillsFromResumeAsync(
  resumeText: string,
  existingSkills: SkillEntry[] = []
): Promise<{
  skills: SkillEntry[];
  inferredYears: number | null;
  dimensionBoosts: Partial<DimensionsMap>;
}> {
  const baseline = extractSkillsFromResume(resumeText, existingSkills);
  const validCategories = new Set<SkillEntry["category"]>([
    "engineering",
    "ai_data",
    "product",
    "leadership",
    "design",
  ]);

  const llmExtracted = await callStructuredLLM<{
    skills?: Array<{
      name?: string;
      level?: number;
      category?: SkillEntry["category"];
    }>;
    inferredYears?: number | null;
    dimensionBoosts?: Partial<DimensionsMap>;
  }>(
    `Extract structured career dossier signals from the user's resume text. Return JSON with:
- skills: array of { name (string, canonical e.g. "TypeScript", "LLM Orchestration", "System Architecture"), level (integer 1-5), category ("engineering"|"ai_data"|"product"|"leadership"|"design") }
- inferredYears: integer or null
- dimensionBoosts: object with optional keys systems, product, analytics, leadership, craft (integers 40-95).`,
    resumeText
  );

  if (!llmExtracted) {
    return baseline;
  }

  const skillMap = new Map<string, SkillEntry>();
  for (const s of baseline.skills) {
    skillMap.set(s.name.toLowerCase(), s);
  }
  for (const s of llmExtracted.skills ?? []) {
    if (!s.name || typeof s.name !== "string") continue;
    const key = s.name.trim().toLowerCase();
    const cat =
      s.category && validCategories.has(s.category)
        ? s.category
        : "engineering";
    const lvl = clamp(Math.round(Number(s.level) || 3), 1, 5);
    const prev = skillMap.get(key);
    skillMap.set(key, {
      name: prev?.name ?? s.name.trim(),
      level: prev ? Math.max(prev.level, lvl) : lvl,
      category: prev?.category ?? cat,
    });
  }

  const mergedBoosts: Partial<DimensionsMap> = { ...baseline.dimensionBoosts };
  const keys: DimensionKey[] = [
    "systems",
    "product",
    "analytics",
    "leadership",
    "craft",
  ];
  for (const k of keys) {
    const val = llmExtracted.dimensionBoosts?.[k];
    if (typeof val === "number" && Number.isFinite(val)) {
      mergedBoosts[k] = Math.max(
        mergedBoosts[k] ?? 0,
        clamp(Math.round(val), 40, 95)
      );
    }
  }

  const years =
    typeof llmExtracted.inferredYears === "number" &&
    llmExtracted.inferredYears > 0
      ? clamp(Math.round(llmExtracted.inferredYears), 1, 40)
      : baseline.inferredYears;

  return {
    skills: Array.from(skillMap.values()),
    inferredYears: years,
    dimensionBoosts: mergedBoosts,
  };
}

export function extractSkillsFromResume(
  resumeText: string,
  existingSkills: SkillEntry[] = []
): {
  skills: SkillEntry[];
  inferredYears: number | null;
  dimensionBoosts: Partial<DimensionsMap>;
} {
  const skillMap = new Map<string, SkillEntry>();
  for (const existing of existingSkills) {
    skillMap.set(existing.name.toLowerCase(), existing);
  }

  for (const matcher of SKILL_KEYWORDS) {
    if (matcher.pattern.test(resumeText)) {
      const key = matcher.name.toLowerCase();
      if (!skillMap.has(key)) {
        skillMap.set(key, {
          name: matcher.name,
          level: matcher.defaultLevel,
          category: matcher.category,
        });
      }
    }
  }

  const yearsMatch = resumeText.match(/(\d{1,2})\+?\s*(?:years|yrs)\b/i);
  const inferredYears = yearsMatch ? Math.min(25, Math.max(1, Number(yearsMatch[1]))) : null;

  const extracted = Array.from(skillMap.values());
  const countByCat = (cat: SkillEntry["category"]) =>
    extracted.filter((s) => s.category === cat).length;

  const dimensionBoosts: Partial<DimensionsMap> = {};
  if (countByCat("engineering") >= 3) dimensionBoosts.systems = 78;
  if (countByCat("ai_data") >= 2) dimensionBoosts.analytics = 76;
  if (countByCat("design") >= 2) dimensionBoosts.craft = 82;
  if (countByCat("product") >= 1) dimensionBoosts.product = 74;
  if (countByCat("leadership") >= 1) dimensionBoosts.leadership = 74;

  return {
    skills: extracted,
    inferredYears,
    dimensionBoosts,
  };
}

function clamp(num: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, num));
}

function computeDimensionAlignment(
  userDims: DimensionsMap,
  targetDims: DimensionsMap
): number {
  const keys: DimensionKey[] = [
    "systems",
    "product",
    "analytics",
    "leadership",
    "craft",
  ];
  let totalPenalty = 0;
  for (const key of keys) {
    const diff = targetDims[key] - (userDims[key] ?? 50);
    // Deficit penalizes more than surplus
    totalPenalty += diff > 0 ? diff * 1.15 : Math.abs(diff) * 0.25;
  }
  const normalized = 100 - totalPenalty / keys.length;
  return clamp(Math.round(normalized), 35, 99);
}

export function computeCareerMatches(
  profile: CareerProfile,
  existingTargetSlug?: string
): CareerMatch[] {
  const userSkillMap = new Map<string, number>();
  for (const skill of profile.skills) {
    userSkillMap.set(skill.name.toLowerCase(), skill.level);
  }

  const now = new Date().toISOString();

  const scored = ROLE_BLUEPRINTS.map((role: RoleBlueprint) => {
    let earnedWeight = 0;
    let totalWeight = 0;
    const matchedSkills: string[] = [];
    const gapSkills: SkillGapItem[] = [];

    for (const req of role.requiredSkills) {
      totalWeight += req.weight;
      const current = userSkillMap.get(req.name.toLowerCase()) ?? 0;
      const ratio = clamp(current / req.requiredLevel, 0, 1.05);
      earnedWeight += req.weight * Math.min(1, ratio);

      if (current >= req.requiredLevel) {
        matchedSkills.push(req.name);
      } else if (current >= req.requiredLevel - 1 && current > 0) {
        matchedSkills.push(`${req.name} (developing)`);
        gapSkills.push({
          skill: req.name,
          currentLevel: current,
          requiredLevel: req.requiredLevel,
          priority: req.weight >= 1.3 ? "high" : "moderate",
        });
      } else {
        gapSkills.push({
          skill: req.name,
          currentLevel: current,
          requiredLevel: req.requiredLevel,
          priority: req.weight >= 1.3 ? "critical" : "high",
        });
      }
    }

    const skillScore = totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 50;
    const dimScore = computeDimensionAlignment(
      profile.dimensions,
      role.targetDimensions
    );

    const userValuesLower = new Set(profile.workValues.map((v) => v.toLowerCase()));
    const valueMatches = role.idealValues.filter((v) =>
      userValuesLower.has(v.toLowerCase())
    ).length;
    const valueScore =
      role.idealValues.length > 0
        ? (valueMatches / role.idealValues.length) * 100
        : 60;

    const experienceBonus = clamp(profile.yearsExperience * 0.6, 0, 5);
    const rawScore =
      skillScore * 0.6 + dimScore * 0.25 + valueScore * 0.15 + experienceBonus * 0.4;
    const matchScore = clamp(Math.round(rawScore), 38, 97);

    const totalGapPoints = gapSkills.reduce(
      (sum, g) => sum + Math.max(1, g.requiredLevel - g.currentLevel),
      0
    );
    const readinessWeeks = clamp(Math.round(totalGapPoints * 1.8 + 2), 3, 24);

    const topStrength =
      matchedSkills.length > 0
        ? matchedSkills.slice(0, 2).join(" & ")
        : "foundational problem solving";
    const topGap =
      gapSkills.length > 0
        ? gapSkills
            .slice(0, 2)
            .map((g) => g.skill)
            .join(" and ")
        : "role-specific domain calibration";

    const rationale = `Your background in ${topStrength} maps directly to ${role.title}. Closing ${topGap} elevates your readiness into the top interview tier within ~${readinessWeeks} weeks.`;

    return {
      id: `match_${profile.id}_${role.slug}`,
      profileId: profile.id,
      roleSlug: role.slug,
      roleTitle: role.title,
      category: role.category,
      matchScore,
      readinessWeeks,
      salaryRange: role.salaryRange,
      demandSignal: role.demandSignal,
      matchedSkills,
      gapSkills: gapSkills.sort((a, b) => {
        const order = { critical: 0, high: 1, moderate: 2 };
        return order[a.priority] - order[b.priority];
      }),
      targetDimensions: role.targetDimensions,
      rationale,
      isTarget: existingTargetSlug ? role.slug === existingTargetSlug : false,
      createdAt: now,
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  if (!scored.some((m) => m.isTarget) && scored.length > 0) {
    scored[0].isTarget = true;
  }
  return scored;
}

export async function generateStrategistReply(params: {
  profile: CareerProfile;
  matches: CareerMatch[];
  activeRoadmap: CareerRoadmap | null;
  mode: MentorMode;
  userMessage: string;
}): Promise<{ content: string; structured: MentorStructuredCard }> {
  const { profile, matches, activeRoadmap, mode, userMessage } = params;
  const targetMatch = matches.find((m) => m.isTarget) ?? matches[0];
  const topGaps = targetMatch?.gapSkills.slice(0, 3) ?? [];
  const nextMilestone = activeRoadmap?.milestones.find((m) => m.status !== "done");

  const systemPrompt = [
    `You are Atlas, a senior executive career strategist advising ${profile.fullName} (${profile.currentRole}, ${profile.yearsExperience} yrs experience).`,
    `Target Role: ${targetMatch?.roleTitle ?? "AI Product Engineer"} (${targetMatch?.matchScore ?? 80}% match, ${targetMatch?.salaryRange ?? "competitive"}).`,
    `Key Skill Gaps: ${topGaps.map((g) => `${g.skill} (${g.currentLevel}/${g.requiredLevel})`).join(", ") || "None critical"}.`,
    `Active Next Milestone: ${nextMilestone ? `${nextMilestone.title} (${nextMilestone.estimatedHours}h)` : "All milestones completed"}.`,
    `Mode: ${mode}.`,
    `Respond concisely with high-signal, non-generic career strategy grounded in their exact profile. Return JSON with keys: content (string, 2 short paragraphs) and structured ({ label, headline, bullets (3 items), nextAction }).`,
  ].join("\n");

  const llmReply = await callStructuredLLM<{
    content?: string;
    structured?: MentorStructuredCard;
  }>(systemPrompt, userMessage);

  if (llmReply?.content && llmReply?.structured) {
    return {
      content: llmReply.content,
      structured: llmReply.structured,
    };
  }

  // Deterministic Domain-Expert Career Strategist (works 100% offline)
  const strongSkills = profile.skills
    .filter((s) => s.level >= 4)
    .map((s) => s.name)
    .slice(0, 3);
  const gapNames = topGaps.map((g) => g.skill);

  if (mode === "resume") {
    return {
      content: `To position your ${profile.yearsExperience}-year track record as a ${profile.currentRole} for ${targetMatch?.roleTitle ?? "your target role"}, frame past deliverables around measurable system leverage rather than feature checklists. Hiring committees scan for ownership of latency, reliability, and cross-functional impact.\n\nRegarding "${userMessage.slice(0, 80)}", anchor your top two resume bullets in ${strongSkills.join(" and ") || "core execution"} while surfacing proof-of-work artifacts that neutralize your ${gapNames[0] ?? "primary"} gap.`,
      structured: {
        label: "Resume Architecture Upgrade",
        headline: `Repositioning ${profile.currentRole} → ${targetMatch?.roleTitle ?? "Target Role"}`,
        bullets: [
          `Lead bullet formula: "Architected [system] using ${strongSkills[0] ?? "TypeScript"}, reducing P95 latency by [X]% across [N] monthly active workflows."`,
          `Bridge gap (${gapNames[0] ?? "LLM Evals"}): Add a dedicated "Applied AI & Systems" project block linking directly to a benchmarked repository.`,
          `Prune passive phrasing ("worked on", "helped with") in favor of scope indicators (budget, team size, SLA, conversion lift).`,
        ],
        nextAction: nextMilestone
          ? `Complete "${nextMilestone.title}" to earn a concrete portfolio bullet.`
          : "Export your updated resume narrative into the Dossier intake.",
      },
    };
  }

  if (mode === "negotiation") {
    return {
      content: `For ${targetMatch?.roleTitle ?? "this tier"} (${targetMatch?.salaryRange ?? "$175k–$245k"}), leverage comes from scarcity of overlapping skills—specifically combining ${strongSkills[0] ?? "frontend architecture"} with ${gapNames[0] ?? "AI orchestration"}. Anchor the conversation on total impact scope and 90-day velocity rather than prior compensation.\n\nWhen responding to compensation screens or offers, keep the range wide early and trade base, equity, and sign-on intentionally once you have a written band.`,
      structured: {
        label: "Compensation & Offer Playbook",
        headline: `Target Band Calibration: ${targetMatch?.salaryRange ?? "$175k – $245k"}`,
        bullets: [
          `Screen script: "I'm targeting total compensation aligned with ${targetMatch?.salaryRange ?? "market senior bands"}, depending on equity structure and scope."`,
          `Counter-leverage: Reference your ${profile.yearsExperience} years of production ownership and multi-disciplinary overlap (${strongSkills.slice(0, 2).join(" + ")}).`,
          `Non-base levers: Request an explicit 6-month scope review, learning stipend ($3k+), and sign-on equity acceleration if base is capped.`,
        ],
        nextAction: "Rehearse your 45-second value pitch before the recruiter screen.",
      },
    };
  }

  if (mode === "interview") {
    return {
      content: `Your strongest differentiator for ${targetMatch?.roleTitle ?? "this role"} interviews is ${strongSkills.join(", ") || "hands-on execution"}, while interviewers will probe deepest on ${gapNames.join(" and ") || "system trade-offs"}. Prepare two crisp 3-minute stories showing how you diagnosed ambiguity, quantified risk, and shipped measurable outcomes.\n\nFocus this week on turning your active roadmap deliverable into a concrete architectural walkthrough you can whiteboard from memory.`,
      structured: {
        label: "Interview Loop Calibration",
        headline: `High-Probability Probes for ${targetMatch?.roleTitle ?? "Target Role"}`,
        bullets: [
          `System design drill: Explain failure modes, caching, and latency budgets around ${gapNames[0] ?? "orchestration pipelines"}.`,
          `Behavioral anchor: Prepare one STAR story proving cross-team influence when requirements conflicted with engineering quality.`,
          `Closing edge: Ask interviewers how they measure model/system regressions in production today.`,
        ],
        nextAction: "Run a graded answer in the Mock Interview Studio tab.",
      },
    };
  }

  // Default: strategy mode
  const roadmapTotal = activeRoadmap?.milestones.length ?? 0;
  const roadmapDone =
    activeRoadmap?.milestones.filter((m) => m.status === "done").length ?? 0;

  return {
    content: `Based on your current dossier (${targetMatch?.matchScore ?? 82}% readiness for ${targetMatch?.roleTitle ?? "AI Product Engineer"}), your fastest lever isn't collecting more tutorials—it's closing ${gapNames.slice(0, 2).join(" and ") || "your top targeted skill gap"} through shippable proof-of-work.\n\nYou have completed ${roadmapDone} of ${roadmapTotal} roadmap milestones. Focusing the next 2 weeks on ${nextMilestone?.title ?? "your flagship portfolio artifact"} will eliminate the highest-weighted hiring objection for ${targetMatch?.roleTitle ?? "your target track"}.`,
    structured: {
      label: "90-Day Transition Brief",
      headline: `${targetMatch?.roleTitle ?? "Target Track"} · ${targetMatch?.readinessWeeks ?? 8}-Week Readiness Horizon`,
      bullets: [
        `Core strength: ${strongSkills.join(", ") || "Production engineering depth"} already exceeds baseline requirements.`,
        `Primary bottleneck: ${topGaps[0] ? `${topGaps[0].skill} (currently ${topGaps[0].currentLevel}/5 vs. ${topGaps[0].requiredLevel}/5 target)` : "Deepening system-level artifacts"}.`,
        `Immediate focus: ${nextMilestone ? `${nextMilestone.title} (~${nextMilestone.estimatedHours}h deliverable: ${nextMilestone.deliverable})` : "Finalize portfolio case studies and begin targeted outreach"}.`,
      ],
      nextAction: nextMilestone
        ? `Mark "${nextMilestone.title}" as In Progress in your Roadmap.`
        : "Select a secondary trajectory to stress-test your backup plan.",
    },
  };
}

export async function evaluateInterviewResponse(params: {
  roleTitle: string;
  question: string;
  category: string;
  userAnswer: string;
}): Promise<{ score: number; feedback: InterviewFeedback }> {
  const { roleTitle, question, category, userAnswer } = params;
  const text = userAnswer.trim();

  const llmEvaluation = await callStructuredLLM<{
    score?: number;
    feedback?: InterviewFeedback;
  }>(
    `You are a Principal Engineering & Product Interview Bar-Raiser for ${roleTitle}.
Evaluate the candidate's ${category} interview answer strictly on the STAR rubric and technical/product depth.
Return JSON with:
- score: integer 25-98
- feedback: {
    starScores: { situation: int 25-98, task: int 25-98, action: int 25-98, result: int 25-98 },
    strengths: string[] (2-3 crisp observations),
    improvements: string[] (2-3 concrete, actionable fixes),
    upgradedExample: string (a tight, high-impact STAR rewrite of their answer)
  }`,
    `Question: ${question}\n\nCandidate Answer:\n${text}`
  );

  if (
    llmEvaluation &&
    typeof llmEvaluation.score === "number" &&
    llmEvaluation.feedback?.starScores &&
    Array.isArray(llmEvaluation.feedback.strengths) &&
    Array.isArray(llmEvaluation.feedback.improvements) &&
    llmEvaluation.feedback.upgradedExample
  ) {
    return {
      score: clamp(Math.round(llmEvaluation.score), 25, 98),
      feedback: {
        starScores: {
          situation: clamp(Math.round(llmEvaluation.feedback.starScores.situation), 25, 98),
          task: clamp(Math.round(llmEvaluation.feedback.starScores.task), 25, 98),
          action: clamp(Math.round(llmEvaluation.feedback.starScores.action), 25, 98),
          result: clamp(Math.round(llmEvaluation.feedback.starScores.result), 25, 98),
        },
        strengths: llmEvaluation.feedback.strengths.slice(0, 3),
        improvements: llmEvaluation.feedback.improvements.slice(0, 3),
        upgradedExample: llmEvaluation.feedback.upgradedExample,
      },
    };
  }

  const wordCount = text.split(/\s+/).filter(Boolean).length;

  // Deterministic STAR + Depth Rubric
  const hasSituation = /\b(when|at|during|context|team|legacy|quarter|project|faced)\b/i.test(text);
  const hasTask = /\b(goal|needed|responsible|my role|objective|task|constraint|sla|target)\b/i.test(text);
  const hasAction = /\b(built|designed|implemented|refactored|led|measured|benchmarked|shipped|created|aligned|migrated)\b/i.test(text);
  const hasMetrics = /(\d+%|\d+x|\$\d+|\d+\s*(ms|s|sec|seconds|hours|days|users|requests))/i.test(text);
  const hasTradeoffs = /\b(trade-?off|latency|cost|fallback|cache|eval|risk|bottleneck|consistency|scale|observability)\b/i.test(text);

  const situationScore = clamp((hasSituation ? 75 : 42) + Math.min(20, Math.floor(wordCount / 8)), 30, 96);
  const taskScore = clamp((hasTask ? 76 : 45) + (hasTradeoffs ? 14 : 0), 30, 95);
  const actionScore = clamp((hasAction ? 78 : 40) + (hasTradeoffs ? 14 : 0) + Math.min(8, Math.floor(wordCount / 20)), 30, 97);
  const resultScore = clamp((hasMetrics ? 88 : 44) + (wordCount > 45 ? 8 : 0), 28, 98);

  const overall = Math.round(
    situationScore * 0.2 + taskScore * 0.2 + actionScore * 0.35 + resultScore * 0.25
  );

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (hasAction) strengths.push("Clear ownership verbs demonstrating hands-on execution.");
  if (hasTradeoffs) strengths.push("Strong engineering/product trade-off vocabulary.");
  if (hasMetrics) strengths.push("Concrete quantitative outcomes anchor your credibility.");
  if (wordCount >= 60) strengths.push("Sufficient narrative detail to evaluate decision-making.");

  if (!hasSituation) improvements.push("Open with a 1-sentence context anchor (team size, scale, or urgency).");
  if (!hasTask) improvements.push("State your explicit mandate and the primary constraint you had to protect.");
  if (!hasMetrics) improvements.push("Quantify the before/after impact (e.g., latency %, hours saved, adoption lift).");
  if (!hasTradeoffs) improvements.push(`For ${category} prompts in ${roleTitle}, explicitly contrast two options you rejected and why.`);
  if (wordCount < 45) improvements.push("Expand the Action section with concrete architectural or stakeholder steps.");

  if (strengths.length === 0) {
    strengths.push("Direct attempt addressing the core prompt theme.");
  }

  const upgradedExample = `Context: While scaling a core workflow for our product team, we hit reliability and latency bottlenecks under growing traffic. Mandate: As the lead owner, I needed to raise success rates above 99% without slowing weekly releases. Action: I evaluated two designs—a synchronous rewrite vs. a staged caching + telemetry boundary—and shipped the staged boundary with automated regression checks in 3 weeks. Result: Cut P95 latency by 42%, eliminated repeat incidents, and created a reusable pattern adopted by two neighboring squads.`;

  return {
    score: clamp(overall, 25, 98),
    feedback: {
      starScores: {
        situation: situationScore,
        task: taskScore,
        action: actionScore,
        result: resultScore,
      },
      strengths: strengths.slice(0, 3),
      improvements: improvements.slice(0, 3),
      upgradedExample: `${upgradedExample} (Tailored for: "${question.slice(0, 64)}...")`,
    },
  };
}
