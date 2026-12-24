export const SECTIONS_META = [
  { id: 'hero', index: '01', label: 'Cover', meta: '192-Frame Sequence' },
  { id: 'about', index: '02', label: 'Who Am I?', meta: 'Identity & Dossier' },
  { id: 'experience', index: '03', label: 'Experience', meta: 'Roles & Field Notes' },
  { id: 'projects', index: '04', label: 'Projects', meta: '06 Selected Archives' },
  { id: 'expertise', index: '05', label: 'Expertise', meta: 'Business × AI' },
  { id: 'education', index: '06', label: 'Education', meta: 'BBA (FIB) · CHRIST' },
  { id: 'research', index: '07', label: 'Research', meta: 'Completed & Ongoing' },
  { id: 'credentials', index: '08', label: 'Certifications', meta: 'Capabilities & Badges' },
  { id: 'beyond', index: '09', label: 'Beyond Work', meta: 'Personal Practice' },
  { id: 'contact', index: '10', label: 'Contact & Collaboration', meta: 'Email · LinkedIn · GitHub' },
];

export const ROLES_EXPERIENCE = [
  {
    code: 'EXP-01',
    role: 'Google Student Ambassador',
    org: 'Google Student Ambassador Programme',
    type: 'Ambassador Programme',
    period: '2 Nov 2026 – Present',
    description:
      'Leading campus engagement, organising student community initiatives, and promoting Google technologies within the university ecosystem.',
    accent: true,
  },
  {
    code: 'EXP-02',
    role: 'Fundraising Intern',
    org: 'She Can Foundation',
    type: 'Internship',
    period: 'February 2026',
    description:
      'Contributed to fundraising outreach and social-impact engagement initiatives supporting the foundation’s mission.',
    accent: false,
  },
];

export const WORKSHOPS_HACKATHONS = [
  {
    code: 'EV-01',
    type: 'Hackathon / Event',
    title: 'EKNOVA 2025',
    detail: 'Participated in EKNOVA 2025 innovation and problem-solving event.',
  },
  {
    code: 'EV-02',
    type: 'Hackathon',
    title: 'AWS Hackathon',
    detail: 'Hands-on participation in cloud and technology hackathon activities.',
  },
  {
    code: 'EV-03',
    type: 'Challenge',
    title: 'AMD Slingshot',
    detail: 'Participated in the AMD Slingshot competition.',
  },
  {
    code: 'EV-04',
    type: 'Learnathon',
    title: 'HCL SAWIT.AI Learnathon',
    detail: 'Engaged in structured AI learning and practical exploration.',
  },
  {
    code: 'EV-05',
    type: 'Workshop',
    title: 'IIMB Think Trade Reflect',
    detail: 'Attended the Think Trade Reflect workshop at IIM Bangalore.',
  },
  {
    code: 'EV-06',
    type: 'Workshop Series',
    title: 'AI & Technology Workshops',
    detail: 'Ongoing participation in applied AI, analytics, and technology sessions.',
  },
];

function svgShell(inner) {
  return `<svg viewBox="0 0 640 360" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
    <rect width="640" height="360" fill="#08090A"/>
    <g opacity="0.14" stroke="#F2F0E9" stroke-width="0.75">
      <line x1="0" y1="72" x2="640" y2="72"/>
      <line x1="0" y1="144" x2="640" y2="144"/>
      <line x1="0" y1="216" x2="640" y2="216"/>
      <line x1="0" y1="288" x2="640" y2="288"/>
      <line x1="128" y1="0" x2="128" y2="360"/>
      <line x1="256" y1="0" x2="256" y2="360"/>
      <line x1="384" y1="0" x2="384" y2="360"/>
      <line x1="512" y1="0" x2="512" y2="360"/>
    </g>
    ${inner}
  </svg>`;
}

export const PROJECT_FILTERS = [
  { id: 'all', label: 'All (06)' },
  { id: 'finance', label: 'Finance' },
  { id: 'ai-systems', label: 'AI & Systems' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'strategy-research', label: 'Strategy & Research' },
];

