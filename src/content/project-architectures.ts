export type ArchLayer = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type ArchNodeKind =
  | 'input'
  | 'ui'
  | 'api'
  | 'agent'
  | 'logic'
  | 'model'
  | 'store'
  | 'gate'
  | 'output';

export type ArchNode = {
  id: string;
  label: string;
  sublabel: string;
  kind: ArchNodeKind;
  x: number;
  y: number;
  w: number;
  h: number;
  detail: string;
  tech: string;
  source?: string;
};

export type ArchEdge = {
  id: string;
  from: string;
  to: string;
  label?: string;
  style?: 'solid' | 'dashed' | 'loop';
  path: string;
  labelPos?: [number, number];
};

export type ProjectArchitecture = {
  slug: string;
  title: string;
  pattern: string;
  summary: string;
  repoStatus: 'public-verified' | 'private-case-study';
  viewBox: [number, number];
  layers: ArchLayer[];
  nodes: ArchNode[];
  edges: ArchEdge[];
};

export const projectArchitectures: Record<string, ProjectArchitecture> = {
  'multi-agent-orchestration': {
    slug: 'multi-agent-orchestration',
    title: 'LangGraph Multi-Agent Orchestration & Quality Gate',
    pattern: 'Stateful DAG · Conditional Routing · Bounded Self-Repair',
    summary:
      'Five LLM-backed roles share a typed AgentState inside LangGraph while an independent deterministic Quality Gate runs Ruff, pytest, and Bandit—routing failures back to Coder up to 3 repair attempts.',
    repoStatus: 'public-verified',
    viewBox: [1220, 665.6],
    layers: [
      { id: 'l-client', label: 'CLIENT & API', x: 22, y: 23, w: 1176.1, h: 125.4 },
      { id: 'l-graph', label: 'LANGGRAPH STATE MACHINE (5 AI AGENTS + DETERMINISTIC GATE)', x: 22, y: 176.6, w: 1176.1, h: 273.9 },
      { id: 'l-infra', label: 'MODEL PROVIDERS, RAG MEMORY & PERSISTENCE', x: 22, y: 478.7, w: 1176.1, h: 161.3 }
    ],
    nodes: [
      { id: 'ui', label: 'Next.js Workspace', sublabel: 'SSE stream · approvals', kind: 'ui', x: 68.3, y: 58.9, w: 268.4, h: 66.6, detail: 'Displays live workflow events, generated files, test material, and quality gate verdicts with optional human approval pauses.', tech: 'Next.js / React / SSE', source: 'frontend/app/app/workflows/[id]/page.tsx' },
      { id: 'api', label: 'FastAPI Service', sublabel: 'REST · auth · routing', kind: 'api', x: 475.8, y: 58.9, w: 268.4, h: 66.6, detail: 'Receives requirements, launches LangGraph runs, manages sandbox workspaces, and streams typed SSE events back to the client.', tech: 'FastAPI / Python', source: 'backend/app/api/workflows.py' },
      { id: 'workspace', label: 'Sandbox Workspace', sublabel: 'Isolated session files', kind: 'output', x: 883.3, y: 58.9, w: 268.4, h: 66.6, detail: 'Per-session isolated directory storing generated source files, pytest suites, and exportable artifacts.', tech: 'Filesystem / FastAPI', source: 'backend/app/api/workspace.py' },

      { id: 'planner', label: 'Planner', sublabel: '01 · Agent', kind: 'agent', x: 48.8, y: 245.8, w: 153.7, h: 81.9, detail: 'Decomposes the requirement into an execution plan validated by PlanContractValidator and selects required_agents.', tech: 'LangGraph Node', source: 'backend/app/agents/planner.py' },
      { id: 'research', label: 'Research', sublabel: '02 · Agent', kind: 'agent', x: 236.7, y: 245.8, w: 153.7, h: 81.9, detail: 'Queries ChromaDB for up to 5 relevant context chunks (plus optional GitHub tool) and summarizes findings into state.', tech: 'LangGraph / RAG', source: 'backend/app/agents/research.py' },
      { id: 'coder', label: 'Coder', sublabel: '03 · Agent', kind: 'agent', x: 424.6, y: 245.8, w: 153.7, h: 81.9, detail: 'Writes workspace code from the plan, research notes, and any bug_report emitted by a failed Quality Gate.', tech: 'LangGraph Node', source: 'backend/app/agents/coder.py' },
      { id: 'tester', label: 'Tester', sublabel: '04 · Agent', kind: 'agent', x: 612.4, y: 245.8, w: 153.7, h: 81.9, detail: 'Generates pytest tests and coverage analysis targeting the artifacts written by Coder.', tech: 'LangGraph Node', source: 'backend/app/agents/tester.py' },
      { id: 'gate', label: 'Quality Gate', sublabel: 'Deterministic check', kind: 'gate', x: 800.3, y: 245.8, w: 168.4, h: 81.9, detail: 'Non-AI validator executing contract checks, syntax/import validation, Ruff, pytest, and Bandit. Fails closed on missing evidence.', tech: 'Ruff · pytest · Bandit', source: 'backend/app/agents/validator.py' },
      { id: 'reviewer', label: 'Reviewer', sublabel: '05 · Agent', kind: 'agent', x: 1002.8, y: 245.8, w: 161, h: 81.9, detail: 'Produces the final code quality review grounded in the recorded execution evidence and Quality Gate status.', tech: 'LangGraph Node', source: 'backend/app/agents/reviewer.py' },

      { id: 'ollama', label: 'Inference Client', sublabel: 'Ollama (local) / Groq', kind: 'model', x: 78.1, y: 522.2, w: 280.6, h: 76.8, detail: 'Provides LLM chat completions for the five agent roles without requiring cloud API keys in local mode.', tech: 'Ollama / langchain-ollama', source: 'backend/app/ai/ollama_client.py' },
      { id: 'chroma', label: 'ChromaDB Vector Store', sublabel: 'nomic-embed-text RAG', kind: 'store', x: 468.5, y: 522.2, w: 283, h: 76.8, detail: 'Stores chunked knowledge documents and planning memory retrieved by the Research agent.', tech: 'ChromaDB', source: 'backend/app/knowledge/vectorstore/chroma.py' },
      { id: 'postgres', label: 'PostgreSQL', sublabel: 'Sessions · traces · checkpoints', kind: 'store', x: 861.3, y: 522.2, w: 280.6, h: 76.8, detail: 'Persists workflow checkpoints, agent executions, chat history, and knowledge metadata via Alembic migrations.', tech: 'PostgreSQL / Alembic', source: 'backend/app/db/database.py' }
    ],
    edges: [
      { id: 'e-ui-api', from: 'ui', to: 'api', label: 'prompt / approve', path: 'M 336.7 92.2 L 475.8 92.2', labelPos: [406.3, 79.4] },
      { id: 'e-api-ws', from: 'api', to: 'workspace', label: 'artifacts', path: 'M 744.2 92.2 L 883.3 92.2', labelPos: [813.7, 79.4] },
      { id: 'e-api-plan', from: 'api', to: 'planner', path: 'M 524.6 125.4 L 524.6 163.8 L 125.7 163.8 L 125.7 245.8' },
      { id: 'e-plan-res', from: 'planner', to: 'research', path: 'M 202.5 286.7 L 236.7 286.7' },
      { id: 'e-res-cod', from: 'research', to: 'coder', path: 'M 390.4 286.7 L 424.6 286.7' },
      { id: 'e-cod-tst', from: 'coder', to: 'tester', path: 'M 578.3 286.7 L 612.4 286.7' },
      { id: 'e-tst-gate', from: 'tester', to: 'gate', path: 'M 766.2 286.7 L 800.3 286.7' },
      { id: 'e-gate-rev', from: 'gate', to: 'reviewer', label: 'pass', path: 'M 968.7 286.7 L 1002.8 286.7', labelPos: [985.8, 273.9] },
      { id: 'e-gate-repair', from: 'gate', to: 'coder', label: 'fail & repair_attempts < 3', style: 'loop', path: 'M 884.5 327.7 C 884.5 407, 501.4 407, 501.4 327.7', labelPos: [693, 395.5] },
      { id: 'e-ollama-cod', from: 'ollama', to: 'coder', style: 'dashed', path: 'M 218.4 522.2 L 218.4 435.2 L 469.7 435.2 L 469.7 327.7' },
      { id: 'e-chroma-res', from: 'chroma', to: 'research', style: 'dashed', label: 'top-5 chunks', path: 'M 585.6 522.2 L 585.6 455.7 L 313.5 455.7 L 313.5 327.7', labelPos: [449, 445.4] },
      { id: 'e-pg-gate', from: 'postgres', to: 'gate', style: 'dashed', path: 'M 1001.6 522.2 L 1001.6 435.2 L 915 435.2 L 915 327.7' }
    ]
  },

  'ai-disease-recognition': {
    slug: 'ai-disease-recognition',
    title: 'Dual-Branch Symptom & Medical Image Inference',
    pattern: 'Dual Pipeline · Modality Routing · Specialist CNNs',
    summary:
      'Flask exposes separate inference branches: tabular symptoms flow through fuzzy matching into a scikit-learn Random Forest, while uploaded scans pass through a MobileNetV2 modality router into three specialist TensorFlow CNNs.',
    repoStatus: 'public-verified',
    viewBox: [1220, 563.2],
    layers: [
      { id: 'l-in', label: 'BROWSER & FLASK API', x: 22, y: 23, w: 1176.1, h: 115.2 },
      { id: 'l-sym', label: 'BRANCH A · TABULAR SYMPTOM PREDICTION', x: 22, y: 161.3, w: 1176.1, h: 138.2 },
      { id: 'l-img', label: 'BRANCH B · MEDICAL IMAGE CLASSIFICATION', x: 22, y: 322.6, w: 1176.1, h: 215 }
    ],
    nodes: [
      { id: 'sym-ui', label: 'Symptom Form', sublabel: 'POST /predict-symptoms', kind: 'ui', x: 63.4, y: 58.9, w: 268.4, h: 61.4, detail: 'Collects symptom terms from the user and fetches recognized vocabulary via GET /get-symptoms.', tech: 'HTML / JS / Flask', source: 'frontend/templates/symptom_checker.html' },
      { id: 'flask', label: 'Flask Backend', sublabel: 'app.py · 16 MB limit', kind: 'api', x: 475.8, y: 58.9, w: 268.4, h: 61.4, detail: 'Validates non-empty symptom payloads, sanitizes image filenames and extensions, and dispatches to independent predictors.', tech: 'Flask / Python', source: 'backend/app.py' },
      { id: 'img-ui', label: 'Image Upload Form', sublabel: 'POST /predict-image', kind: 'ui', x: 888.2, y: 58.9, w: 268.4, h: 61.4, detail: 'Accepts multipart chest X-ray, brain MRI, or bone X-ray uploads for research classification.', tech: 'HTML / JS / Flask', source: 'frontend/templates/image_analysis.html' },

      { id: 'fuzzy', label: 'Fuzzy Term Matcher', sublabel: 'Vocabulary alignment', kind: 'logic', x: 78.1, y: 202.2, w: 273.3, h: 69.1, detail: 'Matches user-entered terms to the training symptom vocabulary, returning matched and unknown terms.', tech: 'Python / Pandas', source: 'backend/model.py' },
      { id: 'rf', label: 'Random Forest Classifier', sublabel: 'predict / predict_proba', kind: 'model', x: 473.4, y: 202.2, w: 273.3, h: 69.1, detail: 'Scores aligned binary symptom vectors and computes ranked candidate labels with feature contributions.', tech: 'scikit-learn', source: 'backend/model.py' },
      { id: 'sym-out', label: 'Ranked Labels JSON', sublabel: 'Terms + candidates', kind: 'output', x: 868.6, y: 202.2, w: 273.3, h: 69.1, detail: 'Returns structured predictions along with matched/unknown symptom transparency.', tech: 'JSON', source: 'backend/app.py' },

      { id: 'prep', label: 'RGB Resize (224×224)', sublabel: 'Pillow + NumPy tensor', kind: 'logic', x: 56.1, y: 391.7, w: 226.9, h: 74.2, detail: 'Converts image mode to RGB and builds separate normalized tensors for the router and specialist CNN.', tech: 'Pillow / NumPy', source: 'backend/model.py' },
      { id: 'router', label: 'Modality Router', sublabel: 'MobileNetV2 transfer', kind: 'model', x: 324.5, y: 391.7, w: 231.8, h: 74.2, detail: 'Frozen ImageNet MobileNetV2 base with GAP + dense head routing scans across the 3 imaging modalities.', tech: 'TensorFlow / Keras', source: 'backend/train_router.py' },
      { id: 'chest', label: 'Chest X-ray CNN', sublabel: 'COVID · Normal · Pneumonia · TB', kind: 'model', x: 610, y: 343, w: 262.3, h: 53.8, detail: 'Custom Sequential Conv2D classifier trained on chest X-ray label space.', tech: 'Keras CNN', source: 'backend/train_cnn.py' },
      { id: 'brain', label: 'Brain MRI CNN', sublabel: 'Glioma · Meningioma · Pituitary · No', kind: 'model', x: 610, y: 407, w: 262.3, h: 53.8, detail: 'Custom Sequential Conv2D classifier for 4 brain MRI categories.', tech: 'Keras CNN', source: 'backend/train_cnn.py' },
      { id: 'bone', label: 'Bone X-ray CNN', sublabel: 'Fractured · Normal', kind: 'model', x: 610, y: 471, w: 262.3, h: 53.8, detail: 'Custom Sequential Conv2D classifier for binary fracture screening.', tech: 'Keras CNN', source: 'backend/train_cnn.py' },
      { id: 'img-out', label: 'Prediction Result', sublabel: 'Label map JSON', kind: 'output', x: 924.8, y: 391.7, w: 231.8, h: 74.2, detail: 'Maps top class output via JSON label maps; note no clinical validation is claimed.', tech: 'Flask / JSON', source: 'backend/class_labels.json' }
    ],
    edges: [
      { id: 'e-sui-fl', from: 'sym-ui', to: 'flask', path: 'M 331.8 89.6 L 475.8 89.6' },
      { id: 'e-iui-fl', from: 'img-ui', to: 'flask', path: 'M 888.2 89.6 L 744.2 89.6' },
      { id: 'e-fl-fz', from: 'flask', to: 'fuzzy', path: 'M 549 120.3 L 549 148.5 L 214.7 148.5 L 214.7 202.2' },
      { id: 'e-fz-rf', from: 'fuzzy', to: 'rf', path: 'M 351.4 236.8 L 473.4 236.8' },
      { id: 'e-rf-so', from: 'rf', to: 'sym-out', path: 'M 746.6 236.8 L 868.6 236.8' },
      { id: 'e-fl-pr', from: 'flask', to: 'prep', path: 'M 671 120.3 L 671 148.5 L 169.6 148.5 L 169.6 391.7' },
      { id: 'e-pr-rt', from: 'prep', to: 'router', path: 'M 283 428.8 L 324.5 428.8' },
      { id: 'e-rt-ch', from: 'router', to: 'chest', path: 'M 556.3 412.2 L 583.2 412.2 L 583.2 369.9 L 610 369.9' },
      { id: 'e-rt-br', from: 'router', to: 'brain', path: 'M 556.3 428.8 L 610 428.8' },
      { id: 'e-rt-bo', from: 'router', to: 'bone', path: 'M 556.3 445.4 L 583.2 445.4 L 583.2 497.9 L 610 497.9' },
      { id: 'e-ch-io', from: 'chest', to: 'img-out', path: 'M 872.3 369.9 L 897.9 369.9 L 897.9 412.2 L 924.8 412.2' },
      { id: 'e-br-io', from: 'brain', to: 'img-out', path: 'M 872.3 428.8 L 924.8 428.8' },
      { id: 'e-bo-io', from: 'bone', to: 'img-out', path: 'M 872.3 497.9 L 897.9 497.9 L 897.9 445.4 L 924.8 445.4' }
    ]
  },

  'web-performance-analyzer': {
    slug: 'web-performance-analyzer',
    title: 'PerfLens Dual-Audit & Gemini Explanation Pipeline',
    pattern: 'Dual Input · External Audit API + Static Analysis · On-Demand LLM',
    summary:
      'Authenticated TanStack Start server functions evaluate live URLs via Google PageSpeed Insights or JS/TS repositories via JSZip static heuristics, persist reports in Supabase, and generate optional Gemini 2.5 Flash summaries.',
    repoStatus: 'public-verified',
    viewBox: [1220, 563.2],
    layers: [
      { id: 'l-in', label: 'INPUT & AUTHENTICATED SERVER FUNCTIONS', x: 22, y: 23, w: 1176.1, h: 117.8 },
      { id: 'l-ana', label: 'AUDIT & STATIC ANALYSIS ENGINES', x: 22, y: 166.4, w: 1176.1, h: 202.2 },
      { id: 'l-out', label: 'PERSISTENCE, AI EXPLANATION & REPORTING', x: 22, y: 394.2, w: 1176.1, h: 143.4 }
    ],
    nodes: [
      { id: 'ui', label: 'React / TanStack UI', sublabel: 'URL · code · repo forms', kind: 'ui', x: 58.6, y: 58.9, w: 273.3, h: 61.4, detail: 'Routes for URL audit, code paste, GitHub repo scan, history, and individual report views.', tech: 'React 19 / TanStack Router', source: 'src/routes/_authenticated/analyze.url.tsx' },
      { id: 'auth', label: 'Supabase Auth Middleware', sublabel: 'Zod input validation', kind: 'gate', x: 470.9, y: 58.9, w: 278.2, h: 61.4, detail: 'Verifies authenticated session and validates URL/strategy or owner/repo schemas before running analysis.', tech: 'Supabase / Zod', source: 'src/integrations/supabase/auth-middleware.ts' },
      { id: 'fn', label: 'Server Functions', sublabel: 'analysis.functions.ts', kind: 'api', x: 885.7, y: 58.9, w: 273.3, h: 61.4, detail: 'Hosts runUrlAnalysis, runGithubAnalysis, explainAnalysis, listAnalyses, and getAnalysis handlers.', tech: 'TanStack Start', source: 'src/lib/analysis.functions.ts' },

      { id: 'psi', label: 'PageSpeed Insights API', sublabel: '4 Lighthouse categories', kind: 'input', x: 73.2, y: 209.9, w: 317.2, h: 74.2, detail: 'Fetches performance, SEO, accessibility, and best-practices scores plus FCP, LCP, TTI, TBT, CLS, and byte weights.', tech: 'Google PSI v5', source: 'src/lib/analysis.functions.ts' },
      { id: 'zip', label: 'GitHub Zipball + JSZip', sublabel: 'Max 300 files / 500 KB', kind: 'logic', x: 456.3, y: 209.9, w: 307.4, h: 74.2, detail: 'Downloads repository zipball, filters supported source files, and feeds eligible text to the shared static analyzer.', tech: 'JSZip / GitHub API', source: 'src/lib/analysis.functions.ts' },
      { id: 'static', label: 'Static Code Analyzer', sublabel: 'Maintainability & security', kind: 'logic', x: 832, y: 209.9, w: 317.2, h: 74.2, detail: 'Detects eval(), innerHTML, unhandled fetch/axios, long functions (>60 lines), deep nesting, and large files; scores 0–100.', tech: 'TypeScript heuristics', source: 'src/lib/analysis.functions.ts' },

      { id: 'db', label: 'Supabase Postgres', sublabel: 'analyses table', kind: 'store', x: 73.2, y: 432.6, w: 317.2, h: 74.2, detail: 'Persists user-scoped scores, metrics, issues, recommendations, and generated ai_summary markdown.', tech: 'Supabase JS', source: 'supabase/migrations/' },
      { id: 'gemini', label: 'Gemini 2.5 Flash', sublabel: 'On-demand explainAnalysis', kind: 'model', x: 456.3, y: 432.6, w: 307.4, h: 74.2, detail: 'Receives stored report JSON via gateway and writes a concise executive summary prioritizing the top 3–5 fixes.', tech: 'google/gemini-2.5-flash', source: 'src/lib/analysis.functions.ts' },
      { id: 'export', label: 'Report & PDF Export', sublabel: 'History · gauges · jsPDF', kind: 'output', x: 832, y: 432.6, w: 317.2, h: 74.2, detail: 'Displays score gauges, severity-tagged issues, and downloadable audit reports.', tech: 'Recharts / jsPDF', source: 'src/lib/report-export.ts' }
    ],
    edges: [
      { id: 'e-ui-auth', from: 'ui', to: 'auth', path: 'M 331.8 89.6 L 470.9 89.6' },
      { id: 'e-auth-fn', from: 'auth', to: 'fn', path: 'M 749.1 89.6 L 885.7 89.6' },
      { id: 'e-fn-psi', from: 'fn', to: 'psi', path: 'M 951.6 120.3 L 951.6 151 L 231.8 151 L 231.8 209.9' },
      { id: 'e-fn-zip', from: 'fn', to: 'zip', path: 'M 1000.4 120.3 L 1000.4 151 L 610 151 L 610 209.9' },
      { id: 'e-zip-st', from: 'zip', to: 'static', path: 'M 763.7 247 L 832 247' },
      { id: 'e-psi-db', from: 'psi', to: 'db', label: 'scores + issues', path: 'M 231.8 284.2 L 231.8 432.6', labelPos: [290.4, 358.4] },
      { id: 'e-st-db', from: 'static', to: 'db', label: 'findings', path: 'M 990.6 284.2 L 990.6 343 L 286.7 343 L 286.7 432.6', labelPos: [639.3, 331.5] },
      { id: 'e-db-gem', from: 'db', to: 'gemini', style: 'dashed', label: 'saved JSON', path: 'M 390.4 469.8 L 456.3 469.8', labelPos: [423.3, 454.4] },
      { id: 'e-gem-exp', from: 'gemini', to: 'export', path: 'M 763.7 469.8 L 832 469.8' }
    ]
  },

  modernizemap: {
    slug: 'modernizemap',
    title: 'Enterprise Modernization Registry & Readiness Gate',
    pattern: 'Layered Service Architecture · Deterministic Evaluation (Private Repo)',
    summary:
      'Architecture reflects the verified private-repo case study notes (no live public GitHub inspection possible). Spring Boot domain services enforce write-time rules over MongoDB records before ReadinessEvaluator derives a verdict.',
    repoStatus: 'private-case-study',
    viewBox: [1220, 537.6],
    layers: [
      { id: 'l-ui', label: 'CLIENT & REST API', x: 22, y: 23, w: 1176.1, h: 115.2 },
      { id: 'l-svc', label: 'SPRING BOOT DOMAIN SERVICES & VALIDATION', x: 22, y: 163.8, w: 1176.1, h: 161.3 },
      { id: 'l-data', label: 'PERSISTENCE & READINESS OUTCOME', x: 22, y: 350.7, w: 1176.1, h: 161.3 }
    ],
    nodes: [
      { id: 'ui', label: 'React 19 / Vite UI', sublabel: 'Inventory & review views', kind: 'ui', x: 78.1, y: 58.9, w: 287.9, h: 61.4, detail: 'Presents enterprise systems, dependency relationships, assessments, initiatives, and review verdicts.', tech: 'React 19 / Vite' },
      { id: 'auth', label: 'JWT & Role Guards', sublabel: 'Reviewer read-only', kind: 'gate', x: 466, y: 58.9, w: 287.9, h: 61.4, detail: 'Restricts mutations to authorized roles while keeping reviewer access read-only.', tech: 'Spring Security / JWT' },
      { id: 'api', label: 'REST Controllers', sublabel: '/api/v1/dependencies', kind: 'api', x: 854, y: 58.9, w: 287.9, h: 61.4, detail: 'Exposes system, dependency, assessment, and initiative endpoints backed by service-layer rules.', tech: 'Java 21 / Spring Boot' },

      { id: 'estate', label: 'System & Dependency Svc', sublabel: 'Duplicate & status checks', kind: 'logic', x: 78.1, y: 207.4, w: 322.1, h: 76.8, detail: 'Validates referenced system existence and rejects duplicate dependency relationships at write time.', tech: 'Spring Boot Service' },
      { id: 'init', label: 'Initiative & Assessment Svc', sublabel: 'Risks · gaps · validations', kind: 'logic', x: 456.3, y: 207.4, w: 307.4, h: 76.8, detail: 'Links proposed modernization work to target systems, tracking risks, gaps, and required/optional validations.', tech: 'Spring Boot Service' },
      { id: 'eval', label: 'ReadinessEvaluator', sublabel: 'Deterministic blocker logic', kind: 'gate', x: 819.8, y: 207.4, w: 322.1, h: 76.8, detail: 'Loads linked records, collects blocking vs. optional reasons, and computes NOT_READY, CONDITIONAL, or READY.', tech: 'Java Domain Logic', source: 'ReadinessEvaluator.java' },

      { id: 'mongo', label: 'Spring Data MongoDB', sublabel: 'Systems · risks · initiatives', kind: 'store', x: 219.6, y: 399.4, w: 341.6, h: 74.2, detail: 'Resolves systems, assessments, initiatives, risks, gaps, and validations by identifier.', tech: 'MongoDB' },
      { id: 'verdict', label: 'Readiness Verdict', sublabel: 'READY / CONDITIONAL / NOT_READY', kind: 'output', x: 658.8, y: 399.4, w: 341.6, h: 74.2, detail: 'Returns the computed outcome alongside traceable counts and blocking/nonblocking reasons.', tech: 'REST JSON' }
    ],
    edges: [
      { id: 'e-ui-auth', from: 'ui', to: 'auth', path: 'M 366 89.6 L 466 89.6' },
      { id: 'e-auth-api', from: 'auth', to: 'api', path: 'M 754 89.6 L 854 89.6' },
      { id: 'e-api-est', from: 'api', to: 'estate', path: 'M 927.2 120.3 L 927.2 148.5 L 239.1 148.5 L 239.1 207.4' },
      { id: 'e-api-ini', from: 'api', to: 'init', path: 'M 998 120.3 L 998 148.5 L 610 148.5 L 610 207.4' },
      { id: 'e-est-m', from: 'estate', to: 'mongo', path: 'M 239.1 284.2 L 239.1 366.1 L 341.6 366.1 L 341.6 399.4' },
      { id: 'e-ini-m', from: 'init', to: 'mongo', path: 'M 610 284.2 L 610 366.1 L 439.2 366.1 L 439.2 399.4' },
      { id: 'e-m-ev', from: 'mongo', to: 'eval', style: 'dashed', label: 'linked records', path: 'M 561.2 422.4 L 819.8 256', labelPos: [689.3, 320] },
      { id: 'e-ev-ver', from: 'eval', to: 'verdict', label: 'verdict + reasons', path: 'M 980.9 284.2 L 980.9 366.1 L 829.6 366.1 L 829.6 399.4', labelPos: [912.6, 358.4] }
    ]
  },

  storysprout: {
    slug: 'storysprout',
    title: 'Six-Agent Storytelling Pipeline & Parallel Enrichment',
    pattern: 'Safety-Gated Pipeline · Fact-Check Loop · 3-Worker Fan-Out',
    summary:
      'A root orchestrator screens prompts, drafts age-aware stories with IBM Granite (watsonx), runs domain fact-checking and safety audits, then fans out Pedagogy, Quiz, and Visual agents in parallel before persisting to MongoDB Atlas.',
    repoStatus: 'public-verified',
    viewBox: [1220, 588.8],
    layers: [
      { id: 'l-app', label: 'CLIENT & FASTAPI GATEWAY', x: 22, y: 23, w: 1176.1, h: 110.1 },
      { id: 'l-core', label: 'SEQUENTIAL SAFETY & NARRATIVE ORCHESTRATION (IBM WATSONX)', x: 22, y: 156.2, w: 1176.1, h: 176.6 },
      { id: 'l-par', label: 'PARALLEL ENRICHMENT FAN-OUT & STORAGE', x: 22, y: 355.8, w: 1176.1, h: 207.4 }
    ],
    nodes: [
      { id: 'ui', label: 'Next.js Reader UI', sublabel: 'Google OAuth · book · quiz', kind: 'ui', x: 85.4, y: 53.8, w: 280.6, h: 61.4, detail: 'Collects hero/age/language/theme preferences and renders the illustrated story, vocabulary cards, and quiz.', tech: 'Next.js / next-auth', source: 'frontend/' },
      { id: 'api', label: 'FastAPI Backend', sublabel: '/generate-story · /api/stories', kind: 'api', x: 469.7, y: 53.8, w: 280.6, h: 61.4, detail: 'Validates story requests, triggers the root orchestrator, and serves saved story records and images.', tech: 'FastAPI / Python', source: 'backend/main.py' },
      { id: 'orch', label: 'Root Orchestrator', sublabel: 'orchestrator.py', kind: 'logic', x: 854, y: 53.8, w: 280.6, h: 61.4, detail: 'Coordinates all six agents sequentially for safety/narrative and in parallel for educational enrichment.', tech: 'Python / ThreadPool', source: 'backend/agents/orchestrator.py' },

      { id: 'safety-in', label: 'SafetyAgent (Input)', sublabel: '01 · sanitize & gate', kind: 'gate', x: 63.4, y: 204.8, w: 239.1, h: 74.2, detail: 'Sanitizes the request and blocks unsafe prompts before narrative generation begins.', tech: 'Python / Safety check', source: 'backend/agents/safety_agent.py' },
      { id: 'narr', label: 'NarrativeAgent', sublabel: '02 · IBM Granite 4', kind: 'agent', x: 358.7, y: 204.8, w: 239.1, h: 74.2, detail: 'Generates title and age-calibrated pages in the child’s target language via IBM watsonx.', tech: 'ibm-watsonx-ai', source: 'backend/agents/narrative_agent.py' },
      { id: 'fact', label: 'FactCheckAgent', sublabel: '03 · domain: stories only', kind: 'agent', x: 653.9, y: 204.8, w: 239.1, h: 74.2, detail: 'Audits cultural/historical domain stories and triggers regeneration with corrections when inaccuracies are found.', tech: 'ibm-watsonx-ai', source: 'backend/agents/fact_check_agent.py' },
      { id: 'safety-out', label: 'SafetyAgent (Output)', sublabel: '04 · page audit', kind: 'gate', x: 949.2, y: 204.8, w: 214.7, h: 74.2, detail: 'Audits generated pages; retries strictly once if flagged before enrichment runs.', tech: 'Python / Safety check', source: 'backend/agents/safety_agent.py' },

      { id: 'ped', label: 'PedagogyAgent', sublabel: 'Vocabulary extraction', kind: 'agent', x: 63.4, y: 389.1, w: 234.2, h: 66.6, detail: 'Extracts age-appropriate vocabulary entries directly from the accepted pages.', tech: 'Parallel Worker', source: 'backend/agents/pedagogy_agent.py' },
      { id: 'quiz', label: 'QuizAgent', sublabel: 'Comprehension Qs', kind: 'agent', x: 63.4, y: 471, w: 234.2, h: 66.6, detail: 'Generates comprehension questions tied to the accepted narrative.', tech: 'Parallel Worker', source: 'backend/agents/quiz_agent.py' },
      { id: 'vis', label: 'VisualAgent', sublabel: 'Scene art prompts', kind: 'agent', x: 383.1, y: 430.1, w: 234.2, h: 66.6, detail: 'Writes scene prompts consumed by the illustration generation service.', tech: 'Parallel Worker', source: 'backend/agents/visual_agent.py' },
      { id: 'imggen', label: 'Image Generator', sublabel: 'image_gen.py', kind: 'model', x: 678.3, y: 430.1, w: 214.7, h: 66.6, detail: 'Produces cover and page illustrations from VisualAgent scene prompts.', tech: 'Image service', source: 'backend/services/image_gen.py' },
      { id: 'mongo', label: 'MongoDB Atlas', sublabel: 'Story repository', kind: 'store', x: 944.3, y: 430.1, w: 219.6, h: 66.6, detail: 'Stores structured stories, vocabulary, quizzes, and image references per user.', tech: 'pymongo[srv]', source: 'backend/services/story_repository.py' }
    ],
    edges: [
      { id: 'e-ui-api', from: 'ui', to: 'api', path: 'M 366 84.5 L 469.7 84.5' },
      { id: 'e-api-or', from: 'api', to: 'orch', path: 'M 750.3 84.5 L 854 84.5' },
      { id: 'e-or-si', from: 'orch', to: 'safety-in', path: 'M 994.3 115.2 L 994.3 143.4 L 183 143.4 L 183 204.8' },
      { id: 'e-si-nr', from: 'safety-in', to: 'narr', path: 'M 302.6 241.9 L 358.7 241.9' },
      { id: 'e-nr-fc', from: 'narr', to: 'fact', label: 'domain:', path: 'M 597.8 241.9 L 653.9 241.9', labelPos: [625.9, 227.8] },
      { id: 'e-fc-nr', from: 'fact', to: 'narr', label: 'corrections', style: 'loop', path: 'M 773.5 279 C 773.5 317.4, 478.2 317.4, 478.2 279', labelPos: [625.9, 312.3] },
      { id: 'e-fc-so', from: 'fact', to: 'safety-out', path: 'M 893 241.9 L 949.2 241.9' },
      { id: 'e-so-ped', from: 'safety-out', to: 'ped', path: 'M 1056.5 279 L 1056.5 340.5 L 180.6 340.5 L 180.6 389.1' },
      { id: 'e-so-quiz', from: 'safety-out', to: 'quiz', path: 'M 1056.5 279 L 1056.5 340.5 L 339.2 340.5 L 339.2 504.3 L 297.7 504.3' },
      { id: 'e-so-vis', from: 'safety-out', to: 'vis', path: 'M 1056.5 279 L 1056.5 340.5 L 500.2 340.5 L 500.2 430.1' },
      { id: 'e-vis-img', from: 'vis', to: 'imggen', path: 'M 617.3 463.4 L 678.3 463.4' },
      { id: 'e-img-db', from: 'imggen', to: 'mongo', path: 'M 893 463.4 L 944.3 463.4' }
    ]
  },

  'whatsapp-notification-router': {
    slug: 'whatsapp-notification-router',
    title: 'Hybrid Rule + LLM Notification Routing Pipeline',
    pattern: 'Multimodal Perception · TF-IDF Retrieval · Rule-First Fusion',
    summary:
      'A sequential Python batch orchestrator extracts text from images and voice notes, builds user/sender/risk features, retrieves related history via TF-IDF, applies deterministic rules first, and defers ambiguous messages to Gemini 2.5 Flash.',
    repoStatus: 'public-verified',
    viewBox: [1220, 563.2],
    layers: [
      { id: 'l-perc', label: 'INGESTION, PERCEPTION & CONTEXT', x: 22, y: 23, w: 1176.1, h: 217.6 },
      { id: 'l-dec', label: 'HYBRID DECISION ENGINE & VALIDATED EXPORT', x: 22, y: 268.8, w: 1176.1, h: 268.8 }
    ],
    nodes: [
      { id: 'csv', label: 'Messages & Users CSV', sublabel: 'loader.py', kind: 'input', x: 56.1, y: 94.7, w: 226.9, h: 74.2, detail: 'Loads incoming messages, sender metadata, attachment pointers, and user context in batch.', tech: 'Pandas / Pydantic', source: 'code/dataset/loader.py' },
      { id: 'ocr', label: 'PaddleOCR', sublabel: 'Image text extraction', kind: 'model', x: 339.2, y: 53.8, w: 239.1, h: 66.6, detail: 'Extracts text content from image attachments inside the media processing pipeline.', tech: 'PaddleOCR / PaddlePaddle', source: 'code/media_processing/ocr.py' },
      { id: 'whisp', label: 'Faster-Whisper', sublabel: 'Voice transcription', kind: 'model', x: 339.2, y: 143.4, w: 239.1, h: 66.6, detail: 'Transcribes voice notes into text so downstream rules and retrieval see spoken content.', tech: 'faster-whisper', source: 'code/media_processing/whisper.py' },
      { id: 'feat', label: 'Feature Engine', sublabel: 'Fatigue · trust · risk', kind: 'logic', x: 634.4, y: 94.7, w: 239.1, h: 74.2, detail: 'Computes user fatigue, sender trust, business verification, group signals, and risk indicators.', tech: 'Python', source: 'code/feature_engineering/engine.py' },
      { id: 'tfidf', label: 'TF-IDF Retriever', sublabel: 'Similarity + recency', kind: 'logic', x: 924.8, y: 94.7, w: 239.1, h: 74.2, detail: 'Ranks historical messages using TF-IDF cosine similarity, recency decay, and channel boosts.', tech: 'scikit-learn / TF-IDF', source: 'code/retrieval/tfidf_index.py' },

      { id: 'rules', label: 'Rule Engine', sublabel: 'Scam · OTP · quiet hours', kind: 'gate', x: 68.3, y: 358.4, w: 248.9, h: 81.9, detail: 'Deterministic rule precedence for spam, scam, OTP, duplicate, payment, and quiet-hours overrides.', tech: 'Python Rules', source: 'code/rules/engine.py' },
      { id: 'llm', label: 'Gemini 2.5 Flash', sublabel: 'Deferred ambiguous cases', kind: 'model', x: 383.1, y: 299.5, w: 248.9, h: 71.7, detail: 'Invoked when the rule engine returns defer_to_llm; returns structured action, type, and confidence hint.', tech: 'google-generativeai', source: 'code/llm/engine.py' },
      { id: 'fusion', label: 'Decision Fusion Engine', sublabel: 'Rule precedence + merge', kind: 'logic', x: 383.1, y: 422.4, w: 248.9, h: 71.7, detail: 'Merges rule match and LLM output, defaulting safely to digest when both are absent.', tech: 'Python / Confidence', source: 'code/decision/engine.py' },
      { id: 'val', label: 'Evidence Validator', sublabel: 'Top 2 valid msg IDs', kind: 'gate', x: 697.8, y: 358.4, w: 224.5, h: 81.9, detail: 'Checks evidence_message_ids against retrieved candidates, keeping up to 2 valid references.', tech: 'Python / Pydantic', source: 'code/decision/validator.py' },
      { id: 'out', label: 'CSV Exporter', sublabel: 'notify · digest · mute', kind: 'output', x: 973.6, y: 358.4, w: 190.3, h: 81.9, detail: 'Emits one validated row per message with action, confidence, reason, and evidence IDs.', tech: 'Python / CSV', source: 'code/pipeline/exporter.py' }
    ],
    edges: [
      { id: 'e-csv-ocr', from: 'csv', to: 'ocr', path: 'M 283 120.3 L 311.1 120.3 L 311.1 87 L 339.2 87' },
      { id: 'e-csv-wh', from: 'csv', to: 'whisp', path: 'M 283 143.4 L 311.1 143.4 L 311.1 176.6 L 339.2 176.6' },
      { id: 'e-ocr-ft', from: 'ocr', to: 'feat', path: 'M 578.3 87 L 606.3 87 L 606.3 120.3 L 634.4 120.3' },
      { id: 'e-wh-ft', from: 'whisp', to: 'feat', path: 'M 578.3 176.6 L 606.3 176.6 L 606.3 143.4 L 634.4 143.4' },
      { id: 'e-ft-tf', from: 'feat', to: 'tfidf', path: 'M 873.5 131.8 L 924.8 131.8' },
      { id: 'e-tf-ru', from: 'tfidf', to: 'rules', path: 'M 1044.3 169 L 1044.3 250.9 L 192.8 250.9 L 192.8 358.4' },
      { id: 'e-ru-llm', from: 'rules', to: 'llm', label: 'defer_to_llm', style: 'dashed', path: 'M 317.2 381.4 L 351.4 381.4 L 351.4 335.4 L 383.1 335.4', labelPos: [348.9, 322.6] },
      { id: 'e-ru-fu', from: 'rules', to: 'fusion', label: 'rule match', path: 'M 317.2 417.3 L 351.4 417.3 L 351.4 458.2 L 383.1 458.2', labelPos: [348.9, 473.6] },
      { id: 'e-llm-fu', from: 'llm', to: 'fusion', path: 'M 507.5 371.2 L 507.5 422.4' },
      { id: 'e-fu-va', from: 'fusion', to: 'val', path: 'M 632 458.2 L 664.9 458.2 L 664.9 399.4 L 697.8 399.4' },
      { id: 'e-va-out', from: 'val', to: 'out', path: 'M 922.3 399.4 L 973.6 399.4' }
    ]
  },

  'buy-or-wait': {
    slug: 'buy-or-wait',
    title: 'Multimodal Perception & Deterministic Financial Engine',
    pattern: 'Evidence Extraction · Daily Cash-Flow Simulation · Safe-Plan Ranking',
    summary:
      'Separates LLM perception from financial arithmetic: Gemini extracts structured facts from images and messages, while a deterministic Python engine reconstructs account state, simulates daily cash flow, filters unsafe plans, and ranks feasible schedules.',
    repoStatus: 'public-verified',
    viewBox: [1220, 563.2],
    layers: [
      { id: 'l-in', label: 'INGESTION & PERCEPTION', x: 22, y: 23, w: 1176.1, h: 153.6 },
      { id: 'l-eng', label: 'DETERMINISTIC FINANCIAL SIMULATION ENGINE', x: 22, y: 202.2, w: 1176.1, h: 163.8 },
      { id: 'l-out', label: 'RANKING, EXPLANATION & VALIDATION', x: 22, y: 391.7, w: 1176.1, h: 145.9 }
    ],
    nodes: [
      { id: 'csv', label: 'Challenge CSVs', sublabel: 'Profiles · events · rates', kind: 'input', x: 56.1, y: 64, w: 244, h: 71.7, detail: 'Loads requests, financial profiles, recurring events, payment options, messages, images, and FX rates.', tech: 'Python csv_loader', source: 'code/ingestion/csv_loader.py' },
      { id: 'img', label: 'Gemini Image Extractor', sublabel: 'Receipts · bills · screenshots', kind: 'model', x: 358.7, y: 64, w: 256.2, h: 71.7, detail: 'Extracts amounts, dates, and obligation facts from unstructured image attachments.', tech: 'Gemini API', source: 'code/perception/image_extractor.py' },
      { id: 'msg', label: 'Message Parser', sublabel: 'Structured facts', kind: 'logic', x: 668.6, y: 64, w: 226.9, h: 71.7, detail: 'Parses text messages for pending commitments, income updates, and constraints.', tech: 'Python / LLM', source: 'code/perception/message_parser.py' },
      { id: 'norm', label: 'Fact Normalizer + FX', sublabel: 'Currency normalization', kind: 'logic', x: 944.3, y: 64, w: 219.6, h: 71.7, detail: 'Converts currencies and normalizes extracted obligations before simulation.', tech: 'Python', source: 'code/engine/fact_normalizer.py' },

      { id: 'state', label: 'State Reconstructor', sublabel: 'Balances & recurring flows', kind: 'logic', x: 58.6, y: 248.3, w: 256.2, h: 74.2, detail: 'Rebuilds account balance and recurring cadence timeline over the forecast window.', tech: 'Python Engine', source: 'code/engine/state_reconstructor.py' },
      { id: 'sim', label: 'Daily Simulator', sublabel: 'Min-balance safety check', kind: 'logic', x: 366, y: 248.3, w: 244, h: 74.2, detail: 'Simulates daily balances for each candidate schedule while protecting essential expenses and minimum balance.', tech: 'Python Engine', source: 'code/engine/simulator.py' },
      { id: 'solve', label: 'Spending Change Solver', sublabel: 'Flexible budget adjust', kind: 'logic', x: 661.2, y: 248.3, w: 246.4, h: 74.2, detail: 'Determines minimal discretionary adjustments when a purchase otherwise fails safety checks.', tech: 'Python Engine', source: 'code/engine/spending_change_solver.py' },
      { id: 'eval', label: 'Option Evaluator', sublabel: 'CandidatePlan list', kind: 'logic', x: 956.5, y: 248.3, w: 207.4, h: 74.2, detail: 'Computes safe-to-pay amounts and marks every candidate payment option is_safe true/false.', tech: 'Python Engine', source: 'code/engine/option_evaluator.py' },

      { id: 'rank', label: 'Plan Ranker', sublabel: 'Safe filter + lexicographic', kind: 'gate', x: 78.1, y: 430.1, w: 302.6, h: 71.7, detail: 'Removes unsafe candidates, then sorts by deadline completion, spending changes, total cost, start date, and payment count.', tech: 'Python', source: 'code/engine/plan_ranker.py' },
      { id: 'exp', label: 'Explanation Generator', sublabel: 'Schedule + rationale', kind: 'logic', x: 456.3, y: 430.1, w: 302.6, h: 71.7, detail: 'Formats human-readable affordability verdict, payment schedule, and key trade-offs.', tech: 'Python', source: 'code/formatting/explanation_generator.py' },
      { id: 'val', label: 'Output Validator → CSV', sublabel: 'output.csv', kind: 'output', x: 834.5, y: 430.1, w: 307.4, h: 71.7, detail: 'Validates schema, enum values, and row coverage before writing root output.csv.', tech: 'Python / CSV', source: 'code/validation/output_validator.py' }
    ],
    edges: [
      { id: 'e-csv-img', from: 'csv', to: 'img', path: 'M 300.1 99.8 L 358.7 99.8' },
      { id: 'e-img-msg', from: 'img', to: 'msg', path: 'M 614.9 99.8 L 668.6 99.8' },
      { id: 'e-msg-nm', from: 'msg', to: 'norm', path: 'M 895.5 99.8 L 944.3 99.8' },
      { id: 'e-nm-st', from: 'norm', to: 'state', path: 'M 1054.1 135.7 L 1054.1 181.8 L 186.7 181.8 L 186.7 248.3' },
      { id: 'e-st-sim', from: 'state', to: 'sim', path: 'M 314.8 285.4 L 366 285.4' },
      { id: 'e-sim-slv', from: 'sim', to: 'solve', path: 'M 610 285.4 L 661.2 285.4' },
      { id: 'e-slv-ev', from: 'solve', to: 'eval', path: 'M 907.7 285.4 L 956.5 285.4' },
      { id: 'e-ev-rk', from: 'eval', to: 'rank', path: 'M 1060.2 322.6 L 1060.2 376.3 L 229.4 376.3 L 229.4 430.1' },
      { id: 'e-rk-ex', from: 'rank', to: 'exp', path: 'M 380.6 465.9 L 456.3 465.9' },
      { id: 'e-ex-va', from: 'exp', to: 'val', path: 'M 758.8 465.9 L 834.5 465.9' }
    ]
  },

  'are-the-campaigns-working': {
    slug: 'are-the-campaigns-working',
    title: 'Evidence-Grounded Campaign Budget & VLM Decision Pipeline',
    pattern: 'Temporal SQLite Prefetch · Exact Fraction Solver · 6-Round Tool Loop & Quality Gate',
    summary:
      'Decouples exact Decimal/Fraction budget optimization from Gemini 3.1 Flash Lite reasoning: FactRegistry locks as_of SQLite evidence, a bounded tool loop runs OpenCV/VLM inspection via sha256 cache, and typed claim checks precede IndependentRawEvaluator verification.',
    repoStatus: 'public-verified',
    viewBox: [1220, 614.4],
    layers: [
      { id: 'l-ev', label: 'DETERMINISTIC PREFETCH, COMMERCIAL TERMS & ALLOCATION SOLVER', x: 22, y: 23, w: 1176.1, h: 158.7 },
      { id: 'l-agent', label: 'GEMINI 3.1 FLASH LITE TOOL LOOP & MULTIMODAL VLM INSPECTION', x: 22, y: 204.8, w: 1176.1, h: 174.1 },
      { id: 'l-val', label: 'STRUCTURED CLAIM GATE, INDEPENDENT EVALUATION & OUTPUT', x: 22, y: 401.9, w: 1176.1, h: 184.3 }
    ],
    nodes: [
      { id: 'db', label: 'SQLite & Briefs', sublabel: '8 RO DBs · 30 briefs · 88 media', kind: 'input', x: 56, y: 69, w: 235, h: 74, detail: 'Opens 8 challenge SQLite databases in read-only URI mode alongside campaign briefs and image/video creative assets.', tech: 'SQLite (?mode=ro)', source: 'code/src/core.py' },
      { id: 'facts', label: 'FactRegistry Prefetch', sublabel: 'reported_on <= as_of · F_* IDs', kind: 'store', x: 339, y: 69, w: 245, h: 74, detail: 'Freezes LockedRequest fields, deduplicates temporal snapshots, and binds immutable F_* fact IDs with source provenance.', tech: 'Immutable FactRegistry', source: 'code/src/facts.py' },
      { id: 'terms', label: 'Commercial & OCR Gate', sublabel: 'Signed terms · RapidOCR · caps', kind: 'gate', x: 632, y: 69, w: 255, h: 74, detail: 'Validates single-image rules, runs local RapidOCR artwork checks, and parses signed contribution & reservation clauses.', tech: 'Decimal / RapidOCR', source: 'code/src/commercial_terms.py' },
      { id: 'solver', label: 'Allocation Solver', sublabel: 'Greedy spillover / DFS / resv', kind: 'logic', x: 935, y: 69, w: 230, h: 74, detail: 'Computes exact Fraction allocations via global greedy fill-to-cap, indivisible DFS search, or reservation evaluation.', tech: 'Exact Fraction Solver', source: 'code/src/core.py' },

      { id: 'req', label: 'Tool-Loop Gate', sublabel: 'should_run_tool_loop()', kind: 'logic', x: 56, y: 258, w: 235, h: 76, detail: 'Analyzes request deliverables (creative, video, A/B, peer benchmarks) and skips unnecessary tool rounds when purely numerical.', tech: 'Python Classifier', source: 'code/src/intelligence.py' },
      { id: 'loop', label: '6-Round Tool Loop', sublabel: 'Gemini 3.1 Flash Lite · SDK', kind: 'agent', x: 339, y: 258, w: 250, h: 76, detail: 'SharedLLMClient dispatches up to 6 bounded rounds over copy, A/B pooling, peer benchmarks, and video segment tools.', tech: 'Google GenAI SDK', source: 'code/main.py' },
      { id: 'vlm', label: 'OpenCV + VLM Cache', sublabel: 'ms frames · sha256 MediaCache', kind: 'model', x: 637, y: 258, w: 250, h: 76, detail: 'Extracts timestamp-aligned video frames via OpenCV and caches visual observations by content hash and window range.', tech: 'OpenCV 5.1 / Gemini VLM', source: 'code/src/media.py' },
      { id: 'comp', label: 'Decision Composer', sublabel: 'ProductionDecisionSchema', kind: 'agent', x: 935, y: 258, w: 230, h: 76, detail: 'Emits typed creative actions, test plans, and StructuredClaimBundle bound to FactRegistry IDs without overriding math.', tech: 'Pydantic v2 Schema', source: 'code/src/hardened_agent.py' },

      { id: 'gate', label: 'Quality & Claim Gate', sublabel: 'Claims · formulas · 1 retry', kind: 'gate', x: 72, y: 454, w: 270, h: 78, detail: 'Runs render_verified_rationale, validate_hardened_output, and percentages_match claim resolution with 1 bounded repair.', tech: 'Claims / Consistency', source: 'code/src/claims.py' },
      { id: 'eval', label: 'IndependentRawEvaluator', sublabel: 'Zero core imports · SQLite', kind: 'gate', x: 410, y: 454, w: 270, h: 78, detail: 'Re-reads raw SQLite independently to verify cutoff metrics, budget reconciliation, and optimality without shared bugs.', tech: 'Standalone Verifier', source: 'code/src/evaluator.py' },
      { id: 'judge', label: 'FROZEN_RUBRIC Judge', sublabel: 'Optional semantic audit', kind: 'model', x: 748, y: 454, w: 205, h: 78, detail: 'Evaluates rationale grounding against raw judge evidence packets; omits live key cleanly as INCOMPLETE.', tech: 'Gemini 3.1 Flash Lite', source: 'code/main.py' },
      { id: 'out', label: 'Validated Plan Export', sublabel: 'output.csv · eval reports', kind: 'output', x: 990, y: 454, w: 180, h: 78, detail: 'Atomically writes validated OutputRow records alongside evaluation.md and usage_report.md telemetry.', tech: 'Atomic CSV / JSONL', source: 'code/src/runtime.py' }
    ],
    edges: [
      { id: 'e-db-ft', from: 'db', to: 'facts', path: 'M 291 106 L 339 106' },
      { id: 'e-ft-tm', from: 'facts', to: 'terms', path: 'M 584 106 L 632 106' },
      { id: 'e-tm-sv', from: 'terms', to: 'solver', path: 'M 887 106 L 935 106' },
      { id: 'e-sv-rq', from: 'solver', to: 'req', label: 'F_ALLOC + locked facts', path: 'M 1050 143 L 1050 192 L 173.5 192 L 173.5 258', labelPos: [612, 184] },
      { id: 'e-rq-lp', from: 'req', to: 'loop', path: 'M 291 296 L 339 296' },
      { id: 'e-lp-vl', from: 'loop', to: 'vlm', style: 'dashed', label: 'media', path: 'M 589 296 L 637 296', labelPos: [613, 282] },
      { id: 'e-vl-cp', from: 'vlm', to: 'comp', path: 'M 887 296 L 935 296' },
      { id: 'e-cp-gt', from: 'comp', to: 'gate', label: 'rationale + claims', path: 'M 1050 334 L 1050 390 L 207 390 L 207 454', labelPos: [628, 382] },
      { id: 'e-gt-cp', from: 'gate', to: 'comp', style: 'loop', label: 'fail (1 repair retry)', path: 'M 207 532 L 207 564 L 1186 564 L 1186 296 L 1165 296', labelPos: [610, 556] },
      { id: 'e-gt-ev', from: 'gate', to: 'eval', label: 'pass', path: 'M 342 493 L 410 493', labelPos: [376, 480] },
      { id: 'e-ev-jd', from: 'eval', to: 'judge', style: 'dashed', path: 'M 680 493 L 748 493' },
      { id: 'e-jd-ot', from: 'judge', to: 'out', path: 'M 953 493 L 990 493' }
    ]
  }
};
