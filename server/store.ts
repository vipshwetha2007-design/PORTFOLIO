import fs from 'node:fs';
import path from 'node:path';
import type {
  ContactSubmission,
  PortfolioData,
} from '../src/types/portfolio.ts';

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const PORTFOLIO_DB_PATH = path.resolve(DATA_DIR, 'portfolio-db.json');
const MESSAGES_DB_PATH = path.resolve(DATA_DIR, 'contact-messages.json');

export function ensureDataDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function createInitialPortfolioData(): PortfolioData {
  return {
    hero: {
      brandName: 'SHWETHA V',
      heading: "HI, I'M SHWETHA",
      subtitle: 'AI DEVELOPER | FULL-STACK DEVELOPER | INNOVATION ENTHUSIAST',
      intro:
        'I build intelligent technology solutions that solve real-world problems through Artificial Intelligence, Machine Learning and Full-Stack Development.',
      ctaLabel: 'Contact Me',
      portraitUrl: '/assets/aistudio/shwetha_photo_c33c7cc6.png',
    },
    about: {
      bioPrimary:
        'I am an enthusiastic developer passionate about Artificial Intelligence, Machine Learning and Full-Stack Development. I enjoy transforming innovative ideas into practical technology solutions.',
      bioSecondary:
        'I actively participate in hackathons, technical competitions and innovation challenges. My interests include developing AI-powered applications, intelligent automation systems and impactful digital products.',
      education: 'B.E., Computer Science and Engineering (CGPA: 9.1 / 10.0)',
      college: 'Chennai Institute of Technology (CIT) – Chennai',
      department: 'Computer Science and Engineering',
      currentYear: 'Second Year',
      technicalInterests:
        'AI-Powered Applications, Machine Learning, Explainable AI, Computer Vision, Full-Stack Systems & Graph Algorithms',
      careerGoals:
        'Building impactful real-world AI and full-stack products while contributing to open-source intelligence and data-platform engineering through hands-on internships.',
      codingHighlights:
        '600+ LeetCode (1745 Contest Rating) · 150+ CodeChef · 30+ Codeforces',
    },
    skillCategories: [
      {
        id: 'cat-programming',
        number: '01',
        name: 'Programming',
        description:
          'Strong algorithmic foundation in data structures, graph algorithms, and object-oriented software engineering.',
        skills: ['Python', 'Java', 'C++', 'JavaScript', 'TypeScript'],
      },
      {
        id: 'cat-frontend',
        number: '02',
        name: 'Frontend',
        description:
          'Crafting responsive, interactive interfaces with clean visual hierarchy, modern React architecture, and fluid motion.',
        skills: ['HTML', 'CSS', 'React', 'Tailwind CSS'],
      },
      {
        id: 'cat-backend',
        number: '03',
        name: 'Backend',
        description:
          'Designing reliable server-side architectures, structured REST endpoints, and scalable application workflows.',
        skills: ['Node.js', 'Express', 'REST APIs'],
      },
      {
        id: 'cat-ai-ml',
        number: '04',
        name: 'AI & Machine Learning',
        description:
          'Developing intelligent decision systems spanning computer vision, explainable diagnostics, and generative AI workflows.',
        skills: [
          'Artificial Intelligence',
          'Machine Learning',
          'Explainable AI',
          'Computer Vision',
          'Generative AI',
        ],
      },
      {
        id: 'cat-tools',
        number: '05',
        name: 'Tools & Platforms',
        description:
          'Streamlined version control, collaborative development workflows, and modern cloud deployment pipelines.',
        skills: ['Git', 'GitHub', 'VS Code', 'Vercel'],
      },
    ],
    experiences: [
      {
        id: 'exp-inamigos',
        organization: 'InAmigos Foundation',
        role: 'AI Web Development Intern',
        duration: 'Edit internship duration in Admin Mode',
        type: 'Internship',
        responsibilities: [
          'Responsibilities can be edited directly in Admin Mode.',
        ],
        skillsGained: [
          'Artificial Intelligence',
          'React',
          'Full-Stack Web Development',
          'REST APIs',
        ],
        logoUrl: '',
      },
      {
        id: 'exp-deloitte-sim',
        organization: 'Deloitte (via Forage)',
        role: 'Data Analytics, Cybersecurity & Technology Job Simulations',
        duration: 'March 2026 – May 2026',
        type: 'Virtual Job Simulation',
        responsibilities: [
          'Completed practical tasks across Data Analysis, Forensic Technology, Cybersecurity, Coding, and Software Development.',
        ],
        skillsGained: [
          'Data Analysis',
          'Forensic Technology',
          'Cybersecurity',
          'Development',
        ],
        logoUrl: '',
      },
      {
        id: 'exp-tata-sim',
        organization: 'Tata (via Forage)',
        role: 'Cybersecurity Analyst Job Simulation',
        duration: 'June 2026',
        type: 'Virtual Job Simulation',
        responsibilities: [
          'Completed practical tasks in Identity and Access Management (IAM) fundamentals, IAM strategy assessment, crafting custom IAM solutions, and platform integration.',
        ],
        skillsGained: [
          'Identity & Access Management (IAM)',
          'Strategy Assessment',
          'Platform Integration',
        ],
        logoUrl: '',
      },
    ],
    projects: [
      {
        id: 'proj-mritidhristi',
        number: '01',
        name: 'MRITIDHRISTI – PREVENT • DETECT • PROTECT',
        subtitle: 'AI Healthcare & Diabetic Retinopathy Screening',
        category: 'AI Healthcare',
        shortDescription:
          'An AI-powered diabetic retinopathy screening and prevention solution designed to support early detection, risk assessment and healthcare referral workflows.',
        problemStatement:
          'Diabetic retinopathy often progresses silently without early symptoms, and delayed clinical screening in underserved areas increases the risk of preventable vision loss.',
        solution:
          'MRITIDHRISTI combines AI-assisted retinal image analysis with structured risk assessment and referral workflows to help flag high-risk cases earlier and guide timely ophthalmological follow-up.',
        technologies: [
          'Python',
          'Computer Vision',
          'Explainable AI',
          'React',
          'Node.js',
          'REST APIs',
        ],
        keyFeatures: [
          'Early diabetic retinopathy screening support workflow',
          'Structured patient risk assessment categorization',
          'Explainable diagnostic indicators to aid clinical review',
          'Actionable healthcare referral tracking and prevention guidance',
        ],
        heroVisual:
          '/src/assets/images/project_mritidhristi_3d_1796043880848.jpg',
        screenshots: [],
        githubUrl: '',
        liveDemoUrl: '',
        accentColor: '#38BDF8',
        featured: true,
      },
      {
        id: 'proj-sahakarai',
        number: '02',
        name: 'SahakarAI',
        subtitle: 'Cooperative Intelligence & Forecasting Platform',
        category: 'AI Platform',
        shortDescription:
          'An AI-powered cooperative intelligence platform designed to support demand forecasting, capacity aggregation and intelligent negotiation with human oversight.',
        problemStatement:
          'Fragmented producers and cooperative collectives struggle to forecast fluctuating demand, aggregate collective capacity efficiently, and negotiate fair terms at scale.',
        solution:
          'SahakarAI unites predictive demand forecasting, transparent capacity pooling, and AI-assisted negotiation workflows designed with explicit human-in-the-loop oversight.',
        technologies: [
          'Python',
          'Machine Learning',
          'Generative AI',
          'React',
          'TypeScript',
          'Express',
        ],
        keyFeatures: [
          'Cooperative demand forecasting and trend modeling',
          'Multi-member capacity aggregation dashboard',
          'Intelligent negotiation assistance with human approval gates',
          'Transparent audit trail for collective decision-making',
        ],
        heroVisual:
          '/src/assets/images/project_sahakarai_3d_1796043881758.jpg',
        screenshots: [],
        githubUrl: '',
        liveDemoUrl: '',
        accentColor: '#A855F7',
        featured: true,
      },
      {
        id: 'proj-goldenhour',
        number: '03',
        name: 'GoldenHour AI',
        subtitle: 'Intelligent Emergency Response & Hospital Matching',
        category: 'Emergency AI',
        shortDescription:
          'An intelligent emergency response solution connecting accident detection, emergency coordination and hospital matching.',
        problemStatement:
          'Critical minutes after road accidents are frequently lost due to delayed incident reporting, uncoordinated responder dispatch, and uncertainty around nearby hospital readiness.',
        solution:
          'GoldenHour AI bridges rapid accident detection with streamlined emergency coordination and hospital matching to reduce response friction during the vital golden hour.',
        technologies: [
          'Artificial Intelligence',
          'React',
          'Node.js',
          'Express',
          'REST APIs',
          'Tailwind CSS',
        ],
        keyFeatures: [
          'Rapid accident detection and alert ingestion pipeline',
          'Real-time emergency coordination interface',
          'Intelligent hospital matching based on proximity and care workflow',
          'Structured status handoff for emergency responders',
        ],
        heroVisual:
          '/src/assets/images/project_goldenhour_3d_1796043882955.jpg',
        screenshots: [],
        githubUrl: '',
        liveDemoUrl: '',
        accentColor: '#F97316',
        featured: true,
      },
      {
        id: 'proj-guardianswarm',
        number: '04',
        name: 'GuardianSwarm',
        subtitle: 'AI Agent Security & Browser Interaction Guard',
        category: 'AI Security',
        shortDescription:
          'An AI agent security solution designed to detect and prevent sensitive information leakage and unsafe browser interactions.',
        problemStatement:
          'Autonomous browser-using AI agents can inadvertently expose credentials, PII, or execute unsafe actions when encountering untrusted web content and prompt-injection patterns.',
        solution:
          'GuardianSwarm introduces a protective security layer around agent browser sessions to inspect interactions, flag sensitive data leakage risks, and block unsafe execution paths.',
        technologies: [
          'Artificial Intelligence',
          'Generative AI',
          'TypeScript',
          'Node.js',
          'React',
          'REST APIs',
        ],
        keyFeatures: [
          'Sensitive information leakage detection across agent payloads',
          'Real-time policy checks for browser interaction safety',
          'Swarm-inspired layered verification before critical actions',
          'Clear security alert visibility for developers and users',
        ],
        heroVisual:
          '/src/assets/images/project_guardianswarm_3d_1796043884575.jpg',
        screenshots: [],
        githubUrl: '',
        liveDemoUrl: '',
        accentColor: '#B600A8',
        featured: true,
      },
      {
        id: 'proj-railnav',
        number: '05',
        name: 'RailNav AI',
        subtitle: 'Indoor Railway Station Graph Pathfinding',
        category: 'Graph Algorithms',
        shortDescription:
          'Indoor navigation system for railway stations using graph-based pathfinding (A*/Dijkstra) to compute optimal routes with a live admin demo control centre.',
        problemStatement:
          'Navigating complex multi-platform railway stations is stressful for passengers when platforms, footbridges, and exits change dynamically.',
        solution:
          'Built a graph-based indoor routing engine using A* and Dijkstra algorithms paired with an interactive live admin demo control centre for hackathon presentations.',
        technologies: ['TypeScript', 'Graph Algorithms', 'A* / Dijkstra', 'React'],
        keyFeatures: [
          'Optimal indoor route computation via A* and Dijkstra algorithms',
          'Live admin demo control centre for dynamic navigation scenarios',
        ],
        heroVisual: '',
        screenshots: [],
        githubUrl: '',
        liveDemoUrl: '',
        accentColor: '#94A3B8',
        featured: false,
      },
      {
        id: 'proj-pulsex',
        number: '06',
        name: 'PulseX',
        subtitle: 'AI-Gated Emergency Healthcare Platform',
        category: 'Hackathon Build',
        shortDescription:
          'AI-gated emergency healthcare platform built for the Future AI Global Hackathon using React, Vite, Node.js, and Express.',
        problemStatement:
          'Emergency triage platforms need rapid structured prioritization before connecting patients with care workflows.',
        solution:
          'Developed an AI-gated triage and emergency healthcare web platform with a responsive React + Vite frontend and Express backend.',
        technologies: ['React', 'Node.js', 'Express', 'REST APIs'],
        keyFeatures: [
          'AI-gated emergency triage flow',
          'Full-stack React + Express architecture built for Future AI Global Hackathon',
        ],
        heroVisual: '',
        screenshots: [],
        githubUrl: '',
        liveDemoUrl: '',
        accentColor: '#94A3B8',
        featured: false,
      },
      {
        id: 'proj-skillgap',
        number: '07',
        name: 'Skill Gap Analyzer for Dream Companies',
        subtitle: 'Java OOP Career Readiness Platform',
        category: 'Software Engineering',
        shortDescription:
          'Analyses student skills against company requirements, generating readiness scores, skill-gap reports, and personalised learning roadmaps.',
        problemStatement:
          'Students preparing for technical placements often lack clear visibility into the exact skill gaps between their profile and target engineering roles.',
        solution:
          'Designed an object-oriented Java system that evaluates student proficiencies against company criteria and outputs actionable roadmaps.',
        technologies: ['Java', 'OOP', 'Data Structures'],
        keyFeatures: [
          'Automated readiness evaluation and skill-gap diagnostics',
          'Personalised structured learning roadmap generation',
        ],
        heroVisual: '',
        screenshots: [],
        githubUrl: '',
        liveDemoUrl: '',
        accentColor: '#94A3B8',
        featured: false,
      },
      {
        id: 'proj-nexus',
        number: '08',
        name: 'Nexus Data Catalogue',
        subtitle: 'Collaborative Dataset Organiser',
        category: 'Data Engineering',
        shortDescription:
          'Collaborative Python catalogue for organising, tagging, and searching structured datasets.',
        problemStatement:
          'Teams working across multiple ML and analytics experiments lose time locating and documenting structured datasets.',
        solution:
          'Created a clean Python data catalogue supporting structured metadata tagging and fast search across datasets.',
        technologies: ['Python', 'Data Engineering'],
        keyFeatures: [
          'Structured dataset metadata indexing and tagging',
          'Fast collaborative dataset search',
        ],
        heroVisual: '',
        screenshots: [],
        githubUrl: '',
        liveDemoUrl: '',
        accentColor: '#94A3B8',
        featured: false,
      },
    ],
    achievements: [
      {
        id: 'ach-youthtalk',
        number: '01',
        competition: 'ICT Academy YouthTalk',
        award: '2nd Prize – Chennai Regional Finale',
        ranking: '2nd Place',
        description:
          'Awarded 2nd Prize at the ICT Academy YouthTalk 2026 Chennai Regional Finale for impactful communication and technical vision.',
        year: '2026',
        proofUrl: '',
        featured: true,
      },
      {
        id: 'ach-beyondhack',
        number: '02',
        competition: 'Beyond Hack 2.0',
        award: 'Ranked 9th among the Top 10 Teams',
        ranking: '9th Rank · Team HMM',
        description:
          'Cleared idea screening among 300+ registrations, advancing through Top 80, Top 25, and Top 10 to finish 9th in the final round as Team HMM.',
        year: '2026',
        proofUrl: '',
        featured: true,
      },
      {
        id: 'ach-vishwakarma',
        number: '03',
        competition: 'Vishwakarma Awards',
        award: 'Shortlisted for Stage 3 – Ashoka University Hackathon',
        ranking: 'Stage 3 Shortlist',
        description:
          'Selected and shortlisted to advance to Stage 3 of the prestigious Vishwakarma Awards hosted with Ashoka University Hackathon.',
        year: '2026',
        proofUrl: '',
        featured: true,
      },
      {
        id: 'ach-morrow',
        number: '04',
        competition: 'MORROW 1.0 (Open-Source Hackathon)',
        award: 'Finalist – Top 32 of 1,382 Registrations',
        ranking: 'Finalist · Team CTRL+CODE',
        description:
          'Selected as one of the final 32 teams out of 1,382 registrations in the open-source hackathon by MnM with Unstop and .xyz.',
        year: '2026',
        proofUrl: '',
        featured: false,
      },
      {
        id: 'ach-allindia',
        number: '05',
        competition: 'All India Hackathon',
        award: 'Shortlisted to Top 262 Nationwide',
        ranking: 'Top 262 of 6,566',
        description:
          'Shortlisted among 6,566 participants nationwide, advancing into the top 262 innovators.',
        year: '2026',
        proofUrl: '',
        featured: false,
      },
      {
        id: 'ach-chandigarh',
        number: '06',
        competition: 'Chandigarh University National-Level Technical Hackathon',
        award: 'Ranked Among Top 300 Nationwide',
        ranking: 'Top 300 · Round 2',
        description:
          'Ranked among the top 300 teams nationwide and advanced to Round 2 of the national-level technical hackathon.',
        year: '2026',
        proofUrl: '',
        featured: false,
      },
    ],
    certificates: [
      {
        id: 'cert-nptel-eh',
        title: 'Ethical Hacking',
        organization: 'NPTEL – Indian Institute of Technology Kharagpur',
        recipientName: 'V SHWETHA',
        issueDate: 'Jul–Oct 2026',
        sortDate: '2026-10-28',
        credentialId: 'NPTEL26CS157S784901132',
        verificationUrl: '',
        category: 'Cloud & Technology',
        fileUrl: '/assets/aistudio/NOC26CS157S784901132_9f8c4e64.pdf',
        fileName: 'NOC26CS157S784901132_9f8c4e64.pdf',
        fileType: 'pdf',
        highlights: 'Elite Certification · 65% Consolidated Score · 12-week course (4 credits)',
        extractionMethod: 'verified-upload',
        createdAt: '2026-10-28T00:00:00.000Z',
      },
      {
        id: 'cert-tata-cyber',
        title: 'Cybersecurity Analyst Job Simulation',
        organization: 'Tata (via Forage)',
        recipientName: 'SHWETHA V',
        issueDate: 'June 10, 2026',
        sortDate: '2026-06-10',
        credentialId: 'dbGYNAp8dJYe3XbmH',
        verificationUrl: '',
        category: 'Internships',
        fileUrl: '/assets/aistudio/CYBER_SECURITY_ANALYST_161f3bea.pdf',
        fileName: 'CYBER_SECURITY_ANALYST_161f3bea.pdf',
        fileType: 'pdf',
        highlights: 'IAM Fundamentals · IAM Strategy Assessment · Custom IAM Solutions · Platform Integration',
        extractionMethod: 'verified-upload',
        createdAt: '2026-06-10T00:00:00.000Z',
      },
      {
        id: 'cert-cisco-py2',
        title: 'Python Essentials 2',
        organization: 'Cisco Networking Academy & Python Institute (CIT)',
        recipientName: 'SHWETHA V CSE',
        issueDate: '29 May 2026',
        sortDate: '2026-05-29',
        credentialId: '58ae6cb5-c2df-421a-b08c-055ab02a0c96',
        verificationUrl: '',
        category: 'Programming & Software Development',
        fileUrl:
          '/assets/aistudio/Python_Essentials_2_certificate_shwethav-cse2025-citchennai-net_58ae6cb5-c2df-421a-b08c-055ab02a0c96_f814d5a1.pdf',
        fileName: 'Python_Essentials_2_certificate.pdf',
        fileType: 'pdf',
        highlights: 'Offered by Chennai Institute of Technology via Cisco Networking Academy',
        extractionMethod: 'verified-upload',
        createdAt: '2026-05-29T00:00:00.000Z',
      },
      {
        id: 'cert-cisco-py1',
        title: 'Python Essentials 1',
        organization: 'Cisco Networking Academy & Python Institute (CIT)',
        recipientName: 'SHWETHA V CSE',
        issueDate: '27 May 2026',
        sortDate: '2026-05-27',
        credentialId: '1af42f59-5c4d-4136-9355-a71fe49baa2d',
        verificationUrl: '',
        category: 'Programming & Software Development',
        fileUrl:
          '/assets/aistudio/Python_Essentials_1_certificate_shwethav-cse2025-citchennai-net_1af42f59-5c4d-4136-9355-a71fe49baa2d_603dccd9.pdf',
        fileName: 'Python_Essentials_1_certificate.pdf',
        fileType: 'pdf',
        highlights: 'Offered by Chennai Institute of Technology via Cisco Networking Academy',
        extractionMethod: 'verified-upload',
        createdAt: '2026-05-27T00:00:00.000Z',
      },
      {
        id: 'cert-deloitte-tech',
        title: 'Technology Job Simulation',
        organization: 'Deloitte (via Forage)',
        recipientName: 'SHWETHA V',
        issueDate: 'May 18, 2026',
        sortDate: '2026-05-18',
        credentialId: 'ToHeKdfHvByQBJnAS',
        verificationUrl: '',
        category: 'Internships',
        fileUrl: '/assets/aistudio/Deloitte_technology_certificate_ac5dc03c.pdf',
        fileName: 'Deloitte_technology_certificate_ac5dc03c.pdf',
        fileType: 'pdf',
        highlights: 'Practical Tasks: Coding & Software Development (Mar–May 2026)',
        extractionMethod: 'verified-upload',
        createdAt: '2026-05-18T00:00:00.000Z',
      },
      {
        id: 'cert-deloitte-cyber',
        title: 'Cyber Job Simulation',
        organization: 'Deloitte (via Forage)',
        recipientName: 'SHWETHA V',
        issueDate: 'May 14, 2026',
        sortDate: '2026-05-14',
        credentialId: 'oTcduji4KCqWXmPT5',
        verificationUrl: '',
        category: 'Internships',
        fileUrl: '/assets/aistudio/Deloitte_cyber_certificate_c1a73a26.pdf',
        fileName: 'Deloitte_cyber_certificate_c1a73a26.pdf',
        fileType: 'pdf',
        highlights: 'Practical Tasks: Cyber Security (Mar–May 2026)',
        extractionMethod: 'verified-upload',
        createdAt: '2026-05-14T00:00:00.000Z',
      },
      {
        id: 'cert-deloitte-data',
        title: 'Data Analytics Job Simulation',
        organization: 'Deloitte (via Forage)',
        recipientName: 'SHWETHA V',
        issueDate: 'May 13, 2026',
        sortDate: '2026-05-13',
        credentialId: 'qkhX6Hfrqb6k2BMzS',
        verificationUrl: '',
        category: 'Internships',
        fileUrl: '/assets/aistudio/Deloitte_data_analysis_certificate_03e9778b.pdf',
        fileName: 'Deloitte_data_analysis_certificate_03e9778b.pdf',
        fileType: 'pdf',
        highlights: 'Practical Tasks: Data Analysis & Forensic Technology (Mar–May 2026)',
        extractionMethod: 'verified-upload',
        createdAt: '2026-05-13T00:00:00.000Z',
      },
      {
        id: 'cert-nptel-dsa',
        title: 'Programming, Data Structures and Algorithms Using Python',
        organization: 'NPTEL – Indian Institute of Technology Madras',
        recipientName: 'V SHWETHA',
        issueDate: 'Jan–Mar 2026',
        sortDate: '2026-03-28',
        credentialId: 'NPTEL26CS79S353407341',
        verificationUrl: '',
        category: 'Programming & Software Development',
        fileUrl:
          '/assets/aistudio/nptel-_programming_data_structures_and_algorithm_8527c394.pdf',
        fileName: 'nptel-_programming_data_structures_and_algorithm_8527c394.pdf',
        fileType: 'pdf',
        highlights: '25/25 Online Assignments · 57% Consolidated Score · 8-week course (3 credits)',
        extractionMethod: 'verified-upload',
        createdAt: '2026-03-28T00:00:00.000Z',
      },
      {
        id: 'cert-nptel-genai',
        title: 'Programming with Generative AI',
        organization: 'NPTEL – Indian Institute of Science Bangalore',
        recipientName: 'SHWETHA V',
        issueDate: 'Aug–Oct 2025',
        sortDate: '2025-10-28',
        credentialId: 'NPTEL25CS137S953908325',
        verificationUrl: '',
        category: 'Artificial Intelligence & Machine Learning',
        fileUrl: '/assets/aistudio/Programming_with_Generative_AI_22cb1f47.pdf',
        fileName: 'Programming_with_Generative_AI_22cb1f47.pdf',
        fileType: 'pdf',
        highlights: '52% Consolidated Score · 8-week course (2 or 3 credits)',
        extractionMethod: 'verified-upload',
        createdAt: '2025-10-28T00:00:00.000Z',
      },
      {
        id: 'cert-nptel-pds',
        title: 'Python for Data Science',
        organization: 'NPTEL – Indian Institute of Technology Madras',
        recipientName: 'SHWETHA V',
        issueDate: 'Jul–Aug 2025',
        sortDate: '2025-08-28',
        credentialId: 'NPTEL25CS104S333207989',
        verificationUrl: '',
        category: 'Artificial Intelligence & Machine Learning',
        fileUrl: '/assets/aistudio/Python_for_Data_Science_a75b393b.pdf',
        fileName: 'Python_for_Data_Science_a75b393b.pdf',
        fileType: 'pdf',
        highlights: 'Elite · Top 5% Topper · 80% Consolidated Score · 4-week course',
        extractionMethod: 'verified-upload',
        createdAt: '2025-08-28T00:00:00.000Z',
      },
    ],
    resume: {
      fileUrl: '/assets/aistudio/SHWETHA_V_Resume_details_372fcfd1.pdf',
      fileName: 'SHWETHA_V_Resume.pdf',
      updatedAt: '2026-11-30T00:00:00.000Z',
    },
    contact: {
      email: 'shwetha16112007@gmail.com',
      academicEmail: 'shwethav.cse2025@citchennai.net',
      linkedin: 'https://www.linkedin.com/in/shwetha-v-6a0b95414',
      github: 'https://github.com/vipshwetha2007-design',
      location: 'Chennai, India',
      footerTagline: 'AI Developer | Full-Stack Developer | Innovator',
      footerNote: 'Chennai Institute of Technology · Computer Science & Engineering',
    },
    marqueeImages: {},
  };
}

