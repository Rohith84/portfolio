type Pair = [string, string];
type Row = [string, string, string];
export type Publication = {
  badge: string;
  title: string;
  journal: string;
  year: string;
  publishedDate: string;
  volumeIssue: string;
  pages: string;
  doi: string;
  url: string;
  authors: string[];
  contributionsTitle: string;
  contributions: string[];
  resultsNote: string;
  results: Pair[];
};
export type Study = {
  discipline: string;
  accent: string;
  question: string;
  problem: string;
  constraint: string;
  solution: string;
  components: Row[];
  stages: Pair[];
  contract: { columns: Row; rows: Row[] };
  agents?: [string, string, string, string][];
  example?: { caption:string; text:string };
  data: string;
  decisions: Row[];
  validation: string;
  outcome: string;
  metrics?: Pair[];
  publication?: Publication;
  limit: string;
  proposals: string[];
};
export const studies: Record<string, Study> = {
  'multi-agent-orchestration': {
    discipline:'Agent orchestration', accent:'#d6e947', question:'Who decides when generated code is ready?',
    problem:'A developer reviewing an AI-built workspace needs to know which files were requested, what was written and which checks actually ran. A persuasive review can otherwise conceal a missing file or an unexecuted test.',
    constraint:'Carry the requirement and its artifacts through specialized stages. Missing execution evidence must fail closed, and repair attempts must terminate.',
    solution:'A LangGraph workflow keeps the plan, research, code and validation results in typed state. Five model-backed roles contribute to that state. A separate Quality Gate inspects the workspace and supplies the execution verdict.',
    components:[['Workspace','Displays generated files, test reports and quality results from the service.','Next.js / FastAPI'],['Graph','Applies node updates to AgentState and selects the next requested role.','Python / LangGraph'],['Context and memory','Retrieves relevant chunks for research and persists session and workspace records.','ChromaDB / PostgreSQL'],['Generation and checks','Provides chat inference through configured providers. Independent tools inspect the resulting files.','Ollama / Groq · Ruff / pytest / Bandit']],
    stages:[['Establish scope','The planner receives the requirement. Its execution plan and required-agent list determine which downstream roles participate.'],['Gather context','When research is requested, the node retrieves relevant chunks and summarizes them for the coder. The graph can preserve a research failure in its error list.'],['Write and exercise the contract','The coder receives the plan, research notes and any repair report. It prepares workspace artifacts. The tester takes the generated code and writes test material, then hands control to the validator.'],['Run the Quality Gate','Workspace and contract checks precede syntax and import validation. Failed prerequisites mark later tools as skipped. Eligible work proceeds through Ruff, pytest and Bandit.'],['Repair or finish','A failed gate can route back to the coder while the repair counter is below three. A pass or exhausted budget proceeds to the requested reviewer or ends the graph. The reviewer receives the recorded evidence.']],
    agents:[['Planner','Requirement','Model client and filesystem directory listing','Plan and requested roles'],['Research','Request and plan','Vector retrieval, optional GitHub tool and model client','Research notes'],['Coder','Plan, notes and optional bug report','Workspace service, model client and coder tool runner','Generated code'],['Tester','Generated code and plan','Workspace service, model client and tester tool runner','Test material and coverage analysis'],['Reviewer','Code, test material and gate results','Reviewer model and supplied execution evidence','Review with the recorded gate status']],
    contract:{columns:['State field','Type','Handoff'],rows:[['required_agents','list[str]','Planner to branch selection'],['bug_report','dict | None','Validator to repair attempt'],['validation_results','dict','Tool outcomes to reviewer']]},
    data:'The research agent requests up to five relevant chunks and records retrieval status. The graph carries summaries, workspace references and tool evidence between calls. The language models are inference providers; the repository implements the coordination and validation around them.',
    decisions:[['Conditional routing','Shorter requests can skip unneeded roles.','The configured path determines which evidence exists at completion.'],['Independent gate','A test-process result can be inspected separately from generated commentary.','The gate depends on an executable workspace and installed tools.'],['Bounded repair','A failure report gives the coder a concrete next input.','The budget can expire with unresolved defects.']],
    validation:'The execution-order test file exercises fail-fast handling and tool-result classification. A local run recorded four passes and four failures, including an order assertion and mocked tool classifications.',
    outcome:'The workspace exposes the generated files, test material and quality reports together. Missing or skipped evidence stays visible in the review.',
    limit:'The recorded test result leaves parts of the tool-execution contract unresolved. A gate pass also depends on what the generated tests cover.',
    proposals:['Update execution-order fixtures to cover the formatter and strict lint passes separately.','Replay the same reference task across providers and compare the resulting artifacts and checks.']
  },
  'ai-disease-recognition': {
    discipline:'Medical imaging research',accent:'#91e1df',question:'How do two input types become inspectable predictions?',
    problem:'A symptom list is an unordered collection of terms. A medical image is a pixel array whose meaning depends on the scan type. A research interface accepting either needs different preprocessing and validation paths.',
    constraint:'Map symptom terms to a stable training vocabulary. Convert uploaded images to the expected shape and route them to a supported chest X-ray, brain MRI or bone X-ray classifier.',
    solution:'Flask dispatches symptoms to a scikit-learn Random Forest and images to a router and specialist CNNs. The browser receives structured results through separate prediction endpoints.',
    components:[['Input forms','Send JSON symptom lists or multipart image uploads.','HTML / JavaScript / Flask'],['Symptom predictor','Maps terms into a feature vector and reports candidate labels and feature contributions.','scikit-learn / Pandas'],['Image predictor','Converts image mode, resizes pixels and applies router-specific and specialist-specific preprocessing.','Pillow / NumPy'],['Model artifacts','Load the trained modality router, CNN weights and label maps.','TensorFlow / Keras']],
    stages:[['Accept the request','The endpoint rejects an empty symptom list or missing upload. The image route checks the filename extension and sanitizes the filename before saving the input.'],['Symptom branch','Fuzzy matching resolves recognized terms. The predictor builds a vocabulary-aligned vector, calls predict and predict_proba, and returns ranked labels with matched and unknown terms.'],['Image branch','The image predictor converts to RGB and builds a 224 × 224 tensor. The modality router applies MobileNetV2 preprocessing and selects a specialist; the specialist receives pixels scaled to the unit interval.'],['Resolve and return','The specialist maps its top output to a stored label. When routing is unavailable the image code can compare specialist outputs; a separate demo path exists for missing models. Flask serializes the result for the browser.']],
    contract:{columns:['Method','Endpoint','Purpose'],rows:[['POST','/predict-symptoms','Classify a nonempty list of terms'],['POST','/predict-image','Validate an upload and run image prediction'],['GET','/get-symptoms','Return the recognized vocabulary']]},
    data:'The source includes tabular symptom training and testing files, Random Forest training code and saved model artifacts. The router training script freezes an ImageNet-pretrained MobileNetV2 base and trains a classification head with global average pooling, dropout, a 128-unit dense layer and a softmax output. Its data preparation uses an 80/20 image split. A router confidence and a specialist class score describe different decisions.',
    decisions:[['Separate predictors','Each input has its own feature representation.','The two branches do not combine evidence into a joint diagnosis.'],['Route before classification','Each specialist uses its own label space.','A modality error can send a valid image to the wrong classifier.'],['Return term matches','The caller can inspect how submitted symptoms were interpreted.','Approximate spelling matches can change the meaning of an input.']],
    validation:'The API enforces a 16 MB request limit and checks missing inputs and file extensions. The repository contains symptom, fuzzy-match, router and model-loading checks. Clinical evaluation and a fresh inference-suite run are unverified.',
    outcome:'The demonstration supports two distinct inference workflows and exposes how symptom terms map to its training vocabulary.',
    publication:{
      badge:'Officially Published',
      title:'AI Disease Recognition System using Machine Learning',
      journal:'International Journal of Engineering & Extended Technologies Research (IJEETR)',
      year:'2026',
      publishedDate:'28 March 2026',
      volumeIssue:'Volume 8, Issue 2 (2026)',
      pages:'707–717',
      doi:'10.15662/IJEETR.2026.0802025',
      url:'https://ijeetr.com/index.php/ijeetr/article/view/396',
      authors:['Madhuramya R','Rohith M','Vasanthkumar R','Siva Velan A'],
      contributionsTitle:'Dual-Diagnosis Framework',
      contributions:[
        'Symptom-based disease prediction covering 41 categories',
        'Ensemble ML experimentation using Random Forest, SVM, Decision Tree and Naive Bayes',
        'Pneumonia detection using deep learning and transfer learning',
        'Evaluation of VGG16, ResNet50 and baseline CNN architectures',
        'Grad-CAM visual explanations for model interpretability',
        'Integration of symptom and medical-image analysis',
      ],
      resultsNote:'Results reported in the published IJEETR paper (experimental study benchmarks, not independently verified production performance):',
      results:[
        ['85.3%','Random Forest symptom prediction accuracy'],
        ['93.7%','ResNet50 pneumonia detection accuracy'],
        ['0.96','Pneumonia detection AUC'],
        ['94.1%','Combined hybrid system accuracy'],
        ['2.1s','Average web interface response time'],
      ],
    },
    limit:'The specialist path clamps the displayed confidence to 80–95%. That percentage has no established clinical interpretation. Dataset provenance and external generalization remain unverified.',
    proposals:['Report model availability and fallback mode explicitly with every prediction.','Evaluate modality routing and each specialist separately on a documented held-out set.']
  },
  'web-performance-analyzer': {
    discipline:'Developer tooling',accent:'#b9d9ff',question:'What should an engineer fix after an audit?',
    problem:'A category score tells a developer little about the individual checks behind it. Source files can also contain maintenance issues that a page-load measurement cannot see.',
    constraint:'Handle URLs and source code as separate inputs, retain individual findings and allow a saved report to be explained after the measurements exist.',
    solution:'Authenticated server functions run a PageSpeed audit or a static code pass. Both paths persist a report that the frontend can revisit, export or send for a model-written explanation.',
    components:[['Analysis forms','Collect a URL, pasted code or repository reference.','React / TanStack Start'],['URL analyzer','Extract Lighthouse categories, timing metrics and failed audits.','PageSpeed Insights'],['Code analyzer','Read supported files and derive issues, penalties and recommendations.','TypeScript / JSZip'],['Report service','Validate input, save analyses and generate optional explanations.','Zod / Supabase / Gemini']],
    stages:[['Choose scope','The authenticated server function validates the requested input. A URL request carries a mobile or desktop strategy; a repository request requires an owner/repository identifier.'],['Measure or inspect','The URL branch requests Lighthouse results. The repository branch opens a GitHub archive, skips dependencies and unsupported files, then passes eligible text to the same analyzer used for submitted code.'],['Build findings','URL analysis converts eligible low-scoring audits into issues. Code analysis counts patterns and structural indicators, computes penalties and clamps its score to 0–100.'],['Save and explain','The server stores the report against the authenticated user. History and detail routes read it back. A separate explanation request submits stored findings to Gemini, so measurement is available before that call.']],
    contract:{columns:['Server function','Method','Result'],rows:[['runUrlAnalysis','POST','Persisted Lighthouse report'],['runGithubAnalysis','POST','Static findings from repository files'],['explainAnalysis','POST','Explanation of an existing analysis']]},
    data:'Lighthouse supplies performance, accessibility, SEO and best-practices data. Static analysis works on file text and counters such as nesting and long functions. Gemini 2.5 Flash is configured for report explanation; the measurements and source checks run independently.',
    decisions:[['Shared source pass','Pasted and downloaded files receive the same rules.','Text heuristics can miss context that a syntax tree would retain.'],['Bound archive scope','The repository analyzer stops after 300 accepted files and skips files over 500,000 characters.','A large repository can receive a partial assessment.'],['Separate model explanation','Developers can inspect the original issue and score.','Generating prose adds a provider dependency.']],
    validation:'Zod schemas validate inputs, failed GitHub fetches raise an error and excluded Lighthouse audits are filtered before report construction. The reviewed evidence establishes these code paths; an independent comparison against expert findings is unavailable.',
    outcome:'The application supports URL reports and JS/TS findings with issue severity, report history and export. The results describe the analyzed input under its selected conditions.',
    limit:'A Lighthouse run is a point-in-time measurement. The static quality score reflects predefined penalties, and an explained recommendation still requires engineering judgment.',
    proposals:['Include the accepted and skipped file counts in each repository report.','Track repeat Lighthouse runs for the same URL and strategy to show measurement variability.']
  },
  storysprout:{
    discipline:'Generative storytelling',accent:'#ffbe80',question:'How does one story stay coherent across a book, quiz and vocabulary lesson?',
    problem:'A family or educator can start with a memory, historical topic or cultural detail. Independently generated illustrations and exercises can drift away from the story a child actually reads.',
    constraint:'Keep reading preferences and language with the request, check content before publication, and build learning activities from the accepted pages.',
    solution:'A root orchestrator coordinates six specialized agents. The accepted narrative becomes the common input for vocabulary, comprehension questions and visual prompts.',
    components:[['Reading experience','Collect preferences and expose the reader, vocabulary and quiz views.','Next.js / React'],['Generation API','Validates story requests and calls the orchestrator.','Python / FastAPI'],['Narrative and enrichment','Generate narrative, audit content and derive learning materials.','IBM watsonx / thread pool'],['Story storage and art','Persist stories and obtain illustrations from generated scene prompts.','MongoDB / image generation service']],
    stages:[['Screen the brief','The safety agent sanitizes the request and checks the prompt. A rejected input returns an error before narrative generation.'],['Draft and check','The narrative agent returns a title and pages. Domain-mode stories receive a fact check and can be regenerated with corrections.'],['Audit the pages','A flagged narrative receives a stricter generation pass. If the revised pages fail the safety audit, generation stops before enrichment.'],['Enrich in parallel','Three workers receive the accepted pages. The orchestrator collects vocabulary, questions and visual prompts independently, logging failures and retaining defaults for missing results.'],['Assemble and read','The API returns a structured story. Image endpoints consume prompts, stored stories can be reopened, and reader, quiz and vocabulary routes use the story identity.']],
    agents:[['Safety','Request and generated pages','Input sanitization and safety audits','Decision and reasons'],['Narrative','Preferences and optional corrections','Narrative generation','Title and pages'],['Fact check','Domain story and request','Domain fact-check prompt','Corrections for a new draft'],['Pedagogy','Pages, age and language','Vocabulary extraction','Vocabulary entries'],['Quiz','Pages, age and language','Question generation','Comprehension questions'],['Visual','Request, title and pages','Scene prompt generation','Illustration prompt']],
    contract:{columns:['Method','Endpoint','Purpose'],rows:[['POST','/generate-story','Generate structured story content'],['POST','/generate-story-image','Request a story illustration'],['GET','/api/stories/{story_id}','Retrieve a saved story']]},
    data:'The request describes a hero, story type, age level, language and theme. Model inference produces narrative text. Visual prompts drive a separate image service. Existing generated illustrations demonstrate this workflow; no project-trained foundation model is documented.',
    decisions:[['Correct domain stories selectively','Fact checking targets cultural and historical content.','A generative check alone cannot establish historical accuracy.'],['Audit before enrichment','Learning tasks use the revision that passed the content checks.','A rejected draft requires another generation call.'],['Independent enrichment tasks','A vocabulary failure need not discard a completed narrative.','The final story can contain incomplete learning activities.']],
    validation:'The orchestrator checks the input and generated pages and bounds the stricter safety retry. Individual worker exceptions are caught separately. The reviewed source does not establish measured safety recall or learning outcomes.',
    outcome:'One story record can carry the title, pages, vocabulary, quiz and art prompt into the reading experience.',
    limit:'Availability and quality depend on external generation services. Passing the safety and fact checks gives no independent assurance of age suitability or factual accuracy.',
    proposals:['Attach a completion status to each enrichment result so missing content can be retried.','Evaluate domain stories against a curated set of independently checked facts.']
  },
  modernizemap:{
    discipline:'Enterprise software',accent:'#c4e6a4',question:'When is a modernization initiative ready to proceed?',
    problem:'A system owner needs more than a list of applications to review a change. Dependencies describe its reach, while assessments, open risks and incomplete validations describe whether work can proceed.',
    constraint:'Keep readiness tied to the records for a specific initiative. Reviewers have read-only access, and dependency edits must respect system status and uniqueness.',
    solution:'ModernizeMap records systems and relationships, tracks initiatives and evaluates readiness from linked records. The result includes blocking and nonblocking reasons for the reviewing team.',
    components:[['Workspace','Presents inventory, assessments, dependencies and review workflows.','React / Vite'],['Domain services','Enforce role, status and duplicate checks at write time.','Java / Spring Boot'],['Repositories','Resolve systems, initiatives, risks, gaps and validations by their identifiers.','Spring Data MongoDB'],['Readiness evaluator','Collects reasons and derives a ready, conditional or blocked outcome.','Java domain logic']],
    stages:[['Register the estate','An authorized user creates system records. Dependency creation checks the referenced systems and rejects duplicate relationships before saving.'],['Describe the change','Assessments capture the target system’s condition. Initiatives link the proposed work to a system and collect risks, gaps and required or optional validations.'],['Evaluate readiness','The evaluator loads the initiative and linked records. Missing or incomplete assessments, active risks, unresolved gaps and unpassed required validations contribute blocking reasons.'],['Return the review','Blockers yield NOT_READY. With no blockers an outstanding optional validation can yield CONDITIONAL; otherwise the result is READY. Counts and reasons accompany the verdict.']],
    contract:{columns:['Method','Endpoint','Purpose'],rows:[['GET','/api/v1/dependencies','List visible dependency records'],['GET','/api/v1/dependencies/{id}','Read one relationship'],['GET','/api/v1/systems/{systemId}/dependencies','Inspect relationships for a system']]},
    data:'The evaluator reads registered enterprise systems and linked review records. Its inputs are assessment status, initiative status, risk and gap states, and validation outcomes. Readiness is computed by application rules.',
    decisions:[['Enforce rules in services','A write receives the same checks across clients.','Rules must stay consistent across related services.'],['Separate required and optional validation','Reviewers can distinguish a blocker from a condition.','The result depends on correctly classifying each validation.'],['Keep reasons with the outcome','A reviewer can trace a verdict back to actionable records.','Incomplete inventory or stale status can change the conclusion.']],
    validation:'Existing Gradle XML results cover 18 backend suites spanning services, validators and exception handling. The saved reports contain 87 tests with zero failures, errors or skips. This is a recorded run.',
    outcome:'The workspace can return an initiative-level readiness verdict with the specific assessment, gap, risk and validation conditions behind it.',
    metrics:[['87','Tests in the saved Gradle reports'],['18','Suites represented in that run']],
    limit:'Readiness describes the records entered into the registry. The evaluated workflow does not establish migration success or independently discover every dependency in an estate.',
    proposals:['Record the input versions used for a review so an earlier verdict can be reproduced.','Surface stale dependency and assessment records before a reviewer signs off.']
  },
  'whatsapp-notification-router':{
    discipline:'Multimodal message routing',accent:'#b4e7b6',question:'Which messages justify an interruption?',
    problem:'A notification decision depends on more than the latest text. A payment message, repeated alert or voice attachment can carry different urgency depending on what the recipient has already seen.',
    constraint:'Produce one valid action per challenge message using the supplied context. Evidence references must identify messages available to the decision pipeline.',
    solution:'A Python batch pipeline combines multimodal extraction, retrieval, deterministic rules and model reasoning. It emits a CSV row for each message with an action, reason and supporting references.',
    components:[['Perception','Convert image and audio attachments into usable text.','PaddleOCR / Faster-Whisper'],['Context retrieval','Select related history to support the current decision.','scikit-learn / TF-IDF'],['Decision engine','Combine a rule match and any structured model decision.','Python / Gemini'],['Export validation','Normalize decision fields and validate retrieved evidence IDs.','Python / CSV']],
    stages:[['Read the event','The batch loader reads challenge messages and user context. Media processing supplies OCR text or voice transcription where applicable.'],['Build evidence','Feature engineering combines content, context and risk signals. The retriever selects related messages for rule evaluation and model reasoning.'],['Resolve the action','A matching rule controls the action. For generic rule types a model classification can refine the type. Without a rule match, a model decision can supply the action and reason.'],['Repair and export','If both decision inputs are absent, the merger defaults to digest. The validator checks evidence references, retains up to two and uses a sentinel when no valid references remain. The exporter writes the row.']],
    contract:{columns:['CSV field','Type','Meaning'],rows:[['action','enum','notify, digest or mute'],['confidence','number','Router-assigned decision confidence'],['evidence_message_ids','serialized references','Validated context supporting the action']]},
    data:'Inputs are challenge message records with text, attachments and historical context. OCR and transcription are perception stages; TF-IDF supplies retrieval and Gemini provides inference. Saved output is a routing recommendation for each record.',
    decisions:[['Give a rule precedence','Explicit risk policy remains predictable when the model disagrees.','An overly broad rule can dominate a useful model signal.'],['Reference retrieved history','The explanation can cite inspectable context.','Lexical retrieval can overlook paraphrases.'],['Default to digest','Missing inference still yields a valid batch action.','A fallback action carries less evidence than a fully resolved decision.']],
    validation:'Decision tests exercise rule and model handling. The validator checks references against retrieved candidates. The action counts below were recomputed from the saved submission; they describe routing choices.',
    outcome:'Across 110 saved decisions the router selected 23 immediate notifications, 34 digest entries and 53 muted messages.',
    metrics:[['23','Notify'],['34','Digest'],['53','Mute']],
    limit:'The demonstrated integration processes challenge data in batch. Live WhatsApp delivery, delivery latency and real-user interruption costs have no verified measurements.',
    proposals:['Evaluate false mutes and false notifications separately by message type.','Track the fraction of decisions produced by the fallback when media or inference is unavailable.']
  },
  'buy-or-wait':{
    discipline:'Financial decision systems',accent:'#ffcc8e',question:'Can a purchase fit the payment calendar?',
    problem:'A purchase may look affordable today and still leave too little for an obligation due tomorrow. The September HackerRank Orchestrate task supplies evidence across messages and images rather than a single complete balance sheet.',
    constraint:'Reconstruct the financial state, test the timing of candidate payments and choose a feasible plan using reproducible tie-breakers.',
    solution:'Model-assisted perception extracts facts. A separate financial engine reconstructs state and simulates payment schedules. The ranker considers only candidates marked safe and returns the preferred plan for structured export.',
    components:[['Evidence reader','Loads challenge CSVs and extracts facts from images and messages.','Python / Gemini API'],['State reconstructor','Normalizes balances and expected flows into simulation inputs.','Python financial engine'],['Simulator and ranker','Evaluate candidate schedules, then select among feasible options.','Python / CandidatePlan'],['Output writer','Formats the recommendation, schedule and explanation for the submission.','CSV / validation routines']],
    stages:[['Collect facts','Request records identify the purchase and its evidence. Message parsing and multimodal image extraction produce structured financial facts.'],['Rebuild the timeline','The state reconstructor aligns obligations, balances and expected flows. The simulator assesses how each candidate payment schedule affects daily funds.'],['Select a candidate','The ranker removes unsafe plans. It prioritizes deadline completion, fewer spending changes, lower cost, earlier start and fewer payments; the option ID breaks remaining ties. An empty feasible set returns no plan.'],['Format the decision','The writer combines affordability status with safe-to-pay amount, payment method, schedule and explanation. Structured validation checks the submission output.']],
    contract:{columns:['CandidatePlan field','Type','Role in selection'],rows:[['is_safe','bool','Eligibility filter before sorting'],['total_payable_amount','float','Total cost rounded to two decimals for ranking'],['spending_changes','list[str]','Fewer requested changes rank earlier']]},
    data:'The project uses Gemini for image perception, alongside message parsing and structured challenge inputs. Purchase feasibility is computed from reconstructed facts and simulated cash flow. There is no verified external price forecast in this workflow.',
    decisions:[['Separate extraction and arithmetic','The simulator can operate on structured facts.','An incorrectly extracted obligation still affects downstream results.'],['Filter before ranking','An attractive price cannot rescue an unsafe schedule.','The candidate generator determines which choices can be considered.'],['Use a lexicographic rank','Ties have explicit and repeatable outcomes.','A later criterion cannot compensate for a worse earlier criterion.']],
    validation:'The repository includes financial-engine, invariant and sample-reproduction tests. A local synthetic comparison exercised the actual ranker with two eligible plans and an unsafe candidate. The row count comes from the saved output.',
    outcome:'The submission distinguishes affordable now, affordable later, affordable with a plan and outside the modeled budget.',
    metrics:[['250','Saved purchase decisions'],['51','Rows classified as affordable with a plan']],
    limit:'The result depends on the evidence window, extracted facts and modeled future flows. The saved counts describe challenge decisions and do not measure real-world financial outcomes.',
    proposals:['Measure how changes in uncertain payment dates affect plan eligibility.','Add explanations for the first ranking criterion that separates the two best feasible plans.']
  },
  'are-the-campaigns-working':{
    discipline:'AI marketing decision systems',accent:'#9ec5ff',question:'Which ads earn the remaining budget—and what does the evidence justify?',
    problem:'A campaign allocation request spans heterogeneous evidence: 8 SQLite tables of deliveries, outcomes, secondary guardrails, spending caps, video segment engagement, and A/B comparisons alongside 88 image/video creatives. Using stale or post-cutoff snapshots, misreading a pending limit as zero, or letting an LLM invent allocation math invalidates the plan.',
    constraint:'Evaluate strictly using facts reported by as_of, optimize exact Decimal/Fraction allocations within scope and ad caps, inspect creatives when visuals matter, and validate every numerical and structural claim.',
    solution:'The pipeline separates deterministic math from model reasoning: FactRegistry prefetches time-bounded evidence from SQLite and solves allocations exactly, Gemini 3.1 Flash Lite runs a bounded 6-round tool/VLM loop to compose structured claims and recommendations, and an independent evaluator verifies optimality and rubric grounding.',
    components:[['Evidence & FactRegistry','Loads 8 read-only SQLite DBs & campaign briefs at as_of into immutable F_* facts.','Python / SQLite (?mode=ro)'],['Optimization & Terms','Parses signed terms, RapidOCR/single-image limits, and solves exact greedy/DFS/reservation plans.','Decimal / Fraction / RapidOCR'],['Agent & VLM Inspector','Runs bounded 6-round tool loop + OpenCV frame extraction with sha256 MediaCache.','Gemini 3.1 Flash Lite / OpenCV'],['Claims, Gate & Evaluator','Verifies StructuredClaimBundle, consistency rules, and zero-shared-code IndependentRawEvaluator.','Pydantic v2 / FROZEN_RUBRIC v2']],
    stages:[['Prefetch & Lock Evidence','LockedRequest freezes request fields while build_fact_registry queries the 8 read-only SQLite tables and 30 campaign briefs with reported_on <= as_of filtering and unsettled/pending status classification.'],['Solve Commercial & Budget Plan','Deterministic parsing and optional Gemini extraction resolve signed per-unit contributions and reservation clauses; core.py computes exact allocations using global greedy fill-to-cap spillover, indivisible DFS, or reservation mode.'],['Run Bounded Tool & VLM Loop','When analyze_request_requirements detects creative, video, A/B, or peer needs, SharedLLMClient runs up to 6 rounds calling inspect_creative_copy, OpenCV-backed inspect_creative_media, get_ab_comparison, get_peer_benchmarks, and get_video_segments.'],['Compose & Validate Claims','The model returns ProductionDecisionSchema (plus StructuredClaimBundle). validate_and_resolve_claims, validate_hardened_output, and consistency checks verify entity IDs, percentages_match tolerances, and formula rules with up to 1 bounded repair retry.'],['Audit & Export Independently','IndependentRawEvaluator re-reads raw SQLite with zero shared code from core.py, checks budget reconciliation and optimality, pairs with optional FROZEN_RUBRIC v2 semantic judging, and writes atomic UTF-8 output.csv rows.']],
    agents:[['FactRegistry Prefetch','CSV request + 8 SQLite DBs','Temporal filtering, snapshot dedup, F_ALLOC solve','Immutable F_* fact table'],['Commercial Extractor','Question + ad_limits.reason','Date/net-incentive parsing + Gemini schema extract','F_SIGNED_TERMS + reservation mode'],['6-Round Tool & VLM Loop','FactRegistry + media_path','OpenCV ms frame slicing, sha256 cache, A/B pooling','VisualObservation + tool traces'],['Decision Composer','Facts + tool/visual traces','Drafts recommendations, test plans & StructuredClaimBundle','ProductionDecisionSchema'],['Quality & Claim Gate','Rendered rationale + claims','validate_hardened_output + percentages_match + formula check','PASS or bounded 1-retry prompt'],['Independent Evaluator','Raw SQLite + output_row','Reconstructs truth independently + optional rubric judge','Det / Sem PASS, FAIL or INCOMPLETE']],
    contract:{columns:['output.csv / Trace Field','Type','Validation Contract'],rows:[['allocations_json','JSON array','Matches exact Decimal/Fraction optimal plan within scope and ad caps'],['unallocated_budget_usd','number','Exact remainder: budget_usd - sum(allocations)'],['decision_metrics_json','JSON array','Confirmed metrics, or null when secondary status is pending/unavailable'],['structured_claims','StructuredClaimBundle','Verified against FactRegistry IDs, entity IDs, and tolerances']]},
    example:{caption:'Sample validated allocation contract · Starbucks delivery_03 (worked challenge schema)',text:'{\n  "allocations": [{"ad_variant_id": "ad_12", "scope": {"scope_id": "scope_110"}, "allocation_usd": 55}],\n  "creative_recommendations": [{\n    "ad_variant_id": "ad_13",\n    "element": "video opening",\n    "proposed_change": "Open with the Order ahead in the app phone shot.",\n    "reference": "00:03-00:04"\n  }],\n  "status": "quality_gate_pass"\n}'},
    data:'All campaign metrics, deliveries, limits, A/B comparisons, and 88 media files (60 JPEGs and 28 MP4 videos verified 0 missing across 594 millisecond video-segment rows) come strictly from the challenge dataset snapshots up to as_of; no external ad network APIs are called.',
    decisions:[['Separate solver math from LLM','Exact Decimal/Fraction optimization prevents allocation hallucinations and budget drift.','Creative or contextual blocks flagged later require re-running the deterministic solver.'],['Mandatory sha256 MediaCache','Caches OpenCV frame observations by media digest, model, prompt version, and ms window.','Stale keys require explicit invalidation when preprocessing changes.'],['IndependentRawEvaluator boundary','Zero imports from core.py guarantees a shared bug cannot silently grade itself as passing.','Entity-resolution helpers must stay synchronized between main.py and evaluator.py.']],
    validation:'Development validation verified 25/25 exact allocation matches (after adding within-scope spillover in v2) and 11/11 local regression suites passing offline. Post-fix Stage A live regression on Gemini 3.1 Flash Lite scored 2/3 overall PASS (syn_p9_10 and syn_p9_09 passed on attempt 1 with 0 repairs).',
    outcome:'Demonstrated first-attempt deterministic + semantic PASS on held diagnostic cases while exposing a concrete shorthand ad-ID sync bug on syn_p9_02 before full 500-case scoring.',
    metrics:[['25 / 25','Dev sample exact allocation match'],['11 / 11','Offline unit & regression suites'],['2 / 3','Live Stage A PASS (syn_p9_09, syn_p9_10)']],
    limit:'Following the 2/3 Stage A gate and remaining 85/102 cumulative request budget ($0.0882 / $0.15 USD), Stage B and the 500-case live LLM run remain gated; deterministic offline CSV exports carry INCOMPLETE semantic status, and syn_p9_02 awaits syncing shorthand ID resolution into evaluator.py.',
    proposals:['Mirror resolve_shorthand_ad_id() inside IndependentRawEvaluator so campaign-scoped shorthand IDs reconstruct identically.','Run Stage B fresh qualification (8 cases) once Stage A reaches 3/3 PASS within quota bounds.']
  }
};
