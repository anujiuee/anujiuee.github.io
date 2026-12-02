/** @typedef {{id:string, name:string, result:string, detail:string}} ProjectSpan */
/** @typedef {{id:string, company:string, role:string, start:string, end:string, dates:string, title:string, summary:string, work:string[], skills:string[], color:string, projects:ProjectSpan[]}} CareerSpan */

export const profile = {
  name: 'Anuj Arora',
  role: 'Backend engineer & tech lead',
  email: 'anujkunalarora@gmail.com',
  linkedin: 'https://www.linkedin.com/in/anujarora101/',
  github: 'https://github.com/anujiuee',
  location: 'Bengaluru, India',
  education: 'B.Tech., Electrical Engineering · IIT Roorkee · 2012–2016',
  description: 'Anuj Arora is a backend engineer and tech lead who builds reliable distributed systems and applies AI to engineering work. Explore his career through an interactive journey.',
};

/** Official brand assets; the IIT mark is resized for display. */
export const brandMarks = {
  iit: { name: 'IIT Roorkee', src: './assets/logos/iit-roorkee.webp', source: 'https://cec.iitr.ac.in/IITR_logo.png' },
  target: { name: 'Target', src: './assets/logos/target.png', source: 'https://corporate.target.com/assets/images/apple-touch-icon-152x152.png' },
  paytm: { name: 'Paytm Money', badge: 'paytm-mark', src: './assets/logos/paytm-money.svg', source: 'https://static.paytmmoney.com/images/web/pml-logo.svg' },
  curefit: { name: 'Cure.fit', src: './assets/logos/curefit.png', source: 'https://cdn.prod.website-files.com/5fe33d02bcae60657c07a6a9/617925828e176f2598407ba2_256.png' },
  wayfair: { name: 'Wayfair', src: './assets/logos/wayfair.png', source: 'https://www.aboutwayfair.com/apple-touch-icon.png' },
};