export const PROJECTS = [
  {
    id: 'finsight-ai',
    code: 'PRJ-01',
    filter: 'finance',
    category: 'Financial Analytics / FP&A',
    status: 'Concept / Prototype',
    statusTone: 'lime',
    title: 'FinSight AI',
    shortDesc:
      'A financial planning and analytics platform concept designed to help users understand financial performance, monitor KPIs, explore scenarios and generate AI-assisted commentary.',
    fullDesc:
      'FinSight AI is a personal FP&A platform concept and prototype bringing together KPI tracking, scenario exploration, and AI-assisted financial commentary in one structured interface. Designed to bridge finance fundamentals with modern web and API architecture.',
    metricLabel: 'Prototype Concept',
    tags: ['Next.js', 'TypeScript', 'Python', 'FastAPI'],
    scopeNote:
      'Scope disclosure: Personal platform concept and prototype. It is not an officially deployed enterprise financial product.',
    highlights: [
      'Structured KPI monitoring layout for financial performance review',
      'Scenario exploration workflow concept for comparative analysis',
      'AI-assisted commentary concept paired with quantitative metrics',
      'Frontend/backend split built around Next.js, TypeScript, and FastAPI',
    ],
    githubUrl: null,
    demoUrl: null,
    svg: svgShell(`
      <rect x="64" y="74" width="512" height="218" stroke="#F2F0E9" stroke-opacity="0.24" fill="#101214"/>
      <rect x="86" y="96" width="136" height="58" stroke="#F2F0E9" stroke-opacity="0.2"/>
      <rect x="238" y="96" width="136" height="58" stroke="#D9FF00" stroke-opacity="0.75"/>
      <rect x="390" y="96" width="164" height="58" stroke="#F2F0E9" stroke-opacity="0.2"/>
      <text x="98" y="118" fill="#A8AAA6" font-family="monospace" font-size="10" letter-spacing="1.5">KPI PANEL 01</text>
      <text x="98" y="140" fill="#F2F0E9" font-family="monospace" font-size="15">REVENUE</text>
      <text x="250" y="118" fill="#D9FF00" font-family="monospace" font-size="10" letter-spacing="1.5">SCENARIO</text>
      <text x="250" y="140" fill="#D9FF00" font-family="monospace" font-size="15">FORECAST</text>
      <text x="402" y="118" fill="#A8AAA6" font-family="monospace" font-size="10" letter-spacing="1.5">COMMENTARY</text>
      <text x="402" y="140" fill="#F2F0E9" font-family="monospace" font-size="15">AI BRIEF</text>
      <polyline points="86,256 154,238 212,244 276,208 340,214 408,186 482,194 554,166" stroke="#D9FF00" stroke-width="2.5" fill="none"/>
      <polyline points="86,266 154,258 212,262 276,240 340,248 408,228 482,230 554,212" stroke="#F2F0E9" stroke-opacity="0.38" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
      <circle cx="408" cy="186" r="4" fill="#D9FF00"/>
      <circle cx="554" cy="166" r="5" fill="#D9FF00"/>
    `),
  },
  {
    id: 'aircontrol',
    code: 'PRJ-02',
    filter: 'ai-systems',
    category: 'AI Automation / Desktop Systems',
    status: 'Windows Ready · Android In Dev',
    statusTone: 'neutral',
    title: 'AIRCONTROL',
    shortDesc:
      'An AI-powered desktop automation system with secure device pairing, authenticated communication, Windows agent integration and AI orchestration.',
    fullDesc:
      'AIRCONTROL explores authenticated AI-assisted control of desktop environments through real-time WebSocket channels, a local Windows automation agent, and Gemini-powered orchestration. Development carefully separates validated desktop execution from upcoming mobile features.',
    metricLabel: 'Win Agent Verified',
    tags: ['Python', 'FastAPI', 'WebSockets', 'Windows Automation', 'Gemini'],
    scopeNote:
      'Scope disclosure: Core Windows agent functionality is built and tested. Cross-platform Android functionality remains under active development and is not yet complete.',
    highlights: [
      'Secure device pairing and authenticated WebSocket communication flow',
      'Local Windows agent integration for desktop automation tasks (completed & tested)',
      'FastAPI backend coordinating command routing and Gemini AI orchestration',
      'Android companion control layer currently in development',
    ],
    githubUrl: null,
    demoUrl: null,
    svg: svgShell(`
      <rect x="74" y="138" width="136" height="84" fill="#101214" stroke="#D9FF00" stroke-width="1.6"/>
      <text x="92" y="172" fill="#D9FF00" font-family="monospace" font-size="11" letter-spacing="1.5">WIN AGENT</text>
      <text x="92" y="194" fill="#F2F0E9" font-family="monospace" font-size="10" opacity="0.8">TESTED</text>
      <rect x="252" y="122" width="136" height="116" fill="#151719" stroke="#F2F0E9" stroke-opacity="0.45" stroke-width="1.5"/>
      <text x="272" y="168" fill="#F2F0E9" font-family="monospace" font-size="11" letter-spacing="1.5">FASTAPI</text>
      <text x="272" y="188" fill="#A8AAA6" font-family="monospace" font-size="10">WS + AUTH</text>
      <text x="272" y="206" fill="#D9FF00" font-family="monospace" font-size="10">GEMINI</text>
      <rect x="430" y="138" width="136" height="84" fill="#101214" stroke="#F2F0E9" stroke-opacity="0.3" stroke-dasharray="6 4"/>
      <text x="450" y="172" fill="#A8AAA6" font-family="monospace" font-size="11" letter-spacing="1.5">ANDROID</text>
      <text x="450" y="194" fill="#A8AAA6" font-family="monospace" font-size="10">IN DEV</text>
      <line x1="210" y1="180" x2="252" y2="180" stroke="#D9FF00" stroke-width="2"/>
      <line x1="388" y1="180" x2="430" y2="180" stroke="#A8AAA6" stroke-width="1.5" stroke-dasharray="4 4"/>
      <circle cx="210" cy="180" r="3.5" fill="#D9FF00"/>
      <circle cx="252" cy="180" r="3.5" fill="#D9FF00"/>
    `),
  },
  {
    id: 'churn-intelligence',
    code: 'PRJ-03',
    filter: 'analytics',
    category: 'Predictive Analytics',
    status: '84.28% ROC-AUC (Test Set)',
    statusTone: 'solid-lime',
    title: 'Customer Churn Intelligence',
    shortDesc:
      'End-to-end churn prediction and analytics workflow across 7,043 records, achieving a verified 84.28% ROC-AUC on the held-out test set.',
    fullDesc:
      'A structured predictive analytics project covering data preprocessing, exploratory data analysis, model training with Logistic Regression and Random Forest, held-out test evaluation, and visual reporting across Power BI and Streamlit.',
    metricLabel: 'N = 7,043 · 84.28% AUC',
    tags: ['Python', 'Pandas', 'Scikit-learn', 'Power BI', 'Streamlit'],
    scopeNote:
      'Scope disclosure: Verified metric is 84.28% ROC-AUC on the held-out test set across 7,043 records. No real-world commercial retention uplift is claimed.',
    highlights: [
      'Data preprocessing and exploratory data analysis across 7,043 customer records',
      'Model comparison using Logistic Regression and Random Forest classifiers',
      'Verified 84.28% ROC-AUC on the held-out evaluation split',
      'Interactive visualization layer combining Power BI and Streamlit views',
    ],
    githubUrl: null,
    demoUrl: null,
    svg: svgShell(`
      <line x1="120" y1="286" x2="540" y2="286" stroke="#F2F0E9" stroke-opacity="0.35" stroke-width="1.5"/>
      <line x1="120" y1="286" x2="120" y2="74" stroke="#F2F0E9" stroke-opacity="0.35" stroke-width="1.5"/>
      <line x1="120" y1="286" x2="540" y2="74" stroke="#A8AAA6" stroke-opacity="0.45" stroke-dasharray="5 5"/>
      <path d="M120 286 C135 162, 200 106, 330 88 C410 78, 485 75, 540 74 L540 286 Z" fill="#D9FF00" fill-opacity="0.08"/>
      <path d="M120 286 C135 162, 200 106, 330 88 C410 78, 485 75, 540 74" stroke="#D9FF00" stroke-width="3" fill="none"/>
      <text x="290" y="196" fill="#D9FF00" font-family="monospace" font-size="22" font-weight="500">84.28%</text>
      <text x="290" y="216" fill="#F2F0E9" font-family="monospace" font-size="10" letter-spacing="1.6">ROC-AUC // HELD-OUT TEST</text>
      <text x="120" y="308" fill="#A8AAA6" font-family="monospace" font-size="10">0.0 FPR</text>
      <text x="488" y="308" fill="#A8AAA6" font-family="monospace" font-size="10">1.0 FPR</text>
      <text x="128" y="88" fill="#A8AAA6" font-family="monospace" font-size="10">N = 7,043 RECORDS</text>
    `),
  },
  {
    id: 'visiondrive-ai',
    code: 'PRJ-04',
    filter: 'ai-systems',
    category: 'Computer Vision',
    status: 'Prototype',
    statusTone: 'neutral',
    title: 'VisionDrive AI',
    shortDesc:
      'A virtual steering system for racing games powered by real-time hand tracking and computer vision pipelines.',
    fullDesc:
      'VisionDrive AI translates live webcam hand-landmark geometry into responsive virtual steering inputs for racing games—demonstrating low-latency OpenCV frame processing paired with MediaPipe landmark detection.',
    metricLabel: 'Real-Time CV Steering',
    tags: ['Python', 'OpenCV', 'MediaPipe'],
    scopeNote:
      'Scope disclosure: Experimental computer vision prototype for webcam-based virtual game steering.',
    highlights: [
      'Real-time hand landmark extraction via MediaPipe',
      'Angle computation translating dual-hand posture to steering input',
      'OpenCV frame processing pipeline optimised for live feedback',
    ],
    githubUrl: null,
    demoUrl: null,
    svg: svgShell(`
      <circle cx="320" cy="184" r="96" stroke="#F2F0E9" stroke-opacity="0.22" stroke-width="1.5"/>
      <circle cx="320" cy="184" r="72" stroke="#D9FF00" stroke-width="2" stroke-dasharray="18 10"/>
      <line x1="205" y1="184" x2="435" y2="184" stroke="#D9FF00" stroke-width="2"/>
      <line x1="320" y1="74" x2="320" y2="294" stroke="#F2F0E9" stroke-opacity="0.16" stroke-dasharray="4 4"/>
      <circle cx="224" cy="184" r="9" fill="#08090A" stroke="#D9FF00" stroke-width="2.5"/>
      <circle cx="416" cy="184" r="9" fill="#08090A" stroke="#D9FF00" stroke-width="2.5"/>
      <circle cx="320" cy="184" r="14" fill="#101214" stroke="#F2F0E9" stroke-opacity="0.7"/>
      <circle cx="320" cy="184" r="3" fill="#D9FF00"/>
      <text x="86" y="102" fill="#A8AAA6" font-family="monospace" font-size="10" letter-spacing="1.5">TRACKING: MEDIAPIPE</text>
      <text x="86" y="286" fill="#D9FF00" font-family="monospace" font-size="10" letter-spacing="1.5">VECTOR AXIS LOCKED</text>
    `),
  },
  {
    id: 'maruti-strategy',
    code: 'PRJ-05',
    filter: 'strategy-research',
    category: 'Business Strategy / Research',
    status: 'Independent Case Study',
    statusTone: 'neutral',
    title: 'Maruti Suzuki Strategy Study',
    shortDesc:
      'An independent case study analysing business strategy and automotive market positioning using publicly available information.',
    fullDesc:
      'An independent strategic research dossier examining Maruti Suzuki’s competitive approach, market positioning, and automotive industry context based purely on publicly available disclosures and secondary business sources.',
    metricLabel: 'Public Source Study',
    tags: ['Business Strategy', 'Market Positioning', 'Research'],
    scopeNote:
      'Scope disclosure: Independent academic/personal case study compiled from publicly available information. Not an official Maruti Suzuki consulting engagement.',
    highlights: [
      'Structured review of market positioning within the Indian automotive sector',
      'Synthesis of publicly disclosed business strategy factors',
      'Clear separation between independent research and official corporate work',
    ],
    githubUrl: null,
    demoUrl: null,
    svg: svgShell(`
      <rect x="130" y="76" width="380" height="212" stroke="#F2F0E9" stroke-opacity="0.25"/>
      <line x1="320" y1="76" x2="320" y2="288" stroke="#F2F0E9" stroke-opacity="0.25"/>
      <line x1="130" y1="182" x2="510" y2="182" stroke="#F2F0E9" stroke-opacity="0.25"/>
      <circle cx="404" cy="130" r="24" stroke="#D9FF00" stroke-width="2" fill="#D9FF00" fill-opacity="0.1"/>
      <circle cx="404" cy="130" r="4" fill="#D9FF00"/>
      <circle cx="240" cy="134" r="10" stroke="#F2F0E9" stroke-opacity="0.45"/>
      <circle cx="268" cy="228" r="12" stroke="#F2F0E9" stroke-opacity="0.4"/>
      <circle cx="386" cy="236" r="8" stroke="#F2F0E9" stroke-opacity="0.35"/>
      <text x="142" y="96" fill="#A8AAA6" font-family="monospace" font-size="9" letter-spacing="1.2">POSITIONING MATRIX</text>
      <text x="348" y="168" fill="#D9FF00" font-family="monospace" font-size="9" letter-spacing="1.2">CASE FOCUS</text>
      <text x="142" y="276" fill="#A8AAA6" font-family="monospace" font-size="9">PUBLIC INFORMATION ONLY</text>
    `),
  },
  {
    id: 'digital-financial-inclusion',
    code: 'PRJ-06',
    filter: 'strategy-research',
    category: 'Academic Research Archive',
    status: 'Completed Study · N=93',
    statusTone: 'neutral',
    title: 'Digital Financial Inclusion',
    shortDesc:
      'An academic research project exploring digital financial inclusion through primary survey research involving 93 respondents.',
    fullDesc:
      'Designed as an earlier academic inquiry into digital financial inclusion, anchored by primary data collection from 93 respondents to explore participation, access, and engagement with digital financial tools.',
    metricLabel: 'N = 93 Respondents',
    tags: ['Primary Research', 'Finance', 'Survey Design'],
    scopeNote:
      'Scope disclosure: Earlier academic research project involving 93 respondents (not the current working paper). No unverified statistical findings or publication credits are claimed.',
    highlights: [
      'Structured academic inquiry on digital financial inclusion',
      'Primary respondent dataset collected across 93 participants',
      'Archived separately from the current ongoing influencer marketing paper',
    ],
    githubUrl: null,
    demoUrl: null,
    svg: svgShell(`
      <g>
        ${Array.from({ length: 12 }, (_, col) =>
          Array.from({ length: 6 }, (_, row) => {
            const idx = row * 12 + col;
            const active = idx < 56;
            const lime = idx === 17 || idx === 28 || idx === 41 || idx === 52;
            const x = 104 + col * 37;
            const y = 94 + row * 32;
            const fill = lime ? '#D9FF00' : active ? '#F2F0E9' : 'none';
            const fillOp = lime ? '0.95' : active ? '0.2' : '0';
            const strokeOp = active ? '0.35' : '0.14';
            return `<rect x="${x}" y="${y}" width="24" height="18" fill="${fill}" fill-opacity="${fillOp}" stroke="#F2F0E9" stroke-opacity="${strokeOp}"/>`;
          }).join(''),
        ).join('')}
      </g>
      <text x="104" y="308" fill="#A8AAA6" font-family="monospace" font-size="11" letter-spacing="1.6">ARCHIVED STUDY // N = 93 RESPONDENTS</text>
    `),
  },
];

