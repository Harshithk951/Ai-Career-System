# Atlas — Career Architecture & Guidance Studio

A full-stack AI Career Guidance System built with Next.js (App Router), TypeScript, Tailwind CSS, and local SQLite persistence (`node:sqlite`).

## Architecture & Capabilities

- **Career Dossier & Resume Extractor (`/api/profile`)**: Persists user background, target compensation, 5-axis capability calibration (`Systems`, `Product`, `Analytics`, `Leadership`, `Craft`), work values, and verified skill inventory. Includes automated resume skill & experience signal parsing.
- **Trajectory Cartography Engine (`/api/bootstrap`, `/api/roadmap`)**: Ranks curated high-leverage career tracks using weighted skill coverage, capability vector alignment, and value fit; generates multi-phase roadmaps with deliverables and curated resources.
- **Interactive Transition Roadmap (`/api/roadmap/milestones/[id]`)**: Persists milestone states (`todo`, `in_progress`, `done`) and calculates effort logged vs. total roadmap hours.
- **AI Career Strategist (`/api/mentor/chat`)**: Grounded guidance across four specialized modes (`Transition Strategy`, `Resume Rewrite`, `Offer & Comp`, `Loop Prep`) with structured action briefs. Works 100% locally via the deterministic Career Intelligence Engine, and automatically upgrades to live OpenAI or Gemini responses when `OPENAI_API_KEY` or `GEMINI_API_KEY` is configured in `.env`.
- **Mock Interview Studio (`/api/interview`)**: Role-tailored Behavioral, Architecture, Product Sense, and Leadership prompts scored against a quantitative STAR rubric with actionable rewrites persisted to SQLite.

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Optional Live LLM Enrichment

Copy `.env.example` to `.env` and supply either `OPENAI_API_KEY` or `GEMINI_API_KEY`. When omitted, Atlas runs its full local Career Intelligence Engine with zero external dependencies.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```