/** @type {CareerSpan[]} */
export const career = [
  {
    id: 'target', company: 'Target', role: 'Software Engineer',
    start: '2016-07', end: '2018-07', dates: 'Jul 2016 – Jul 2018', color: 'coral',
    title: 'Start with a transaction.',
    summary: 'Built gift card transaction-void support and automated the financial settlement workflows behind it.',
    work: [
      'Developed a gift card microservice supporting transaction voids for Target.com.',
      'Automated financial settlement workflows with PDF generation and secure file transfer integrations.',
    ],
    skills: ['Microservices', 'Transactions', 'Workflow automation'],
    projects: [
      { id: 'target-gift-card', name: 'Gift card transactions', result: '~2K TPS', detail: 'Developed the gift card microservice supporting transaction voids; handled approximately 2K transactions per second during peak holiday traffic.' },
      { id: 'target-settlement', name: 'Settlement automation', result: '~20 hrs/week', detail: 'Automated settlement workflows with PDF generation and secure file transfer, eliminating approximately 20 hours of manual work each week.' },
    ],
  },
  {
    id: 'paytm', company: 'Paytm Money', role: 'Senior Software Engineer',
    start: '2018-08', end: '2021-03', dates: 'Aug 2018 – Mar 2021', color: 'blue',
    title: 'Build trust into the flow.',
    summary: 'Owned financial onboarding services and improved API performance through load testing and SQL optimization.',
    work: [
      'Owned KYC microservices for mutual funds and equity, including real-time verification integrations.',
      'Built regulatory upload and business ingestion services.',
      'Improved API performance through load testing and SQL query optimization.',
    ],
    skills: ['KYC systems', 'API performance', 'SQL'],
    projects: [
      { id: 'paytm-kyc', name: 'Financial onboarding', result: '1M+ users', detail: 'Owned end-to-end KYC microservices for mutual funds and equity, supporting over a million onboarded users and reducing verification time from days to minutes.' },
      { id: 'paytm-latency', name: 'API optimization', result: 'P99 −30%', detail: 'Combined load testing and SQL optimization to improve throughput and reduce P99 API latency by 30%.' },
    ],
  },
  {
    id: 'curefit', company: 'Cure.fit', role: 'Senior Software Engineer',
    start: '2021-03', end: '2024-02', dates: 'Mar 2021 – Feb 2024', color: 'violet',
    title: 'Coordinate the moving parts.',
    summary: 'Built waitlists with distributed locking and led membership-service migrations designed for continuity.',
    work: [
      'Engineered a flexible waitlist engine using distributed locking.',
      'Led a zero-downtime migration of membership microservices during a database refactor.',
      'Built fraud prevention systems and automated release and monitoring workflows.',
    ],
    skills: ['Distributed locking', 'Migrations', 'Delivery systems'],
    projects: [
      { id: 'curefit-waitlist', name: 'Distributed waitlist', result: 'Conversion lift ~18%', detail: 'Engineered a flexible waitlist engine using distributed locking; class conversion increased approximately 18% and peak-slot utilization increased approximately 12%.' },
      { id: 'curefit-release', name: 'Release automation', result: '~2 days → ~3 hrs', detail: 'Automated CI/CD and monitoring on AWS, reducing release turnaround from approximately two days to approximately three hours.' },
    ],
  },
  {
    id: 'wayfair', company: 'Wayfair', role: 'Software Engineer III · Tech Lead',
    start: '2024-02', end: 'present', dates: 'Feb 2024 – Present', color: 'mint',
    title: 'Own the bigger picture.',
    summary: 'Led backend delivery, re-architected product serving, and brought MCP and RAG into on-call investigations.',
    work: [
      'Led backend re-architecture for product serving and designed batch and streaming data pipelines.',
      'Worked on search-backed serving, GraphQL contracts, and backend performance.',
      'Built a context-aware AI triage agent using MCP and retrieval-augmented generation.',
      'Led operational response, drove design reviews, mentored engineers, and contributed to technical hiring.',
    ],
    skills: ['System architecture', 'Technical leadership', 'Applied AI'],
    projects: [
      { id: 'wayfair-ai', name: 'AI triage agent', result: 'Triage time −40%', detail: 'Built a context-aware triage agent that pulls live evidence over MCP and retrieves runbooks and similar past incidents, then posts a source-cited first hypothesis; first-pass on-call triage time decreased by 40%.' },
      { id: 'wayfair-basket', name: 'Basket optimization', result: '+$1.5M revenue', detail: 'Eliminated redundant API calls and deployed a new basket optimization algorithm, contributing to $1.5M in incremental revenue.' },
      { id: 'wayfair-rules', name: 'Rule update pipeline', result: '48h → 2h · −92%', detail: 'Refactored the related-items engine and tuned messaging partitions and SQL queries; rule update latency decreased by 92%, from 48 hours to 2 hours.' },
      { id: 'wayfair-catalog', name: 'Catalog processing', result: '20% → <2% errors', detail: 'Architected a batch and streaming pipeline; processing scaled 10× and catalog processing errors decreased from 20% to below 2%.' },
      { id: 'wayfair-operations', name: 'Operational response', result: 'Alert noise −90%', detail: 'Served as lead on-call, resolving failures behind a 9.4% checkout failure rate and reducing alert noise by 90%, from 150 to 15 alerts per day.' },
      { id: 'wayfair-leadership', name: 'Technical leadership', result: '100+ interviews', detail: 'Led a five-engineer team, mentored eight junior engineers, drove cross-team design reviews, and conducted more than 100 technical interviews.' },
    ],
  },
];

export const questions = [
  {
    id: 'systems', question: 'What kinds of systems have you built?',
    answer: 'My experience spans gift card transactions, financial onboarding, waitlists and memberships, and commerce platforms. At Wayfair, my work includes product serving, batch and streaming pipelines, and backend architecture.',
    source: 'wayfair', label: 'Explore the career trace',
    tool: 'get_experience("systems")',
  },
  {
    id: 'ai', question: 'Where does applied AI fit into your work?',
    answer: 'I built a context-aware triage agent for on-call. It pulls live evidence over MCP, retrieves runbooks and similar past incidents, and posts a first hypothesis where every claim cites its source. First-pass triage time dropped by 40%, and it never changes production without a human approving.',
    source: 'case-study', label: 'Read the AI triage case note',
    tool: 'get_experience("AI")',
  },
  {
    id: 'leadership', question: 'What does your leadership experience include?',
    answer: 'At Wayfair, I led a five-engineer team, mentored eight junior engineers, and conducted more than 100 technical interviews. My work also includes backend re-architecture, design reviews, RFCs, and operational ownership.',
    source: 'wayfair', label: 'View leadership experience',
    tool: 'get_experience("leadership")',
  },
  {
    id: 'background', question: 'How did your engineering journey begin?',
    answer: 'I studied Electrical Engineering at IIT Roorkee, graduating in 2016. I then joined Target as a software engineer, followed by engineering roles at Paytm Money, Cure.fit, and Wayfair.',
    source: 'background', label: 'View education and technical background',
    tool: 'get_education()',
  },
];

