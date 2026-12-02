import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { ROLE_BLUEPRINTS } from "@/lib/career-catalog";
import { computeCareerMatches } from "@/lib/career-engine";
import {
  CareerMatch,
  CareerProfile,
  CareerRoadmap,
  MentorMessage,
  MentorMode,
  MentorSession,
  MilestoneStatus,
  MockInterviewRecord,
  RoadmapMilestone,
} from "@/types/career";

const DATA_DIR =
  process.env.ATLAS_DB_DIR ??
  (process.env.VERCEL
    ? path.join(os.tmpdir(), "atlas-data")
    : path.join(process.cwd(), "data"));
const DB_PATH = path.join(DATA_DIR, "atlas.db");

declare global {
  var __atlasDb: DatabaseSync | undefined;
}

function getDb(): DatabaseSync {
  if (globalThis.__atlasDb) {
    return globalThis.__atlasDb;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      headline TEXT NOT NULL,
      current_role TEXT NOT NULL,
      years_experience INTEGER NOT NULL,
      location_pref TEXT NOT NULL,
      target_compensation TEXT NOT NULL,
      resume_text TEXT NOT NULL,
      skills_json TEXT NOT NULL,
      dimensions_json TEXT NOT NULL,
      values_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS career_matches (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      role_slug TEXT NOT NULL,
      role_title TEXT NOT NULL,
      category TEXT NOT NULL,
      match_score INTEGER NOT NULL,
      readiness_weeks INTEGER NOT NULL,
      salary_range TEXT NOT NULL,
      demand_signal TEXT NOT NULL,
      matched_skills_json TEXT NOT NULL,
      gap_skills_json TEXT NOT NULL,
      target_dimensions_json TEXT NOT NULL,
      rationale TEXT NOT NULL,
      is_target INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS roadmaps (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      role_slug TEXT NOT NULL,
      role_title TEXT NOT NULL,
      total_hours INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS roadmap_milestones (
      id TEXT PRIMARY KEY,
      roadmap_id TEXT NOT NULL,
      phase_number INTEGER NOT NULL,
      phase_title TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      deliverable TEXT NOT NULL,
      resource_title TEXT NOT NULL,
      resource_url TEXT NOT NULL,
      estimated_hours INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'todo',
      sort_order INTEGER NOT NULL,
      FOREIGN KEY (roadmap_id) REFERENCES roadmaps(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mentor_sessions (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      title TEXT NOT NULL,
      mode TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mentor_messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      structured_json TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES mentor_sessions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mock_interviews (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL,
      role_title TEXT NOT NULL,
      question TEXT NOT NULL,
      category TEXT NOT NULL,
      user_answer TEXT NOT NULL,
      score INTEGER NOT NULL,
      feedback_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
    );
  `);

  globalThis.__atlasDb = db;
  seedIfEmpty(db);
  return db;
}

const DEFAULT_PROFILE_ID = "profile_default";

function seedIfEmpty(db: DatabaseSync) {
  const row = db
    .prepare("SELECT COUNT(*) as count FROM profiles")
    .get() as { count: number };
  if (row.count > 0) return;

  const now = new Date().toISOString();
  const initialProfile: CareerProfile = {
    id: DEFAULT_PROFILE_ID,
    fullName: "Elena Vance",
    headline: "Senior Product-Minded Engineer exploring AI Systems & Architecture",
    currentRole: "Senior Frontend Engineer",
    yearsExperience: 6,
    locationPref: "Hybrid · San Francisco / Remote",
    targetCompensation: "$195k – $235k",
    resumeText:
      "6+ years building TypeScript, React, Next.js design systems and high-throughput web applications. Led component architecture migration across 4 product squads, improved Core Web Vitals LCP by 38%, and prototyped internal LLM workflow tools with structured outputs and SQL retrieval.",
    skills: [
      { name: "TypeScript", level: 5, category: "engineering" },
      { name: "React / Next.js", level: 5, category: "engineering" },
      { name: "Design Systems", level: 4, category: "design" },
      { name: "System Architecture", level: 3, category: "engineering" },
      { name: "LLM Orchestration", level: 3, category: "ai_data" },
      { name: "Prompt & Eval Harnesses", level: 2, category: "ai_data" },
      { name: "SQL & Vector Retrieval", level: 3, category: "ai_data" },
      { name: "Product Discovery", level: 4, category: "product" },
      { name: "Web Performance", level: 4, category: "engineering" },
    ],
    dimensions: {
      systems: 76,
      product: 84,
      analytics: 68,
      leadership: 74,
      craft: 90,
    },
    workValues: ["High Autonomy", "Deep Craft", "User Impact", "Rapid Iteration"],
    updatedAt: now,
  };

  db.prepare(
    `INSERT INTO profiles (
      id, full_name, headline, current_role, years_experience,
      location_pref, target_compensation, resume_text,
      skills_json, dimensions_json, values_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    initialProfile.id,
    initialProfile.fullName,
    initialProfile.headline,
    initialProfile.currentRole,
    initialProfile.yearsExperience,
    initialProfile.locationPref,
    initialProfile.targetCompensation,
    initialProfile.resumeText,
    JSON.stringify(initialProfile.skills),
    JSON.stringify(initialProfile.dimensions),
    JSON.stringify(initialProfile.workValues),
    now
  );

  const matches = computeCareerMatches(initialProfile, "ai-product-engineer");
  saveMatches(db, initialProfile.id, matches);

  createRoadmapForRole(db, initialProfile.id, "ai-product-engineer", true);

  const sessionId = "session_default";
  db.prepare(
    `INSERT INTO mentor_sessions (id, profile_id, title, mode, updated_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(sessionId, initialProfile.id, "AI Product Transition Brief", "strategy", now);

  db.prepare(
    `INSERT INTO mentor_messages (id, session_id, role, content, structured_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    "msg_seed_1",
    sessionId,
    "assistant",
    "Your 6 years in TypeScript, React/Next.js, and Design Systems give you a clear edge for AI Product Engineering, where many ML-focused candidates lack production UX depth.\n\nThe fastest way to close your remaining gap is turning prompt work into measurable evaluation harnesses and hybrid retrieval benchmarks.",
    JSON.stringify({
      label: "Initial Dossier Calibration",
      headline: "Primary Trajectory: AI Product Engineer (88% Readiness)",
      bullets: [
        "Core leverage: Production TypeScript + Product Discovery + Web Craft.",
        "Critical gap to close: Prompt & Eval Harnesses (2/5 → 4/5 target).",
        "First milestone queued: Build an Automated LLM Eval & Golden Dataset Harness.",
      ],
      nextAction: "Inspect your skill radar or ask for a tailored resume bullet upgrade.",
    }),
    now
  );
}

function saveMatches(
  db: DatabaseSync,
  profileId: string,
  matches: CareerMatch[]
) {
  db.prepare("DELETE FROM career_matches WHERE profile_id = ?").run(profileId);
  const stmt = db.prepare(
    `INSERT INTO career_matches (
      id, profile_id, role_slug, role_title, category, match_score,
      readiness_weeks, salary_range, demand_signal, matched_skills_json,
      gap_skills_json, target_dimensions_json, rationale, is_target, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const m of matches) {
    stmt.run(
      m.id,
      m.profileId,
      m.roleSlug,
      m.roleTitle,
      m.category,
      m.matchScore,
      m.readinessWeeks,
      m.salaryRange,
      m.demandSignal,
      JSON.stringify(m.matchedSkills),
      JSON.stringify(m.gapSkills),
      JSON.stringify(m.targetDimensions),
      m.rationale,
      m.isTarget ? 1 : 0,
      m.createdAt
    );
  }
}

function createRoadmapForRole(
  db: DatabaseSync,
  profileId: string,
  roleSlug: string,
  seedFirstDone = false
): CareerRoadmap {
  const blueprint =
    ROLE_BLUEPRINTS.find((r) => r.slug === roleSlug) ?? ROLE_BLUEPRINTS[0];
  db.prepare("DELETE FROM roadmaps WHERE profile_id = ?").run(profileId);

  const roadmapId = `roadmap_${profileId}_${blueprint.slug}`;
  const now = new Date().toISOString();
  const totalHours = blueprint.roadmapPhases.reduce(
    (sum, p) => sum + p.items.reduce((s, i) => s + i.estimatedHours, 0),
    0
  );

  db.prepare(
    `INSERT INTO roadmaps (id, profile_id, role_slug, role_title, total_hours, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(roadmapId, profileId, blueprint.slug, blueprint.title, totalHours, now);

  const insertMilestone = db.prepare(
    `INSERT INTO roadmap_milestones (
      id, roadmap_id, phase_number, phase_title, title, description,
      deliverable, resource_title, resource_url, estimated_hours, status, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const milestones: RoadmapMilestone[] = [];
  let sortOrder = 0;
  for (const phase of blueprint.roadmapPhases) {
    for (const item of phase.items) {
      const id = `ms_${blueprint.slug}_${sortOrder}`;
      const status: MilestoneStatus =
        seedFirstDone && sortOrder === 0
          ? "done"
          : seedFirstDone && sortOrder === 1
          ? "in_progress"
          : "todo";
      insertMilestone.run(
        id,
        roadmapId,
        phase.phaseNumber,
        phase.phaseTitle,
        item.title,
        item.description,
        item.deliverable,
        item.resourceTitle,
        item.resourceUrl,
        item.estimatedHours,
        status,
        sortOrder
      );
      milestones.push({
        id,
        roadmapId,
        phaseNumber: phase.phaseNumber,
        phaseTitle: phase.phaseTitle,
        title: item.title,
        description: item.description,
        deliverable: item.deliverable,
        resourceTitle: item.resourceTitle,
        resourceUrl: item.resourceUrl,
        estimatedHours: item.estimatedHours,
        status,
        sortOrder,
      });
      sortOrder++;
    }
  }

  return {
    id: roadmapId,
    profileId,
    roleSlug: blueprint.slug,
    roleTitle: blueprint.title,
    totalHours,
    milestones,
    createdAt: now,
  };
}

export function getActiveProfile(): CareerProfile {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM profiles WHERE id = ?")
    .get(DEFAULT_PROFILE_ID) as Record<string, unknown>;

  return {
    id: String(row.id),
    fullName: String(row.full_name),
    headline: String(row.headline),
    currentRole: String(row.current_role),
    yearsExperience: Number(row.years_experience),
    locationPref: String(row.location_pref),
    targetCompensation: String(row.target_compensation),
    resumeText: String(row.resume_text),
    skills: JSON.parse(String(row.skills_json)),
    dimensions: JSON.parse(String(row.dimensions_json)),
    workValues: JSON.parse(String(row.values_json)),
    updatedAt: String(row.updated_at),
  };
}

export function getMatches(profileId = DEFAULT_PROFILE_ID): CareerMatch[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM career_matches WHERE profile_id = ? ORDER BY match_score DESC"
    )
    .all(profileId) as Array<Record<string, unknown>>;

  return rows.map((row) => ({
    id: String(row.id),
    profileId: String(row.profile_id),
    roleSlug: String(row.role_slug),
    roleTitle: String(row.role_title),
    category: String(row.category),
    matchScore: Number(row.match_score),
    readinessWeeks: Number(row.readiness_weeks),
    salaryRange: String(row.salary_range),
    demandSignal: String(row.demand_signal) as CareerMatch["demandSignal"],
    matchedSkills: JSON.parse(String(row.matched_skills_json)),
    gapSkills: JSON.parse(String(row.gap_skills_json)),
    targetDimensions: JSON.parse(String(row.target_dimensions_json)),
    rationale: String(row.rationale),
    isTarget: Boolean(row.is_target),
    createdAt: String(row.created_at),
  }));
}

export function getActiveRoadmap(
  profileId = DEFAULT_PROFILE_ID
): CareerRoadmap | null {
  const db = getDb();
  const roadmapRow = db
    .prepare("SELECT * FROM roadmaps WHERE profile_id = ? LIMIT 1")
    .get(profileId) as Record<string, unknown> | undefined;

  if (!roadmapRow) return null;

  const milestoneRows = db
    .prepare(
      "SELECT * FROM roadmap_milestones WHERE roadmap_id = ? ORDER BY sort_order ASC"
    )
    .all(String(roadmapRow.id)) as Array<Record<string, unknown>>;

  return {
    id: String(roadmapRow.id),
    profileId: String(roadmapRow.profile_id),
    roleSlug: String(roadmapRow.role_slug),
    roleTitle: String(roadmapRow.role_title),
    totalHours: Number(roadmapRow.total_hours),
    createdAt: String(roadmapRow.created_at),
    milestones: milestoneRows.map((m) => ({
      id: String(m.id),
      roadmapId: String(m.roadmap_id),
      phaseNumber: Number(m.phase_number),
      phaseTitle: String(m.phase_title),
      title: String(m.title),
      description: String(m.description),
      deliverable: String(m.deliverable),
      resourceTitle: String(m.resource_title),
      resourceUrl: String(m.resource_url),
      estimatedHours: Number(m.estimated_hours),
      status: String(m.status) as MilestoneStatus,
      sortOrder: Number(m.sort_order),
    })),
  };
}

export function updateProfileAndRecompute(
  updates: Partial<CareerProfile>
): { profile: CareerProfile; matches: CareerMatch[] } {
  const db = getDb();
  const current = getActiveProfile();
  const currentMatches = getMatches(current.id);
  const currentTargetSlug = currentMatches.find((m) => m.isTarget)?.roleSlug;

  const merged: CareerProfile = {
    ...current,
    ...updates,
    id: current.id,
    updatedAt: new Date().toISOString(),
  };

  db.prepare(
    `UPDATE profiles SET
      full_name = ?,
      headline = ?,
      current_role = ?,
      years_experience = ?,
      location_pref = ?,
      target_compensation = ?,
      resume_text = ?,
      skills_json = ?,
      dimensions_json = ?,
      values_json = ?,
      updated_at = ?
     WHERE id = ?`
  ).run(
    merged.fullName,
    merged.headline,
    merged.currentRole,
    merged.yearsExperience,
    merged.locationPref,
    merged.targetCompensation,
    merged.resumeText,
    JSON.stringify(merged.skills),
    JSON.stringify(merged.dimensions),
    JSON.stringify(merged.workValues),
    merged.updatedAt,
    merged.id
  );

  const recomputedMatches = computeCareerMatches(merged, currentTargetSlug);
  saveMatches(db, merged.id, recomputedMatches);

  return { profile: merged, matches: recomputedMatches };
}

export function setTargetRoleAndRoadmap(roleSlug: string): {
  matches: CareerMatch[];
  roadmap: CareerRoadmap;
} {
  const db = getDb();
  const profile = getActiveProfile();
  const matches = computeCareerMatches(profile, roleSlug);
  saveMatches(db, profile.id, matches);
  const roadmap = createRoadmapForRole(db, profile.id, roleSlug, false);
  return { matches, roadmap };
}

export function updateMilestoneStatus(
  milestoneId: string,
  status: MilestoneStatus
): RoadmapMilestone | null {
  const db = getDb();
  const res = db
    .prepare("UPDATE roadmap_milestones SET status = ? WHERE id = ?")
    .run(status, milestoneId);
  if (res.changes === 0) return null;

  const m = db
    .prepare("SELECT * FROM roadmap_milestones WHERE id = ?")
    .get(milestoneId) as Record<string, unknown>;

  return {
    id: String(m.id),
    roadmapId: String(m.roadmap_id),
    phaseNumber: Number(m.phase_number),
    phaseTitle: String(m.phase_title),
    title: String(m.title),
    description: String(m.description),
    deliverable: String(m.deliverable),
    resourceTitle: String(m.resource_title),
    resourceUrl: String(m.resource_url),
    estimatedHours: Number(m.estimated_hours),
    status: String(m.status) as MilestoneStatus,
    sortOrder: Number(m.sort_order),
  };
}

export function getMentorSession(
  profileId = DEFAULT_PROFILE_ID
): MentorSession {
  const db = getDb();
  const sessionRow = db
    .prepare("SELECT * FROM mentor_sessions WHERE profile_id = ? LIMIT 1")
    .get(profileId) as Record<string, unknown>;

  const msgRows = db
    .prepare(
      "SELECT * FROM mentor_messages WHERE session_id = ? ORDER BY created_at ASC"
    )
    .all(String(sessionRow.id)) as Array<Record<string, unknown>>;

  return {
    id: String(sessionRow.id),
    profileId: String(sessionRow.profile_id),
    title: String(sessionRow.title),
    mode: String(sessionRow.mode) as MentorMode,
    updatedAt: String(sessionRow.updated_at),
    messages: msgRows.map((m) => ({
      id: String(m.id),
      sessionId: String(m.session_id),
      role: String(m.role) as MentorMessage["role"],
      content: String(m.content),
      structured: m.structured_json
        ? JSON.parse(String(m.structured_json))
        : null,
      createdAt: String(m.created_at),
    })),
  };
}

export function appendMentorMessages(params: {
  sessionId: string;
  mode: MentorMode;
  userContent: string;
  assistantContent: string;
  structured: MentorMessage["structured"];
}): MentorSession {
  const db = getDb();
  const now = Date.now();
  const userTime = new Date(now).toISOString();
  const assistantTime = new Date(now + 1).toISOString();

  db.prepare(
    "UPDATE mentor_sessions SET mode = ?, updated_at = ? WHERE id = ?"
  ).run(params.mode, assistantTime, params.sessionId);

  const insert = db.prepare(
    `INSERT INTO mentor_messages (id, session_id, role, content, structured_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  );

  insert.run(
    `msg_${now}_u`,
    params.sessionId,
    "user",
    params.userContent,
    null,
    userTime
  );

  insert.run(
    `msg_${now}_a`,
    params.sessionId,
    "assistant",
    params.assistantContent,
    params.structured ? JSON.stringify(params.structured) : null,
    assistantTime
  );

  return getMentorSession();
}

export function getMockInterviews(
  profileId = DEFAULT_PROFILE_ID
): MockInterviewRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM mock_interviews WHERE profile_id = ? ORDER BY created_at DESC"
    )
    .all(profileId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    profileId: String(r.profile_id),
    roleTitle: String(r.role_title),
    question: String(r.question),
    category: String(r.category) as MockInterviewRecord["category"],
    userAnswer: String(r.user_answer),
    score: Number(r.score),
    feedback: JSON.parse(String(r.feedback_json)),
    createdAt: String(r.created_at),
  }));
}

export function saveMockInterview(
  record: Omit<MockInterviewRecord, "id" | "profileId" | "createdAt">
): MockInterviewRecord {
  const db = getDb();
  const id = `int_${Date.now()}`;
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO mock_interviews (
      id, profile_id, role_title, question, category,
      user_answer, score, feedback_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    DEFAULT_PROFILE_ID,
    record.roleTitle,
    record.question,
    record.category,
    record.userAnswer,
    record.score,
    JSON.stringify(record.feedback),
    createdAt
  );

  return {
    id,
    profileId: DEFAULT_PROFILE_ID,
    createdAt,
    ...record,
  };
}
