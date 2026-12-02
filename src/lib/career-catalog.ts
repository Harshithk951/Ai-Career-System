import { DimensionsMap } from "@/types/career";

export interface RoleBlueprint {
  slug: string;
  title: string;
  category: string;
  salaryRange: string;
  demandSignal: "Surging" | "High" | "Steady";
  summary: string;
  targetDimensions: DimensionsMap;
  requiredSkills: Array<{
    name: string;
    requiredLevel: number;
    weight: number;
  }>;
  idealValues: string[];
  roadmapPhases: Array<{
    phaseNumber: number;
    phaseTitle: string;
    items: Array<{
      title: string;
      description: string;
      deliverable: string;
      resourceTitle: string;
      resourceUrl: string;
      estimatedHours: number;
    }>;
  }>;
  interviewBank: Array<{
    category: "Behavioral" | "Architecture" | "Product Sense" | "Leadership";
    question: string;
  }>;
}

export const ROLE_BLUEPRINTS: RoleBlueprint[] = [
  {
    slug: "ai-product-engineer",
    title: "AI Product Engineer",
    category: "Applied AI & Product",
    salaryRange: "$175k – $245k",
    demandSignal: "Surging",
    summary:
      "Bridges full-stack product craft with LLM orchestration, eval harnesses, latency-aware streaming UX, and structured tool calling.",
    targetDimensions: {
      systems: 82,
      product: 88,
      analytics: 76,
      leadership: 68,
      craft: 86,
    },
    requiredSkills: [
      { name: "TypeScript", requiredLevel: 4, weight: 1.2 },
      { name: "React / Next.js", requiredLevel: 4, weight: 1.1 },
      { name: "LLM Orchestration", requiredLevel: 4, weight: 1.4 },
      { name: "Prompt & Eval Harnesses", requiredLevel: 4, weight: 1.3 },
      { name: "System Architecture", requiredLevel: 3, weight: 1.0 },
      { name: "SQL & Vector Retrieval", requiredLevel: 3, weight: 1.0 },
      { name: "Product Discovery", requiredLevel: 4, weight: 1.1 },
    ],
    idealValues: ["High Autonomy", "Rapid Iteration", "Deep Craft", "User Impact"],
    roadmapPhases: [
      {
        phaseNumber: 1,
        phaseTitle: "Foundations & Eval Rigor",
        items: [
          {
            title: "Build an Automated LLM Eval & Golden Dataset Harness",
            description:
              "Stop judging prompts by intuition. Create a reproducible benchmark suite measuring latency, groundedness, and JSON schema adherence across 50 edge cases.",
            deliverable: "CLI eval runner with pass/fail regression matrix",
            resourceTitle: "Anthropic — Building Effective Agents & Evals",
            resourceUrl: "https://www.anthropic.com/research/building-effective-agents",
            estimatedHours: 14,
          },
          {
            title: "Master Streaming Tool-Use & Structured Output Pipelines",
            description:
              "Implement partial JSON streaming, deterministic fallback states, and server-side tool execution with strict Zod validation.",
            deliverable: "Streaming assistant endpoint with tool-call audit log",
            resourceTitle: "Vercel AI SDK — Tool Calling & Streaming Architecture",
            resourceUrl: "https://sdk.vercel.ai/docs",
            estimatedHours: 12,
          },
        ],
      },
      {
        phaseNumber: 2,
        phaseTitle: "Retrieval & Production Reliability",
        items: [
          {
            title: "Hybrid Search (BM25 + Dense Embeddings + Reranking)",
            description:
              "Design a hybrid retrieval pipeline that handles exact keyword precision alongside semantic recall, complete with citation provenance.",
            deliverable: "Retrieval benchmark comparing cosine vs. hybrid + rerank",
            resourceTitle: "Eugene Yan — Improving RAG & Retrieval Quality",
            resourceUrl: "https://eugeneyan.com/writing/llm-patterns/",
            estimatedHours: 16,
          },
          {
            title: "Cost, Token Budgeting & Guardrail Telemetry",
            description:
              "Instrument token economics per user workflow, semantic caching, and prompt-injection boundary checks.",
            deliverable: "Observability dashboard tracking cost/request & P95 TTFT",
            resourceTitle: "OpenTelemetry GenAI Semantic Conventions",
            resourceUrl: "https://opentelemetry.io/docs/",
            estimatedHours: 10,
          },
        ],
      },
      {
        phaseNumber: 3,
        phaseTitle: "Signature Case Study & Positioning",
        items: [
          {
            title: "Ship a Vertical AI Workflow with Human-in-the-Loop UX",
            description:
              "Package a complete domain workflow featuring inline diff review, confidence scoring, and undoable agent actions.",
            deliverable: "Deployed live demo + architectural write-up",
            resourceTitle: "Maggie Appleton — AI Interface Patterns",
            resourceUrl: "https://maggieappleton.com/",
            estimatedHours: 20,
          },
        ],
      },
    ],
    interviewBank: [
      {
        category: "Architecture",
        question:
          "How would you design an AI workflow that must return structured, citation-backed analysis under 2.5 seconds P95 while preventing silent hallucinations?",
      },
      {
        category: "Product Sense",
        question:
          "Users say your AI feature feels 'unpredictable.' Walk through how you diagnose whether the root cause is prompt drift, retrieval noise, or UX framing.",
      },
      {
        category: "Behavioral",
        question:
          "Tell me about a time you shipped a technically ambitious feature where initial user adoption lagged—how did you uncover the gap and iterate?",
      },
    ],
  },
  {
    slug: "design-engineer",
    title: "Staff Design Engineer",
    category: "Craft & Frontend Architecture",
    salaryRange: "$170k – $235k",
    demandSignal: "High",
    summary:
      "Unites editorial visual direction, spring-physics interaction design, accessible design systems, and high-performance browser rendering.",
    targetDimensions: {
      systems: 78,
      product: 84,
      analytics: 60,
      leadership: 74,
      craft: 96,
    },
    requiredSkills: [
      { name: "TypeScript", requiredLevel: 4, weight: 1.1 },
      { name: "React / Next.js", requiredLevel: 5, weight: 1.4 },
      { name: "Design Systems", requiredLevel: 5, weight: 1.4 },
      { name: "Motion & Interaction Craft", requiredLevel: 4, weight: 1.3 },
      { name: "Accessibility (WCAG)", requiredLevel: 4, weight: 1.2 },
      { name: "Web Performance", requiredLevel: 4, weight: 1.1 },
    ],
    idealValues: ["Deep Craft", "User Impact", "High Autonomy", "Creative Ownership"],
    roadmapPhases: [
      {
        phaseNumber: 1,
        phaseTitle: "Token Architecture & Accessible Primitives",
        items: [
          {
            title: "Build a Multi-Brand Headless Primitive Library",
            description:
              "Author keyboard-navigable Dialog, Combobox, and Command Palette primitives with roving tabindex and zero external UI bloat.",
            deliverable: "Published primitive kit with 100% keyboard/ARIA tests",
            resourceTitle: "WAI-ARIA Authoring Practices Guide",
            resourceUrl: "https://www.w3.org/WAI/ARIA/apg/",
            estimatedHours: 15,
          },
          {
            title: "GPU-Composited Spring Choreography & Reduced Motion",
            description:
              "Create fluid gesture-driven transitions confined strictly to transform/opacity with automatic prefers-reduced-motion degradation.",
            deliverable: "Interactive motion spec gallery with 60fps profiler trace",
            resourceTitle: "Emil Kowalski — Why Custom Easing Matters",
            resourceUrl: "https://emilkowal.ski/",
            estimatedHours: 12,
          },
        ],
      },
      {
        phaseNumber: 2,
        phaseTitle: "Rendering Performance & Visual Systems",
        items: [
          {
            title: "Eliminate Layout Shifts & Audit Core Web Vitals",
            description:
              "Profile paint storms, hydration bottlenecks, and font loading strategies to sustain sub-100ms INP on data-dense views.",
            deliverable: "Before/after Chrome DevTools flamegraph case study",
            resourceTitle: "web.dev — Optimize Interaction to Next Paint",
            resourceUrl: "https://web.dev/articles/inp",
            estimatedHours: 10,
          },
        ],
      },
    ],
    interviewBank: [
      {
        category: "Architecture",
        question:
          "How do you architect design tokens and component APIs so product teams move fast without fragmenting visual consistency or accessibility?",
      },
      {
        category: "Leadership",
        question:
          "Describe a time you pushed back on a product deadline to protect interface quality—how did you frame the trade-off to stakeholders?",
      },
    ],
  },
  {
    slug: "staff-systems-architect",
    title: "Staff Full-Stack Systems Architect",
    category: "Distributed & Platform Engineering",
    salaryRange: "$195k – $275k",
    demandSignal: "High",
    summary:
      "Designs resilient end-to-end distributed platforms, data consistency models, and developer leverage across multi-team engineering orgs.",
    targetDimensions: {
      systems: 95,
      product: 72,
      analytics: 82,
      leadership: 88,
      craft: 76,
    },
    requiredSkills: [
      { name: "System Architecture", requiredLevel: 5, weight: 1.5 },
      { name: "TypeScript", requiredLevel: 4, weight: 1.1 },
      { name: "Distributed Databases", requiredLevel: 4, weight: 1.3 },
      { name: "API & Event Design", requiredLevel: 5, weight: 1.3 },
      { name: "Observability & SRE", requiredLevel: 4, weight: 1.2 },
      { name: "Technical Strategy", requiredLevel: 4, weight: 1.2 },
    ],
    idealValues: ["Technical Rigor", "Systems Leverage", "Mentorship", "Scale"],
    roadmapPhases: [
      {
        phaseNumber: 1,
        phaseTitle: "Consistency, Resilience & Data Modeling",
        items: [
          {
            title: "Write 3 Production RFCs with Failure-Mode Matrices",
            description:
              "Practice staff-level technical communication by documenting idempotency, backpressure, and schema migration strategies.",
            deliverable: "Portfolio of 3 peer-review-ready architecture RFCs",
            resourceTitle: "Martin Kleppmann — Designing Data-Intensive Applications",
            resourceUrl: "https://dataintensive.net/",
            estimatedHours: 18,
          },
          {
            title: "Event-Driven Outbox Pattern & Replayable Queues",
            description:
              "Implement transactional outbox guarantees and dead-letter recovery in a real multi-service simulation.",
            deliverable: "Fault-injection demo surviving worker crashes",
            resourceTitle: "AWS Builders' Library — Timeouts, Retries, Backoff",
            resourceUrl: "https://aws.amazon.com/builders-library/",
            estimatedHours: 16,
          },
        ],
      },
      {
        phaseNumber: 2,
        phaseTitle: "Organizational Leverage",
        items: [
          {
            title: "Design Golden Paths & Automated Architecture Fitness Checks",
            description:
              "Codify latency budgets, contract tests, and CI dependency gates that raise baseline quality without blocking velocity.",
            deliverable: "Reusable platform starter & fitness CI workflow",
            resourceTitle: "StaffEng — Archetypes & Influence Without Authority",
            resourceUrl: "https://staffeng.com/",
            estimatedHours: 12,
          },
        ],
      },
    ],
    interviewBank: [
      {
        category: "Architecture",
        question:
          "Your monolith's checkout database is hitting write-lock saturation during flash spikes. Walk through your phased mitigation without halting feature delivery.",
      },
      {
        category: "Leadership",
        question:
          "Tell me about an architectural migration you led across multiple squads where consensus was initially split.",
      },
    ],
  },
  {
    slug: "applied-ml-engineer",
    title: "Applied ML & Agents Engineer",
    category: "Machine Learning Systems",
    salaryRange: "$185k – $265k",
    demandSignal: "Surging",
    summary:
      "Specializes in fine-tuning, evaluation science, inference optimization, and multi-step agent reliability in production.",
    targetDimensions: {
      systems: 88,
      product: 70,
      analytics: 94,
      leadership: 66,
      craft: 72,
    },
    requiredSkills: [
      { name: "Python & PyTorch", requiredLevel: 4, weight: 1.4 },
      { name: "LLM Orchestration", requiredLevel: 5, weight: 1.4 },
      { name: "Prompt & Eval Harnesses", requiredLevel: 5, weight: 1.4 },
      { name: "SQL & Vector Retrieval", requiredLevel: 4, weight: 1.2 },
      { name: "System Architecture", requiredLevel: 4, weight: 1.1 },
      { name: "Statistical Experimentation", requiredLevel: 4, weight: 1.2 },
    ],
    idealValues: ["Technical Rigor", "Scientific Method", "High Autonomy", "Scale"],
    roadmapPhases: [
      {
        phaseNumber: 1,
        phaseTitle: "Evaluation Science & Model Adaptation",
        items: [
          {
            title: "Curate Preference Datasets & Run LoRA Fine-Tuning",
            description:
              "Benchmark zero-shot frontier models vs. domain-tuned open-weight models on cost, latency, and domain accuracy.",
            deliverable: "Reproducible fine-tune notebook + Pareto cost/quality chart",
            resourceTitle: "Hugging Face PEFT & TRL Documentation",
            resourceUrl: "https://huggingface.co/docs/trl/index",
            estimatedHours: 22,
          },
          {
            title: "Build Judge-Model Calibration & Inter-Rater Agreement",
            description:
              "Validate LLM-as-a-judge rubrics against human expert labels using Cohen's kappa.",
            deliverable: "Calibrated evaluation pipeline report",
            resourceTitle: "Hamel Husain — Your AI Product Needs Evals",
            resourceUrl: "https://hamel.dev/blog/posts/evals/",
            estimatedHours: 14,
          },
        ],
      },
    ],
    interviewBank: [
      {
        category: "Architecture",
        question:
          "When would you choose prompt engineering + RAG over fine-tuning a smaller model, and what metrics trigger that switch?",
      },
      {
        category: "Product Sense",
        question:
          "How do you design an offline evaluation metric that reliably correlates with long-term user retention?",
      },
    ],
  },
  {
    slug: "technical-product-lead",
    title: "AI Technical Product Manager",
    category: "Product Strategy & Leadership",
    salaryRange: "$165k – $230k",
    demandSignal: "High",
    summary:
      "Defines high-conviction AI product bets, aligns probabilistic system capabilities with measurable customer ROI, and leads cross-functional execution.",
    targetDimensions: {
      systems: 68,
      product: 96,
      analytics: 86,
      leadership: 92,
      craft: 78,
    },
    requiredSkills: [
      { name: "Product Discovery", requiredLevel: 5, weight: 1.5 },
      { name: "Statistical Experimentation", requiredLevel: 4, weight: 1.2 },
      { name: "LLM Orchestration", requiredLevel: 3, weight: 1.1 },
      { name: "Technical Strategy", requiredLevel: 5, weight: 1.3 },
      { name: "Stakeholder Alignment", requiredLevel: 5, weight: 1.3 },
      { name: "Prompt & Eval Harnesses", requiredLevel: 3, weight: 1.0 },
    ],
    idealValues: ["User Impact", "Strategic Clarity", "Mentorship", "Rapid Iteration"],
    roadmapPhases: [
      {
        phaseNumber: 1,
        phaseTitle: "AI Product Economics & Discovery",
        items: [
          {
            title: "Author an AI Product PRD with Probabilistic Acceptance Criteria",
            description:
              "Replace binary specs with confidence thresholds, fallback UX, unit economics, and safety boundaries.",
            deliverable: "Complete AI PRD + financial sensitivity model",
            resourceTitle: "Lenny's Newsletter — Building AI Products",
            resourceUrl: "https://www.lennysnewsletter.com/",
            estimatedHours: 12,
          },
          {
            title: "Conduct 8 Structured Customer Workflow Shadowing Interviews",
            description:
              "Map high-friction manual workflows where human-in-the-loop automation saves 5+ hours weekly.",
            deliverable: "Opportunity solution tree & prioritized wedge roadmap",
            resourceTitle: "Teresa Torres — Continuous Discovery Habits",
            resourceUrl: "https://www.producttalk.org/",
            estimatedHours: 14,
          },
        ],
      },
    ],
    interviewBank: [
      {
        category: "Product Sense",
        question:
          "Design an AI onboarding copilot for B2B finance teams. What is your day-one wedge, and how do you price it?",
      },
      {
        category: "Leadership",
        question:
          "How do you align engineering and legal/compliance teams when shipping a feature whose outputs cannot be 100% deterministic?",
      },
    ],
  },
  {
    slug: "developer-experience-lead",
    title: "Developer Experience (DX) Lead",
    category: "Platform & Ecosystem",
    salaryRange: "$165k – $225k",
    demandSignal: "Steady",
    summary:
      "Turns complex SDKs, CLIs, and internal platforms into intuitive tools developers genuinely love—combining systems engineering with sharp communication.",
    targetDimensions: {
      systems: 84,
      product: 82,
      analytics: 70,
      leadership: 80,
      craft: 88,
    },
    requiredSkills: [
      { name: "TypeScript", requiredLevel: 4, weight: 1.3 },
      { name: "API & Event Design", requiredLevel: 5, weight: 1.4 },
      { name: "React / Next.js", requiredLevel: 4, weight: 1.1 },
      { name: "Design Systems", requiredLevel: 3, weight: 1.0 },
      { name: "Product Discovery", requiredLevel: 4, weight: 1.2 },
      { name: "Technical Strategy", requiredLevel: 4, weight: 1.2 },
    ],
    idealValues: ["Deep Craft", "User Impact", "Mentorship", "High Autonomy"],
    roadmapPhases: [
      {
        phaseNumber: 1,
        phaseTitle: "SDK Ergonomics & Zero-to-One Onboarding",
        items: [
          {
            title: "Reduce Time-to-First-Hello-World Under 3 Minutes",
            description:
              "Audit friction points in authentication, local emulation, and TypeScript error messages; ship an interactive quickstart CLI.",
            deliverable: "CLI scaffold + friction teardown video",
            resourceTitle: "Stripe API Design & DX Principles",
            resourceUrl: "https://stripe.com/docs/api",
            estimatedHours: 14,
          },
        ],
      },
    ],
    interviewBank: [
      {
        category: "Product Sense",
        question:
          "If developers keep abandoning your SDK at step 2 of setup, how do you instrument and redesign the onboarding funnel?",
      },
      {
        category: "Architecture",
        question:
          "How do you evolve a public TypeScript SDK with strict backward compatibility while fixing an ergonomic flaw in v1?",
      },
    ],
  },
];