export const skillGroups = [
  { title: 'Backend & data', items: 'Java, Spring Boot, Python, Node.js, SQL, microservices, GraphQL, Kafka, Redis, Elasticsearch, BigQuery' },
  { title: 'Applied AI', items: 'LLM agents, MCP, RAG, semantic retrieval, embeddings, vector databases, LangChain, LangGraph, LlamaIndex, prompt engineering, LLM evaluation, guardrails, LLMOps' },
  { title: 'Cloud & operations', items: 'AWS, GCP, Docker, Kubernetes, Apache Beam, observability' },
  { title: 'Additional languages', items: 'C++, JavaScript, TypeScript' },
];

export const caseStudy = {
  title: 'An AI agent that finds the fix, and shows its sources.',
  summary: 'Everything above, working together: a context-aware AI agent that helps on-call engineers find the fix, and shows the evidence behind it.',
  context: 'Engineering investigations often involve context spread across code, issue history, structured data, and previous incidents. The agent was built to bring those sources into one investigation workflow.',
  contribution: 'I owned my team’s agent profile on a shared agent platform: which tools it could use, its runbooks and alert patterns, human approval on any write, and the measurement behind the 40%.',
};

/**
 * Interactive journey: one request travels through each role, then reaches the triage agent.
 * Metric values restate resume figures; diagrams are conceptual illustrations.
 * @typedef {{to:number, decimals?:number, prefix?:string, suffix?:string, label:string}} JourneyMetric
 */
export const journeyStops = {
  target: {
    hop: '01', capability: 'What it taught me: every transaction must be safe to undo.', status: 'transaction accepted', skill: 'Safe transactions',
    diagram: 'transaction',
    metrics: [
      { to: 2, prefix: '~', suffix: 'K TPS', label: 'gift card traffic at holiday peak' },
      { to: 20, prefix: '~', suffix: ' hrs/wk', label: 'manual settlement work removed' },
    ],
  },
  paytm: {
    hop: '02', capability: 'What it taught me: trust is built one verified step at a time.', status: 'identity verified', skill: 'Trust and verification',
    diagram: 'gates',
    metrics: [
      { to: 1, suffix: 'M+', label: 'users onboarded through KYC' },
      { to: 30, prefix: '−', suffix: '%', label: 'P99 API latency' },
    ],
  },
  curefit: {
    hop: '03', capability: 'What it taught me: when everyone wants the same thing, be fair and be correct.', status: 'lock acquired', skill: 'Fairness under load',
    diagram: 'lock',
    metrics: [
      { to: 18, prefix: '~', suffix: '%', label: 'lift in class conversion' },
      { to: 12, prefix: '~', suffix: '%', label: 'lift in peak-slot utilization' },
    ],
  },
  wayfair: {
    hop: '04', capability: 'What it taught me: at scale, small delays and noisy alerts cost the most.', status: 'processed at scale', skill: 'Scale',
    diagram: 'alerts',
    metrics: [
      { to: 1.5, decimals: 1, prefix: '$', suffix: 'M', label: 'incremental revenue from basket optimization' },
      { to: 92, prefix: '−', suffix: '%', label: 'rule update latency, 48h → 2h' },
      { to: 90, prefix: '−', suffix: '%', label: 'alert noise, 150 → 15 a day' },
    ],
  },
};

/** Illustrative replay of the triage agent. Not a real incident or real data. */
export const agentReplay = {
  incident: 'Checkout errors rising after a deploy',
  sources: [
    { id: 'code', name: 'Code', tool: 'github.search_commits()', finding: 'A recent change touched cache invalidation in the checkout path.', score: 0.92 },
    { id: 'issues', name: 'Issues', tool: 'jira.find_related()', finding: 'An open ticket reports stale prices at checkout.', score: 0.81 },
    { id: 'data', name: 'Data', tool: 'sql.query_error_rates()', finding: 'Errors began within minutes of the deploy window.', score: 0.77 },
    { id: 'history', name: 'Past incidents', tool: 'retriever.similar_incidents()', finding: 'A similar incident was fixed by rolling back a cache setting.', score: 0.88 },
  ],
  recommendation: 'Roll back the cache-invalidation change and confirm error rates recover.',
};

