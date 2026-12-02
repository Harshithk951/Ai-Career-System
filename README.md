# Atlas — Career Architecture & Guidance Studio

Atlas is a full-stack AI Career Guidance System built with Next.js (App Router), TypeScript, Tailwind CSS, and embedded SQLite (`node:sqlite`). It turns a candidate's background, skills, and work values into a persistent career dossier, ranked role trajectories, an interactive multi-phase transition roadmap, a context-aware career strategist, and a STAR-rubric mock interview studio.

---

## Key Capabilities

- **Career Dossier & Resume Extraction**
  - Edit profile coordinates, experience, target compensation, verified skill inventory (1–5 scale), 5-axis capability calibration (`Systems`, `Product`, `Analytics`, `Leadership`, `Craft`), and core work values.
  - Paste resume or background text to extract canonical skills, experience years, and capability signals (`extractSkillsFromResumeAsync`), automatically recomputing role matches.
- **Role Cartography & Trajectory Matching**
  - Weighted scoring engine across 6 curated modern tracks (`AI Product Engineer`, `Staff Design Engineer`, `Staff Full-Stack Systems Architect`, `Applied ML & Agents Engineer`, `AI Technical Product Manager`, `Developer Experience (DX) Lead`).
  - Interactive 5-axis SVG Skill Envelope Map comparing your capability signature against target role requirements.
- **Interactive Transition Roadmap**
  - Multi-phase learning and proof-of-work deliverables per target role, with persisted milestone states (`todo`, `in_progress`, `done`), effort-hour tracking, and curated technical references.
- **Executive AI Guidance Studio**
  - **Career Strategist**: Four specialized modes (`Transition Strategy`, `Resume Rewrite`, `Offer & Comp`, `Loop Prep`) grounded in your active dossier, skill gaps, and next roadmap milestone.
  - **Mock Interview Lab**: Role-tailored Behavioral, Architecture, Product Sense, and Leadership prompts scored against a quantitative STAR rubric (`Situation`, `Task`, `Action`, `Result`) with strengths, gaps, and an upgraded framing example.
- **Live LLM + Local Fallback**
  - Automatically uses `OPENAI_API_KEY` (`gpt-4o-mini`) or `GEMINI_API_KEY` (`gemini-2.0-flash`) when configured, with a deterministic local Career Intelligence Engine fallback so all workflows operate offline with zero external dependencies.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **UI & Typography**: React 19, Tailwind CSS v4, self-hosted `@fontsource/instrument-serif`, `@fontsource/plus-jakarta-sans`, and `@fontsource/jetbrains-mono`
- **Database**: Built-in Node.js SQLite (`node:sqlite` `DatabaseSync`) with WAL mode stored at `data/atlas.db`
- **AI Integration**: Unified structured-JSON client (`callStructuredLLM`) supporting OpenAI and Google Gemini REST APIs

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── bootstrap/route.ts                # Workspace hydration endpoint
│   │   ├── interview/route.ts                # Interview prompt bank & STAR evaluator
│   │   ├── mentor/chat/route.ts              # Grounded Career Strategist endpoint
│   │   ├── profile/route.ts                  # Dossier update & resume extraction
│   │   └── roadmap/
│   │       ├── route.ts                      # Target role switch & roadmap generation
│   │       └── milestones/[id]/route.ts      # Milestone status persistence
│   ├── globals.css                           # Design tokens & motion utilities
│   ├── layout.tsx                            # Root layout & self-hosted fonts
│   └── page.tsx                              # Server-hydrated workspace entry
├── components/
│   ├── AtlasApp.tsx                          # Client workspace state orchestrator
│   ├── DossierView.tsx                       # Dossier & resume intake view
│   ├── DoubleBezel.tsx                       # Nested surface & kinetic CTA primitives
│   ├── FloatingNav.tsx                       # Responsive floating pill navigation
│   ├── Icons.tsx                             # Geometric SVG line icons
│   ├── OverviewView.tsx                      # Editorial dossier summary & velocity
│   ├── RoadmapView.tsx                       # Multi-phase milestone tracker
│   ├── SkillCartography.tsx                  # 5-axis SVG capability radar
│   ├── StudioView.tsx                        # Strategist chat & Mock Interview Lab
│   └── TrajectoriesView.tsx                  # Role comparison & gap inspector
├── lib/
│   ├── career-catalog.ts                     # Curated role blueprints & interview banks
│   ├── career-engine.ts                      # Matching, LLM client, & STAR rubric
│   └── db.ts                                 # SQLite schema, seed data, & queries
└── types/
    └── career.ts                             # Shared TypeScript domain contracts
```

---

## Database Schema (`data/atlas.db`)

Atlas initializes SQLite automatically on first request with WAL mode enabled and seeds a starter dossier so the workspace is immediately interactive:

| Table | Purpose |
| --- | --- |
| `profiles` | Candidate coordinates, skills JSON, 5-axis dimensions, work values, resume text |
| `career_matches` | Ranked role matches, readiness horizon, salary bands, and skill-gap breakdowns |
| `roadmaps` | Active target role roadmap metadata and total estimated hours |
| `roadmap_milestones` | Phase-ordered milestones, deliverables, resources, and completion status |
| `mentor_sessions` | Active strategist conversation metadata and mode |
| `mentor_messages` | Persisted user/assistant messages and structured brief cards |
| `mock_interviews` | Submitted interview answers, STAR scores, feedback, and upgraded examples |

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/bootstrap` | Returns full workspace state (`profile`, `matches`, `activeRoadmap`, `mentorSession`, `interviews`, `llmConfigured`). |
| `PUT` | `/api/profile` | Updates profile fields, optionally parses `resumeText` (`parseResume: true`), and recomputes career matches. |
| `POST` | `/api/roadmap` | Switches active target role (`{ roleSlug }`) and regenerates the transition roadmap. |
| `PATCH` | `/api/roadmap/milestones/[id]` | Updates milestone status (`todo` \| `in_progress` \| `done`). |
| `POST` | `/api/mentor/chat` | Sends a message (`{ message, mode }`) to the Career Strategist and persists both turns. |
| `GET` | `/api/interview?roleSlug=...` | Returns role-tailored interview prompts and past evaluations. |
| `POST` | `/api/interview` | Evaluates a candidate answer (`{ roleTitle, question, category, userAnswer }`) against the STAR rubric. |

---

## Getting Started

### Prerequisites

- **Node.js >= 22.5** (built with Node v25; requires `node:sqlite` support)
- **npm**

### Installation & Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Configuration (`.env` / `.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `OPENAI_API_KEY` | No | Enables OpenAI (`gpt-4o-mini`) for resume extraction, strategist chat, and interview grading. |
| `GEMINI_API_KEY` | No | Enables Google Gemini (`gemini-2.0-flash`) when `OPENAI_API_KEY` is not set. |

If neither key is set, Atlas runs its deterministic local Career Intelligence Engine with no external API calls.

### Production Build & Verification

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```