export const EXPERTISE_BUSINESS = [
  { code: 'BF-01', name: 'Financial Analysis', domain: 'Finance' },
  { code: 'BF-02', name: 'Business Analysis', domain: 'Management' },
  { code: 'BF-03', name: 'Financial Modelling', domain: 'Valuation' },
  { code: 'BF-04', name: 'Strategic Research', domain: 'Strategy' },
  { code: 'BF-05', name: 'Market Research', domain: 'Markets' },
  { code: 'BF-06', name: 'Data Analysis', domain: 'Analytics' },
  { code: 'BF-07', name: 'Advanced Excel', domain: 'Tooling' },
];

export const EXPERTISE_TECH = [
  { code: 'TA-01', name: 'Python', domain: 'Language' },
  { code: 'TA-02', name: 'Machine Learning', domain: 'Modelling' },
  { code: 'TA-03', name: 'Generative AI', domain: 'Applied AI' },
  { code: 'TA-04', name: 'AI Automation', domain: 'Systems' },
  { code: 'TA-05', name: 'Data Visualisation', domain: 'Reporting' },
  { code: 'TA-06', name: 'Power BI', domain: 'BI Stack' },
];

export const RESEARCH_PAPERS = [
  {
    code: 'RES-01',
    category: 'Academic Research',
    status: 'COMPLETED',
    statusTone: 'completed',
    title: 'Digital Financial Inclusion',
    description:
      'An academic research study examining digital financial inclusion through primary survey research involving 93 respondents.',
    note:
      'Restored from earlier portfolio documentation (93 survey respondents). No unverified statistical findings or publication details added.',
    focusAreas: ['Primary Research', '93 Respondents', 'Digital Finance', 'Financial Inclusion'],
    svg: svgShell(`
      <rect x="64" y="54" width="512" height="252" fill="#101214" stroke="#F2F0E9" stroke-opacity="0.28"/>
      <line x1="64" y1="96" x2="576" y2="96" stroke="#F2F0E9" stroke-opacity="0.2"/>
      <text x="88" y="80" fill="#F2F0E9" font-family="monospace" font-size="11" letter-spacing="1.6">ACADEMIC STUDY // PRIMARY SURVEY</text>
      <text x="480" y="80" fill="#A8AAA6" font-family="monospace" font-size="10" letter-spacing="1.4">N = 93</text>
      <g>
        ${Array.from({ length: 12 }, (_, col) =>
          Array.from({ length: 5 }, (_, row) => {
            const idx = row * 12 + col;
            const filled = idx < 48;
            const highlight = idx === 14 || idx === 27 || idx === 38;
            const x = 88 + col * 38;
            const y = 120 + row * 28;
            return `<rect x="${x}" y="${y}" width="26" height="16" fill="${highlight ? '#F2F0E9' : filled ? '#F2F0E9' : 'none'}" fill-opacity="${highlight ? '0.85' : filled ? '0.2' : '0'}" stroke="#F2F0E9" stroke-opacity="${filled ? '0.4' : '0.14'}"/>`;
          }).join(''),
        ).join('')}
      </g>
      <line x1="88" y1="274" x2="552" y2="274" stroke="#F2F0E9" stroke-opacity="0.16"/>
      <text x="88" y="294" fill="#A8AAA6" font-family="monospace" font-size="10" letter-spacing="1.5">STATUS: COMPLETED</text>
    `),
  },
  {
    code: 'RES-02',
    category: 'Consumer Behaviour / Marketing Research',
    status: 'IN PROGRESS',
    statusTone: 'in-progress',
    title: 'Impact of Influencer Marketing on Consumer Trust and Purchase Intentions',
    description:
      'An ongoing research study examining how influencer marketing shapes consumer trust and influences purchase intentions, focusing on influencer credibility, audience perception and consumer decision-making.',
    note:
      'Currently in progress — no survey sample size, statistical findings, or published journal details claimed.',
    focusAreas: [
      'Influencer Credibility',
      'Consumer Trust',
      'Audience Perception',
      'Purchase Intentions',
      'Decision-Making',
    ],
    svg: svgShell(`
      <rect x="64" y="54" width="512" height="252" fill="#101214" stroke="#D9FF00" stroke-opacity="0.5"/>
      <line x1="64" y1="96" x2="576" y2="96" stroke="#F2F0E9" stroke-opacity="0.2"/>
      <text x="88" y="80" fill="#D9FF00" font-family="monospace" font-size="11" letter-spacing="1.6">WORKING PAPER // CONCEPTUAL FLOW</text>
      <rect x="86" y="148" width="128" height="74" fill="#08090A" stroke="#F2F0E9" stroke-opacity="0.45"/>
      <text x="102" y="182" fill="#F2F0E9" font-family="monospace" font-size="10" letter-spacing="1.2">INFLUENCER</text>
      <text x="102" y="198" fill="#A8AAA6" font-family="monospace" font-size="10" letter-spacing="1.2">CREDIBILITY</text>
      <rect x="256" y="148" width="128" height="74" fill="#08090A" stroke="#D9FF00" stroke-width="1.8"/>
      <text x="278" y="182" fill="#D9FF00" font-family="monospace" font-size="10" letter-spacing="1.2">CONSUMER</text>
      <text x="278" y="198" fill="#D9FF00" font-family="monospace" font-size="10" letter-spacing="1.2">TRUST</text>
      <rect x="426" y="148" width="128" height="74" fill="#08090A" stroke="#F2F0E9" stroke-opacity="0.45"/>
      <text x="444" y="182" fill="#F2F0E9" font-family="monospace" font-size="10" letter-spacing="1.2">PURCHASE</text>
      <text x="444" y="198" fill="#A8AAA6" font-family="monospace" font-size="10" letter-spacing="1.2">INTENTIONS</text>
      <line x1="214" y1="185" x2="256" y2="185" stroke="#D9FF00" stroke-width="2"/>
      <line x1="384" y1="185" x2="426" y2="185" stroke="#D9FF00" stroke-width="2"/>
      <circle cx="256" cy="185" r="3.5" fill="#D9FF00"/>
      <circle cx="426" cy="185" r="3.5" fill="#D9FF00"/>
      <line x1="88" y1="274" x2="552" y2="274" stroke="#F2F0E9" stroke-opacity="0.16"/>
      <text x="88" y="294" fill="#D9FF00" font-family="monospace" font-size="10" letter-spacing="1.5">STATUS: CURRENTLY IN PROGRESS</text>
    `),
  },
];