/** Personal projects, built outside work. Claims follow each repository's README. */
export const sideProjects = {
  note: 'Both studios share one goal: two finished reels for under $1, using free-tier model routes, local rendering and reused narration. The full cost benchmark is still in progress.',
  items: [
    {
      id: 'reelstudio', name: 'Tech for Everyday · ReelStudio', kind: 'Tech explainer reels · English and Hindi',
      icon: { src: './assets/project-icons/tech-for-everyday.jpg', source: 'https://www.instagram.com/tech.foreveryday/' },
      url: 'https://github.com/anujiuee/TechForEveryday-ReelStudio',
      summary: 'An AI studio that turns tech news into vertical explainer reels. A local controller coordinates research, writing, art direction, narration, Remotion rendering and an independent review at every step.',
      points: ['12 agent roles with checkpoints and recovery', 'Primary-source research and independent script and media review', 'ElevenLabs narration, timed captions, 1080 × 1920 Remotion output', 'Published explainer reels as Tech for Everyday'],
      channels: [
        { label: 'YouTube', url: 'https://www.youtube.com/channel/UCMclNnatHQt4FDWdphZy3Qg' },
        { label: 'Instagram', url: 'https://www.instagram.com/tech.foreveryday/' },
      ],
      reels: [
        { id: 'drug-design', fullVideo: './assets/reels/drug-design-full.mp4', title: 'Google’s coding agent took on drug design', date: 'Nov 4, 2026', credit: 'Source: Google DeepMind. The molecules are an illustration.', youtube: 'https://www.youtube.com/shorts/tixIr52bskk', instagram: 'https://www.instagram.com/tech.foreveryday/reel/DfT62k7zgxP/' },
        { id: 'robot-dogs', fullVideo: './assets/reels/robot-dogs-full.mp4', title: 'Robot dogs race up 3,100+ steps on Mount Tai', date: 'Nov 3, 2026', credit: 'Race footage: New China TV (@ChinaViewTV) and CCTV News via Beijing Daily.', youtube: 'https://www.youtube.com/shorts/DExYcMreajw', instagram: 'https://www.instagram.com/tech.foreveryday/reel/DfRRInmTOKR/' },
        { id: 'delhi-aqi', fullVideo: './assets/reels/delhi-aqi-full.mp4', lang: 'hi', title: 'Delhi AQI: दो apps में नंबर अलग क्यों?', date: 'Nov 9, 2026', credit: 'A Hindi system-design explainer for developers and students who think in Hindi or Hinglish. Sources: CPCB and US EPA.', youtube: 'https://www.youtube.com/shorts/YKArHA9RPYI', instagram: '' },
        { id: 'claude-finance', fullVideo: './assets/reels/claude-finance-full.mp4', title: 'Claude can read two years of your bank data', date: 'Nov 6, 2026', credit: 'Source: Anthropic.', youtube: 'https://youtube.com/shorts/6BT4qPmTdAk', instagram: 'https://www.instagram.com/tech.foreveryday/reel/DfZt72wI5U1/' },
      ],
      stack: ['Python', 'Node.js', 'Remotion', 'ElevenLabs', 'LLM router', 'ComfyUI'],
      stages: ['Research', 'Script', 'Review', 'Voice', 'Render', 'QA'],
      reel: { lang: 'en', headline: 'What changed in tech today', caption: 'Explained in 45 seconds' },
    },
    {
      id: 'newsstudio', name: 'News for Everyday · Studio', kind: 'Hindi news bulletins',
      icon: { src: './assets/project-icons/news-for-everyday.jpg', source: 'https://www.instagram.com/news.foreverday/' },
      url: 'https://github.com/anujiuee/NewsForEveryday-Studio',
      channels: [{ label: 'Instagram', url: 'https://www.instagram.com/news.foreverday/' }],
      summary: 'A toolkit for Hindi news bulletins covering the past 24 hours. The studio aims for ten stories and runs a shorter bulletin when fewer qualify. These two editions feature Hindi narration, Devanagari captions, and a digital presenter.',
      points: ['24-hour research window and source verification', 'Sarvam narration for the featured editions', 'Vertical video with Devanagari captions'],
      reels: [
        { id: 'news-2026-12-02', fullVideo: './assets/reels/news-2026-12-02-full.mp4', lang: 'hi', title: 'आज की टॉप 4 खबरें', date: 'Dec 2, 2026', credit: 'Four verified stories in Hindi.', youtube: 'https://www.youtube.com/shorts/gD67H4F_MO0', instagram: 'https://www.instagram.com/news.foreverday/reel/Dgc4_5DPyQM/' },
        { id: 'news-2026-11-29', fullVideo: './assets/reels/news-2026-11-29-full.mp4', lang: 'hi', title: 'आज की टॉप 10 खबरें', date: 'Nov 29, 2026', credit: 'Ten verified stories in Hindi.', youtube: 'https://www.youtube.com/shorts/nVaJ28PfcAU', instagram: 'https://www.instagram.com/news.foreverday/reel/DgUpeYZvI3t/' },
      ],
      stack: ['Python', 'FFmpeg', 'Sarvam TTS', 'MuseTalk', 'Pillow + RAQM'],
      stages: ['Discover', 'Verify', 'Approve', 'Narrate', 'Lip-sync', 'Render'],
      reel: { lang: 'hi', headline: 'आज की 10 बड़ी खबरें', caption: 'News for Everyday' },
    },
  ],
};

