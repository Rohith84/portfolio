export type ProjectCategory =
  | 'Agentic AI'
  | 'Machine Learning'
  | 'Generative AI'
  | 'Software Engineering'
  | 'Hackathon Projects';

export type ProjectAsset = {
  label: string;
  url: string;
  kind: 'repository-image' | 'architecture';
};

export type Project = {
  id: string;
  slug: string;
  /** Existing homepage title; featured titles remain unchanged. */
  title: string;
  /** Product/repository name as documented by the project. */
  officialTitle: string;
  description: string;
  problemStatement: string;
  overview: string;
  categories: ProjectCategory[];
  coreFunctionality: string[];
  architecture: string[];
  technologies: string[];
  modelsAndFrameworks: string[];
  implementationChallenges: string[];
  hackathonParticipation: { event: string; evidence: string } | null;
  verifiedResults: string[];
  featuredOrder: number | null;
  cardLabel: string;
  cardEvent?: string | null;
  cardSummary: string;
  cardStack: string[];
  previewArtwork: string;
  backArtwork: string;
  screenshotAssets: ProjectAsset[];
  repositoryUrl: string | null;
  repositoryAccess: 'public' | 'private';
  liveDemoUrl: string | null;
  sourceUrl: string | null;
};

const patternedCardBack = '/projects/card-back-v2.svg';