export const CASE_STUDY = {
  code: 'CS-01',
  category: 'Business Strategy / Case Study',
  status: 'INDEPENDENT CASE STUDY',
  title: 'Maruti Suzuki Strategy Study',
  description:
    'An independent case study analysing business strategy and automotive market positioning using publicly available information. Prepared independently and not as an official Maruti Suzuki consulting engagement.',
  focusAreas: ['Market Positioning', 'Automotive Strategy', 'Public Disclosures'],
};

export const CREDENTIALS = [
  {
    code: 'CRD-01',
    category: 'Certification',
    name: 'AI Product Manager',
    description:
      'Covers framing user problems for AI solutions, aligning product goals with technical feasibility, prioritising features, and managing iterative AI workflows.',
    label: 'Product & AI Strategy',
    accent: true,
  },
  {
    code: 'CRD-02',
    category: 'Certification',
    name: 'Advanced Excel / AI Prompt Engineer',
    description:
      'Represents structured spreadsheet modelling, formula-driven business analysis, and designing precise prompts for practical generative AI workflows.',
    label: 'Analytics & Prompting',
    accent: true,
  },
  {
    code: 'CRD-03',
    category: 'Programme Credentials',
    name: 'Google Programmes & Campus Engagement',
    description:
      'Participation across Google-led student learning initiatives and technology ecosystem programmes supporting practical cloud, AI, and digital fluency.',
    label: 'Ecosystem & Technology',
    accent: false,
  },
  {
    code: 'CRD-04',
    category: 'Experiential Learning',
    name: 'Hackathons & Applied Workshops',
    description:
      'Hands-on learning across EKNOVA 2025, AWS Hackathon, AMD Slingshot, HCL SAWIT.AI Learnathon, and the IIMB Think Trade Reflect workshop.',
    label: 'Applied Problem-Solving',
    accent: false,
  },
];