/** Short lines that rotate in the hero. */
export const now = [
  'Leading backend for Product Grouping at Wayfair',
  'Building AI agents that help on-call engineers',
  'Making one-minute tech reels for everyone',
  'Building a Hindi news studio, after hours',
];

/** Curiosity hooks in the hero; each links to the part of the page that answers it. */
export const askMeAbout = [
  { label: 'How 150 alerts a day became 15', href: 'wayfair' },
  { label: 'The robot dog that waited for its human', href: 'project-reelstudio', reel: 'robot-dogs' },
  { label: 'Why I explain tech in Hindi', href: 'project-reelstudio', reel: 'delhi-aqi' },
];

/** Beliefs: the front is the belief, the back is where it came from. Edit freely; these are in Anuj's voice. */
export const beliefs = [
  { id: 'alerts', belief: 'If it wakes someone at 3 AM, it had better matter.', where: 'On-call at Wayfair',
    story: 'I went through a month of alerts, fixed the few noisy ones behind most of the pages, and turned warnings that never needed a human into quiet logs. Alerts went from 150 a day to 15.' },
  { id: 'failure', belief: 'Assume every dependency will fail.', where: 'Peak traffic at Wayfair',
    story: 'Timeouts, fallbacks and clear errors around every external call stop one slow service from taking others down. The same habit helped fix the cache and worker failures behind a 9.4% checkout failure rate.' },
  { id: 'explain', belief: 'If I can’t explain it in 60 seconds, I don’t understand it yet.', where: 'Tech for Everyday',
    story: 'That is why I started making one-minute reels about AI news, with sources on screen and every claim checked before anything goes out.' },
];

/** Engineering decisions behind the triage agent, from Anuj's own design notes. Kept free of internal system names. */
export const agentDecisions = {
  title: 'Why it was built this way',
  goal: 'The goal was never “build an AI agent”. It was to cut the time to a first useful hypothesis for on-call, without ever letting a model touch production.',
  sections: [
    { heading: 'Context from three sources, not one index',
      text: 'Live state comes from tools over MCP: the deploy that just merged, the open ticket, the logs around the alert. How-to knowledge comes from runbooks the agent fetches on demand, so they are never stale inside a prompt. Similar past incidents come from semantic search. I never use retrieval for “what is broken right now”, and never call a live API for “how did we fix this last time”.' },
    { heading: 'Trade-offs I chose',
      items: [
        { choice: 'Assist, not act', over: 'auto-remediation', why: 'It is less flashy, but it is the only version I would trust on production on-call.' },
        { choice: 'A cheap pattern router', over: 'an LLM classifier at the front', why: 'It decides whether to wake the model at all, at no model cost.' },
        { choice: 'Fetching runbooks', over: 'pasting them into the prompt', why: 'One source of truth, and a smaller prompt.' },
        { choice: 'A fast model for most alerts, a stronger one for hard cases', over: 'always the strongest model', why: 'At on-call volume, this is a real cost lever.' },
        { choice: 'Vectors in Postgres', over: 'a separate vector database', why: 'Incident memory is small, so one datastore means less to operate.' },
      ] },
    { heading: 'When evidence is missing or contradictory',
      text: 'The prompt is evidence-first: no root cause without a tool result, and every claim cites the tool and environment it came from. If the evidence is thin or conflicting, the note says so and escalates to a human instead of guessing. Any action that would change something pauses for a person to approve it.' },
    { heading: 'How I measured the 40%',
      text: 'Median minutes from the page to the first useful triage note, before and after the agent, using paging and chat timestamps. The 40% is first-pass triage time, not total resolution. Time to resolution dropped less, because people still own the fix, and I reported both.' },
    { heading: 'What I would do differently',
      text: 'Build a golden set of past incidents early, to regression-test hypothesis quality before every prompt change. I leaned on production traces for too long.' },
    { heading: 'The hardest part',
      text: 'Not the model. It was trust: getting on-call engineers to read the agent’s note first. Evidence-first output and visible tool traces let them verify it instead of just believing it.' },
  ],
};