export const projects: Project[] = [
  {
    id: 'enterprise-multi-agent-orchestration-system',
    slug: 'multi-agent-orchestration',
    title: 'Enterprise Multi-Agent Orchestration System',
    officialTitle: 'MultiAgent OS — AI Orchestration System',
    description: 'A local AI platform coordinating five agents to plan, research, write, test and review code.',
    problemStatement: 'Complex software tasks span planning, research, implementation, testing, and review.',
    overview: 'A local-first full-stack system that coordinates five specialized agents through a LangGraph supervisor and streams workflow updates through a web interface.',
    categories: ['Agentic AI', 'Generative AI', 'Software Engineering'],
    coreFunctionality: [
      'Five-agent plan, research, code, test, and review workflow',
      'Ask and build modes with streamed workflow events',
      'Optional human approval gates and resumable sessions',
      'Local model runtime through Ollama',
    ],
    architecture: [
      'Next.js interface and FastAPI service',
      'LangGraph supervisor state machine routes five agents',
      'ChromaDB vector retrieval with a configurable embedding provider',
      'PostgreSQL session/workspace persistence and MCP tool integrations',
    ],
    technologies: ['Python 3.13', 'FastAPI', 'Next.js', 'LangGraph', 'PostgreSQL', 'ChromaDB', 'Ollama', 'Groq', 'MCP'],
    modelsAndFrameworks: ['LangGraph', 'Ollama local LLM runtime', 'Groq chat integration'],
    implementationChallenges: [],
    hackathonParticipation: null,
    verifiedResults: [],
    featuredOrder: 1,
    cardLabel: 'MULTI-AGENT SYSTEM',
    cardSummary: 'Orchestrates five specialized AI agents across the software development lifecycle, transforming requirements into tested and reviewed implementations through stateful coordination and deterministic quality validation.',
    cardStack: ['LangGraph', 'FastAPI', 'Next.js', 'ChromaDB', 'PostgreSQL'],
    previewArtwork: '/projects/01-multi-agent-orchestration.webp',
    backArtwork: patternedCardBack,
    screenshotAssets: [1, 2, 3].map(number => ({
      label: `Project overview image ${number}`,
      url: `https://github.com/Rohith84/Multi-Agent-Orchestration-System/blob/main/tmp/pdfs/project_overview-${number}.png`,
      kind: 'repository-image' as const,
    })),
    repositoryUrl: 'https://github.com/Rohith84/Multi-Agent-Orchestration-System',
    repositoryAccess: 'public',
    liveDemoUrl: null,
    sourceUrl: 'https://github.com/Rohith84/Multi-Agent-Orchestration-System/blob/main/README.md',
  },
  {
    id: 'ai-disease-recognition-system',
    slug: 'ai-disease-recognition',
    title: 'AI Disease Recognition System',
    officialTitle: 'AIDoc - AI Disease Recognition System',
    description: 'Analyzes symptoms with Random Forest and classifies chest X-rays, brain MRIs, and bone X-rays with modality-specific CNNs.',
    problemStatement: 'Provide an educational and research interface for symptom-based and medical-image classification.',
    overview: 'AIDoc presents separate symptom prediction and image classification flows. The symptom checker ranks conditions from a feature vector, while the image workflow returns a modality-specific classification for research and demonstration.',
    categories: ['Machine Learning'],
    coreFunctionality: [
      'Symptom prediction using a Random Forest model',
      'Image classification for chest X-rays, brain MRIs, and bone X-rays',
      'RGB image preprocessing and modality-specific CNNs',
    ],
    architecture: ['HTML/CSS/JavaScript frontend', 'Python and Flask backend', 'Separate symptom and image-classification inference flows'],
    technologies: ['Python', 'Flask', 'scikit-learn', 'TensorFlow', 'Keras', 'NumPy', 'Pandas', 'Pillow', 'OpenCV'],
    modelsAndFrameworks: ['Random Forest', 'Convolutional Neural Networks'],
    implementationChallenges: [],
    hackathonParticipation: null,
    verifiedResults: [],
    featuredOrder: 2,
    cardLabel: 'DISEASE RECOGNITION',
    cardSummary: 'An AI research and educational prototype combining Random Forest symptom prediction with TensorFlow CNN classification and a MobileNetV2 router across chest X-ray, brain MRI, and bone X-ray images.',
    cardStack: ['TensorFlow', 'scikit-learn', 'Flask', 'Pillow', 'Computer Vision'],
    previewArtwork: '/projects/02-ai-disease-recognition.webp',
    backArtwork: patternedCardBack,
    screenshotAssets: [],
    repositoryUrl: 'https://github.com/Rohith84/AIDoc-AI-Disease-Recognition-System',
    repositoryAccess: 'public',
    liveDemoUrl: null,
    sourceUrl: 'https://github.com/Rohith84/AIDoc-AI-Disease-Recognition-System/blob/main/README.md',
  },
  {
    id: 'ai-web-performance-code-quality-analyzer',
    slug: 'web-performance-analyzer',
    title: 'AI Web Performance & Code Quality Analyzer',
    officialTitle: 'PerfLens',
    description: 'Web performance audits, static code analysis and AI-assisted diagnostic guidance.',
    problemStatement: 'Bring web performance, SEO, accessibility, best-practice, and code-quality findings into one analysis workflow.',
    overview: 'PerfLens runs Google PageSpeed Insights audits for mobile or desktop URLs, stores Lighthouse scores and metrics, and turns failing audits into issues and recommendations. The repository also contains static JavaScript/TypeScript and GitHub analysis flows.',
    categories: ['Software Engineering'],
    coreFunctionality: [
      'Google PageSpeed Insights and Lighthouse URL analysis',
      'Performance, SEO, accessibility, and best-practice results',
      'Issue and recommendation generation from audit findings',
      'Static code and GitHub analysis workflows',
    ],
    architecture: ['React and TanStack Start/Router application', 'Server functions with Zod input validation', 'Supabase authentication and persistence', 'PageSpeed Insights API integration'],
    technologies: ['TypeScript', 'React', 'TanStack Start', 'TanStack Router', 'Vite', 'Supabase', 'Zod', 'Google PageSpeed Insights'],
    modelsAndFrameworks: ['Lighthouse audits'],
    implementationChallenges: [],
    hackathonParticipation: null,
    verifiedResults: [],
    featuredOrder: 3,
    cardLabel: 'WEB ANALYSIS',
    cardSummary: 'Audits live URLs across four Lighthouse dimensions and analyzes JavaScript and TypeScript repositories for maintainability and security signals, using Gemini 2.5 Flash to summarize prioritized fixes.',
    cardStack: ['TypeScript', 'React', 'Supabase', 'PageSpeed Insights API', 'TanStack Start'],
    previewArtwork: '/projects/03-web-performance-analyzer.webp',
    backArtwork: patternedCardBack,
    screenshotAssets: [],
    repositoryUrl: 'https://github.com/Rohith84/AI-Web-Performance-and-Code-Quality-Analyzer',
    repositoryAccess: 'public',
    liveDemoUrl: null,
    sourceUrl: 'https://github.com/Rohith84/AI-Web-Performance-and-Code-Quality-Analyzer',
  },
  {
    id: 'modernizemap',
    slug: 'modernizemap',
    title: 'ModernizeMap',
    officialTitle: 'ModernizeMap',
    description: 'An enterprise modernization readiness and impact assessment platform.',
    problemStatement: 'Help teams map enterprise systems and dependencies, assess modernization readiness, and track change impact and risks.',
    overview: 'A full-stack system registry and modernization workflow covering dependencies, assessments, initiatives, readiness reviews, risks, gaps, and audit history.',
    categories: ['Software Engineering', 'Hackathon Projects'],
    coreFunctionality: [
      'Enterprise system registry and dependency mapping',
      'Modernization assessments and readiness reviews',
      'Initiatives with change-impact tracking',
      'Risk and gap management with audit history',
      'Role-based access for administrators, engineers, and reviewers',
    ],
    architecture: ['React 19 and Vite frontend', 'Java 21 and Spring Boot REST API', 'MongoDB persistence with Spring Data', 'JWT authentication and role-based authorization'],
    technologies: ['React 19', 'Vite 8', 'Java 21', 'Spring Boot 3.4', 'MongoDB', 'Spring Data MongoDB', 'JWT', 'bcrypt'],
    modelsAndFrameworks: ['Spring Boot', 'Spring Data MongoDB'],
    implementationChallenges: [],
    hackathonParticipation: {
      event: 'HackerRank project integration; event edition not identified',
      evidence: 'The repository contains HackerRank install/run configuration and setup instructions. No event placement or official outcome is documented.',
    },
    verifiedResults: [],
    featuredOrder: 4,
    cardLabel: 'MODERNIZATION PLATFORM',
    cardSummary: 'Maps enterprise systems, dependencies, risks, and validation gates into a centralized registry, computing deterministic readiness verdicts to help engineering teams govern software modernization initiatives.',
    cardStack: ['Java 21', 'Spring Boot', 'React 19', 'MongoDB', 'JWT Authentication'],
    previewArtwork: '/projects/05-modernizemap.webp',
    backArtwork: patternedCardBack,
    screenshotAssets: [],
    repositoryUrl: null,
    repositoryAccess: 'private',
    liveDemoUrl: null,
    sourceUrl: null,
  },
  {
    id: 'storysprout',
    slug: 'storysprout',
    title: 'StorySprout',
    officialTitle: 'StorySprout',
    description: 'An AI storytelling platform that turns knowledge and memories into illustrated children’s storybooks.',
    problemStatement: 'Help families and educators preserve knowledge in engaging, age-aware stories for children.',
    overview: 'A storytelling platform with a six-agent pipeline for safety, narrative, fact checking, pedagogy, quizzes, and visual generation.',
    categories: ['Agentic AI', 'Generative AI'],
    coreFunctionality: [
      'Turns family memories, cultural knowledge, and lessons into stories',
      'Generates illustrations, vocabulary support, and comprehension quizzes',
      'Personalizes language and reading level',
      'Uses Google OAuth for identity and story ownership',
    ],
    architecture: ['Next.js frontend', 'FastAPI backend', 'Six-agent story pipeline', 'IBM watsonx generation services', 'MongoDB Atlas persistence'],
    technologies: ['Next.js', 'React', 'FastAPI', 'IBM watsonx', 'MongoDB Atlas', 'Google OAuth'],
    modelsAndFrameworks: ['IBM Granite 4', 'Multi-agent pipeline'],
    implementationChallenges: [],
    hackathonParticipation: null,
    verifiedResults: [],
    featuredOrder: null,
    cardLabel: 'STORYSPROUT',
    cardSummary: 'Transforms family memories and cultural knowledge into age-aware illustrated children’s storybooks using a six-agent IBM watsonx pipeline with safety checks, vocabulary lessons, and comprehension quizzes.',
    cardStack: ['Next.js', 'FastAPI', 'IBM watsonx', 'MongoDB Atlas', 'Multi-Agent AI'],
    previewArtwork: '/projects/04-storysprout.webp',
    backArtwork: patternedCardBack,
    screenshotAssets: [{
      label: 'StorySprout architecture diagram',
      url: 'https://github.com/Rohith84/StorySprout/blob/master/storysprout_architecture_diagram.png',
      kind: 'architecture',
    }],
    repositoryUrl: 'https://github.com/Rohith84/StorySprout',
    repositoryAccess: 'public',
    liveDemoUrl: null,
    sourceUrl: 'https://github.com/Rohith84/StorySprout/blob/master/README.md',
  },
  {
    id: 'ai-powered-whatsapp-notification-router',
    slug: 'whatsapp-notification-router',
    title: 'AI-Powered WhatsApp Notification Router',
    officialTitle: 'AI-Powered WhatsApp Notification Router',
    description: 'Routes WhatsApp messages to notify, digest, or mute using message content, media, user context, and risk signals.',
    problemStatement: 'Prioritize incoming messages using their content and context, including image and voice signals.',
    overview: 'A hybrid notification-routing system built for HackerRank AI Orchestrate 2026 that combines deterministic risk rules, retrieval, multimodal processing, and Gemini reasoning.',
    categories: ['Agentic AI', 'Machine Learning', 'Generative AI', 'Hackathon Projects'],
    coreFunctionality: [
      'Chooses notify, digest, or mute actions',
      'Processes image text and voice transcriptions',
      'Uses TF-IDF retrieval and context features',
      'Applies deterministic risk rules before LLM reasoning',
      'Validates structured decisions and supporting evidence',
    ],
    architecture: ['Python batch pipeline', 'PaddleOCR image processing and Faster-Whisper transcription', 'Feature engineering and TF-IDF retrieval', 'Rule/risk engine with Gemini decision fallback', 'Decision fusion and CSV validation'],
    technologies: ['Python', 'Pandas', 'scikit-learn', 'PaddleOCR', 'PaddlePaddle', 'Faster-Whisper', 'Pydantic', 'Google GenAI SDK'],
    modelsAndFrameworks: ['Gemini 2.5 Flash', 'Faster-Whisper', 'TF-IDF retrieval'],
    implementationChallenges: [],
    hackathonParticipation: {
      event: 'HackerRank AI Orchestrate 2026',
      evidence: 'The public repository README identifies the project as built for the 2026 challenge. No official ranking or award was verified.',
    },
    verifiedResults: [],
    featuredOrder: null,
    cardLabel: 'MESSAGE ROUTER',
    cardSummary: 'Routes incoming WhatsApp messages across text, images, and voice notes by combining PaddleOCR, Faster-Whisper, TF-IDF history retrieval, deterministic risk rules, and Gemini 2.5 reasoning.',
    cardStack: ['Python', 'Pydantic', 'PaddleOCR', 'Faster-Whisper', 'TF-IDF Retrieval'],
    previewArtwork: '/projects/06-whatsapp-notification-router.webp',
    backArtwork: patternedCardBack,
    screenshotAssets: [],
    repositoryUrl: 'https://github.com/Rohith84/Whatsapp-Notification-Router-hackerrank-orchestrate-2026-',
    repositoryAccess: 'public',
    liveDemoUrl: null,
    sourceUrl: 'https://github.com/Rohith84/Whatsapp-Notification-Router-hackerrank-orchestrate-2026-/blob/main/README.md',
  },
  {
    id: 'buy-or-wait-financial-decision-agent',
    slug: 'buy-or-wait',
    title: 'Buy or Wait?',
    officialTitle: 'Buy or Wait?',
    description: 'A financial decision system that evaluates whether a requested purchase can be made safely and compares payment plans.',
    problemStatement: 'Assess a purchase decision using a reconstructed financial picture and evidence from messages and images.',
    overview: 'A HackerRank Orchestrate September 2026 project with a Python decision pipeline for image/message perception, financial-state reconstruction, cash-flow simulation, plan ranking, and output validation.',
    categories: ['Generative AI', 'Hackathon Projects'],
    coreFunctionality: [
      'Extracts relevant facts from messages and images',
      'Reconstructs account state and normalizes financial facts',
      'Simulates cash flow and calculates safe payment options',
      'Ranks plans and validates structured decisions',
    ],
    architecture: ['Python ingestion and perception pipeline', 'Gemini multimodal extraction', 'Financial state reconstruction and daily simulator', 'Payment-plan ranking, explanation generation, and output validation'],
    technologies: ['Python', 'Google GenAI SDK', 'Gemini API', 'CSV processing'],
    modelsAndFrameworks: ['Gemini 3.6 Flash (model name in repository configuration)'],
    implementationChallenges: [],
    hackathonParticipation: {
      event: 'HackerRank Orchestrate — September 2026',
      evidence: 'The public repository README identifies the September 2026 challenge; code modules implement the decision pipeline. No official ranking or award was verified.',
    },
    verifiedResults: [],
    featuredOrder: null,
    cardLabel: 'FINANCIAL DECISION AGENT',
    cardEvent: 'HackerRank Orchestrate · September 2026',
    cardSummary: 'Evaluates purchase affordability by extracting financial evidence from messages and images, simulating daily cash flow, protecting essential obligations, and ranking validated payment plans.',
    cardStack: ['Python', 'Gemini API', 'Multimodal AI', 'Cash Flow Modeling', 'LLM Output Validation'],
    previewArtwork: '/projects/07-buy-or-wait.webp',
    backArtwork: patternedCardBack,
    screenshotAssets: [],
    repositoryUrl: 'https://github.com/Rohith84/buy-or-wait-agent-hackerrank-orchestrate-sep26',
    repositoryAccess: 'public',
    liveDemoUrl: null,
    sourceUrl: 'https://github.com/Rohith84/buy-or-wait-agent-hackerrank-orchestrate-sep26/blob/main/README.md',
  },
  {
    id: 'are-the-campaigns-working',
    slug: 'are-the-campaigns-working',
    title: 'Are the Campaigns Working?',
    officialTitle: 'Are the Campaigns Working? — Campaign Budget & Creative Decision Agent',
    description: 'An evidence-grounded marketing decision agent that allocates remaining campaign budgets across ads and markets using temporal SQLite evidence, OpenCV/VLM media inspection, and exact optimization.',
    problemStatement: 'Marketing teams must decide how to allocate limited remaining budgets across ads and placements using incomplete temporal snapshots, A/B tests, creative restrictions, and video engagement signals.',
    overview: 'Built for the December 2026 HackerRank Orchestrate challenge, this system separates deterministic SQLite reconstruction and exact Fraction optimization from Gemini 3.1 Flash Lite reasoning, bounded 6-round multimodal inspection, and claim-level validation.',
    categories: ['Agentic AI', 'Generative AI', 'Hackathon Projects'],
    coreFunctionality: [
      'Deterministic temporal prefetch across 8 read-only SQLite databases and 30 campaign briefs at as_of',
      'Exact Decimal and Fraction budget allocation with spillover, indivisible DFS, and reservation modes',
      'OpenCV millisecond video-frame extraction and Gemini VLM inspection backed by a sha256 MediaCache',
      'Pooled two-arm A/B evaluation distinguishing single-element causal evidence from confounded tests',
      'Typed StructuredClaimBundle validation, consistency checks, and independent raw-SQLite evaluation',
    ],
    architecture: [
      'Read-only SQLite FactRegistry prefetch & cutoff deduplication',
      'Commercial-term extractor & exact Decimal/Fraction allocation solver',
      'Bounded 6-round Gemini 3.1 Flash Lite tool loop with OpenCV/VLM cache',
      'Typed ProductionDecisionSchema, deterministic renderer & 1-retry quality gate',
      'Zero-shared-code IndependentRawEvaluator & FROZEN_RUBRIC v2 semantic judge',
    ],
    technologies: ['Python', 'Pydantic v2', 'Gemini 3.1 Flash Lite', 'Google GenAI SDK', 'OpenCV', 'SQLite', 'Pillow', 'RapidOCR'],
    modelsAndFrameworks: ['Gemini 3.1 Flash Lite', 'Google GenAI SDK', 'OpenCV 5.1', 'RapidOCR ONNX'],
    implementationChallenges: [
      'Enforcing strict as_of temporal cutoffs so pending or unsettled metrics stay null rather than failing as zero.',
      'Preventing LLM arithmetic drift by decoupling reasoning and copy inspection from Decimal/Fraction optimization.',
      'Ensuring shorthand ad IDs resolve consistently between the main agent pipeline and the independent evaluator.',
    ],
    hackathonParticipation: {
      event: 'HackerRank Orchestrate — December 2026',
      evidence: 'Public challenge repository implementing the Python agent, read-only SQLite evaluation harness, and Stage A diagnostic reports.',
    },
    verifiedResults: [
      '25 / 25 exact allocation matches across Phase 2 development validation samples.',
      '11 / 11 offline regression and optimization test suites passing without live API calls.',
      '2 / 3 Stage A live diagnostic regression passes on Gemini 3.1 Flash Lite (syn_p9_09 and syn_p9_10 first-attempt PASS).',
    ],
    featuredOrder: null,
    cardLabel: 'AI MARKETING DECISION AGENT',
    cardEvent: 'HackerRank Orchestrate · December 2026',
    cardSummary: 'Allocates remaining campaign budgets across ads and markets by combining time-bounded SQLite metrics, OpenCV/VLM creative inspection, exact Fraction optimization, and structured quality-gate validation.',
    cardStack: ['Python', 'OpenCV', 'Multimodal AI', 'Budget Optimization', 'Deterministic Validation'],
    previewArtwork: '/projects/08-are-the-campaigns-working.webp',
    backArtwork: patternedCardBack,
    screenshotAssets: [],
    repositoryUrl: 'https://github.com/Rohith84/Are-the-Campaigns-Working',
    repositoryAccess: 'public',
    liveDemoUrl: null,
    sourceUrl: 'https://github.com/Rohith84/Are-the-Campaigns-Working/blob/main/README.md',
  },
];

export const featuredProjects = projects
  .filter(project => project.featuredOrder !== null)
  .sort((a, b) => a.featuredOrder! - b.featuredOrder!);