export const BEYOND_INTERESTS = [
  {
    num: '01',
    tag: 'Discipline',
    name: 'Athletics & Short-Distance Running',
    desc: 'Sprint discipline, focus, and physical consistency.',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <line x1="8" y1="48" x2="56" y2="48" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.4"/>
      <line x1="8" y1="36" x2="48" y2="36" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
      <path d="M12 24 H38 L52 14" stroke="currentColor" stroke-width="2.2"/>
      <polyline points="42,14 52,14 50,24" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="16" cy="48" r="3" fill="currentColor"/>
    </svg>`,
  },
  {
    num: '02',
    tag: 'Strength',
    name: 'Calisthenics',
    desc: 'Bodyweight control, progression, and everyday resilience.',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <line x1="10" y1="20" x2="54" y2="20" stroke="currentColor" stroke-width="2.4"/>
      <line x1="20" y1="20" x2="20" y2="42" stroke="currentColor" stroke-width="1.6"/>
      <line x1="44" y1="20" x2="44" y2="42" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="32" cy="34" r="6" stroke="currentColor" stroke-width="1.8"/>
      <path d="M18 52 H46" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" stroke-opacity="0.5"/>
    </svg>`,
  },
  {
    num: '03',
    tag: 'Visual Craft',
    name: 'Sketching',
    desc: 'Visual thinking and sharp observational study.',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M14 50 L20 34 L44 10 L54 20 L30 44 L14 50 Z" stroke="currentColor" stroke-width="1.8"/>
      <line x1="38" y1="16" x2="48" y2="26" stroke="currentColor" stroke-width="1.6"/>
      <path d="M14 50 C24 52, 36 52, 52 46" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" stroke-opacity="0.6"/>
    </svg>`,
  },
  {
    num: '04',
    tag: 'Hardware',
    name: 'Robotics',
    desc: 'Hands-on interest in embodied hardware and intelligent systems.',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="18" y="20" width="28" height="26" stroke="currentColor" stroke-width="1.8"/>
      <line x1="32" y1="10" x2="32" y2="20" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="32" cy="10" r="3" fill="currentColor"/>
      <circle cx="26" cy="32" r="3" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="38" cy="32" r="3" stroke="currentColor" stroke-width="1.8"/>
      <line x1="26" y1="40" x2="38" y2="40" stroke="currentColor" stroke-width="1.6"/>
      <line x1="10" y1="32" x2="18" y2="32" stroke="currentColor" stroke-width="1.6"/>
      <line x1="46" y1="32" x2="54" y2="32" stroke="currentColor" stroke-width="1.6"/>
    </svg>`,
  },
  {
    num: '05',
    tag: 'Systems',
    name: 'AI Assistants',
    desc: 'Experimenting with practical automation and agent workflows.',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="32" cy="32" r="10" stroke="currentColor" stroke-width="2"/>
      <circle cx="32" cy="32" r="3" fill="currentColor"/>
      <circle cx="14" cy="18" r="3.5" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="50" cy="18" r="3.5" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="14" cy="46" r="3.5" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="50" cy="46" r="3.5" stroke="currentColor" stroke-width="1.6"/>
      <line x1="17" y1="20" x2="24" y2="26" stroke="currentColor" stroke-width="1.4"/>
      <line x1="47" y1="20" x2="40" y2="26" stroke="currentColor" stroke-width="1.4"/>
      <line x1="17" y1="44" x2="24" y2="38" stroke="currentColor" stroke-width="1.4"/>
      <line x1="47" y1="44" x2="40" y2="38" stroke="currentColor" stroke-width="1.4"/>
    </svg>`,
  },
  {
    num: '06',
    tag: 'Ventures',
    name: 'Entrepreneurship',
    desc: 'Turning analytical curiosity into real-world ventures.',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="12" y="38" width="10" height="16" stroke="currentColor" stroke-width="1.6"/>
      <rect x="27" y="28" width="10" height="26" stroke="currentColor" stroke-width="1.6"/>
      <rect x="42" y="16" width="10" height="38" stroke="currentColor" stroke-width="1.8"/>
      <polyline points="12,30 30,20 48,10" stroke="currentColor" stroke-width="2"/>
      <polyline points="40,10 48,10 48,18" stroke="currentColor" stroke-width="2"/>
    </svg>`,
  },
  {
    num: '07',
    tag: 'Curiosity',
    name: 'Exploring Technology',
    desc: 'Staying close to emerging tools across finance, software, and AI.',
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="32" cy="32" r="20" stroke="currentColor" stroke-width="1.6"/>
      <ellipse cx="32" cy="32" rx="9" ry="20" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.7"/>
      <line x1="12" y1="32" x2="52" y2="32" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.7"/>
      <circle cx="46" cy="18" r="3" fill="currentColor"/>
    </svg>`,
  },
];