function atomicWriteJson(filePath: string, data: unknown): void {
  ensureDataDirs();
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function readPortfolioData(): PortfolioData {
  ensureDataDirs();
  const defaults = createInitialPortfolioData();
  if (!fs.existsSync(PORTFOLIO_DB_PATH)) {
    atomicWriteJson(PORTFOLIO_DB_PATH, defaults);
    return defaults;
  }
  try {
    const raw = fs.readFileSync(PORTFOLIO_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      ...defaults,
      ...parsed,
      hero: { ...defaults.hero, ...(parsed.hero || {}) },
      about: { ...defaults.about, ...(parsed.about || {}) },
      contact: { ...defaults.contact, ...(parsed.contact || {}) },
      resume: { ...defaults.resume, ...(parsed.resume || {}) },
      marqueeImages: { ...(defaults.marqueeImages || {}), ...(parsed.marqueeImages || {}) },
    };
  } catch {
    atomicWriteJson(PORTFOLIO_DB_PATH, defaults);
    return defaults;
  }
}

export function writePortfolioData(data: PortfolioData): void {
  atomicWriteJson(PORTFOLIO_DB_PATH, data);
}

export function readContactSubmissions(): ContactSubmission[] {
  ensureDataDirs();
  if (!fs.existsSync(MESSAGES_DB_PATH)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(MESSAGES_DB_PATH, 'utf8');
    return JSON.parse(raw) as ContactSubmission[];
  } catch {
    return [];
  }
}

export function appendContactSubmission(
  submission: ContactSubmission,
): ContactSubmission[] {
  const existing = readContactSubmissions();
  const updated = [submission, ...existing].slice(0, 200);
  atomicWriteJson(MESSAGES_DB_PATH, updated);
  return updated;
}
