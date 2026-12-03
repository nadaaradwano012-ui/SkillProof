export const RECRUITER_UPDATED_EVENT = 'skillproof-recruiter-updated'

const KEYS = {
  JOBS: 'skillproof-company-jobs',
  CANDIDATES: 'skillproof-company-candidates',
  COMPANY: 'skillproof-company-profile',
  TEAM: 'skillproof-company-team',
  ROADMAP: 'skillproof-roadmap-tasks',
}

const DEFAULT_INTERNSHIPS = [
  {
    id: 'vercel-frontend',
    company: 'Vercel Ecosystems',
    shortCompany: 'Vercel',
    title: 'Frontend Engineering Intern',
    match: 80,
    covered: '4 of 5 Core Skills',
    readiness: 'Very High Readiness',
    location: 'Remote (US)',
    locationDetail: 'Remote (US/Global)',
    mode: 'Remote',
    term: 'Full-time Summer 2025',
    deadline: 'April 15, 2025',
    deadlineShort: 'April 15, 2025 (18 days left)',
    pay: '$48 – $54 / hr',
    reqId: 'VER-25-FE92',
    posted: 'Posted 3d ago',
    skills: ['React', 'JavaScript', 'HTML5 / CSS3', 'Git Versioning', 'Next.js SSR'],
    requiredSkills: [
      { name: 'HTML5 & Semantic Web', detail: 'Semantic elements, ARIA landmarks, SEO metadata, and web accessibility standards (a11y).', verified: true },
      { name: 'CSS3 & Modern Layouts', detail: 'Flexbox, CSS Grid, container queries, custom properties, and responsive layout architectures.', verified: true },
      { name: 'JavaScript (ES6+)', detail: 'Asynchronous programming (Promises, async/await), event loop mechanics, closures, and DOM manipulation.', verified: true },
      { name: 'React Framework', detail: 'Component lifecycle, hooks (useState, useEffect, useMemo), state lifting, and component composition.', verified: false },
      { name: 'Git & Distributed Workflow', detail: 'Git branching patterns, interactive rebasing, merge conflict resolution, and structured PR descriptions.', verified: true },
    ],
    preferredSkills: ['TypeScript (Generics & Utility Types)', 'Next.js App Router & Server Components', 'Tailwind CSS', 'Jest & Playwright Integration Testing'],
    description: 'Join the Next.js and Vercel design system engineering team for a 12-week immersive internship.',
    responsibilities: [
      'Architect and maintain reusable UI components using React, CSS Modules, and Tailwind.',
      'Write unit, integration, and visual regression tests with Playwright and Jest.',
    ],
  },
  {
    id: 'stripe-fullstack',
    company: 'Stripe • FinTech Labs',
    shortCompany: 'Stripe',
    title: 'Junior Full-Stack Intern',
    match: 85,
    covered: '5 of 7 Skills',
    readiness: 'Exceptional Fit',
    location: 'San Francisco, CA (Hybrid)',
    locationDetail: 'San Francisco, CA (Hybrid)',
    mode: 'Hybrid',
    term: 'Summer 2025',
    deadline: 'May 1, 2025',
    deadlineShort: 'Deadline: May 1, 2025',
    pay: '$46 – $52 / hr',
    reqId: 'STR-25-FS41',
    posted: 'Posted 5d ago',
    skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Stripe API'],
    requiredSkills: [
      { name: 'React.js', detail: 'Component architecture, hooks, and state management.', verified: true },
      { name: 'TypeScript', detail: 'Strict mode, generics, and utility types.', verified: true },
      { name: 'Node.js', detail: 'REST APIs, Express, and server-side patterns.', verified: true },
      { name: 'PostgreSQL', detail: 'Relational schema design and SQL optimisation.', verified: true },
      { name: 'Git / GitHub', detail: 'Branching, pull requests, and code review.', verified: true },
    ],
    preferredSkills: ['Redis Caching', 'CI/CD Pipelines', 'Stripe API'],
    description: 'Build production payment flows with the Stripe FinTech Labs team across React, Node.js, and PostgreSQL.',
    responsibilities: [
      'Build and test full-stack payment features in React and Node.js.',
      'Design PostgreSQL schemas and optimise queries for high-throughput flows.',
    ],
  },
  {
    id: 'datadog-cloud',
    company: 'Datadog',
    shortCompany: 'Datadog',
    title: 'Cloud & Distributed Systems Intern',
    match: 75,
    covered: '3 of 4 Core Skills',
    readiness: 'Solid Alignment',
    location: 'Seattle, WA (On-site)',
    locationDetail: 'Seattle, WA (On-site)',
    mode: 'On-site',
    term: 'Summer 2025',
    deadline: 'Rolling Admissions',
    deadlineShort: 'Rolling Admissions',
    pay: '$44 – $50 / hr',
    reqId: 'DDG-25-CD18',
    posted: 'Posted 1w ago',
    skills: ['Linux Internals', 'Distributed Systems', 'Docker', 'Go (Golang)', 'gRPC Microservices'],
    requiredSkills: [
      { name: 'Linux Internals', detail: 'Processes, networking, and system observability.', verified: true },
      { name: 'Distributed Systems', detail: 'Consensus, replication, and fault tolerance.', verified: true },
      { name: 'Docker', detail: 'Containerisation and compose workflows.', verified: true },
      { name: 'Go (Golang)', detail: 'Concurrent services and gRPC microservices.', verified: false },
    ],
    preferredSkills: ['Kubernetes', 'gRPC Microservices', 'Observability'],
    description: 'Join the Datadog platform team to build observability systems behind large-scale distributed infrastructure.',
    responsibilities: [
      'Build Go microservices for ingestion and query paths.',
      'Improve container and deployment workflows with Docker.',
    ],
  },
  {
    id: 'spotify-data',
    company: 'Spotify Labs',
    shortCompany: 'Spotify',
    title: 'Data Infrastructure Intern',
    match: 60,
    covered: '2 of 4 Core Skills',
    readiness: 'Skill Bridge Available',
    location: 'New York, NY (Hybrid)',
    locationDetail: 'New York, NY (Hybrid)',
    mode: 'Hybrid',
    term: 'Fall 2025 Co-op',
    deadline: 'May 20, 2025',
    deadlineShort: 'Deadline: May 20, 2025',
    pay: '$42 – $48 / hr',
    reqId: 'SPO-25-DI07',
    posted: 'Posted 2w ago',
    skills: ['Python (Data Structures)', 'SQL & Relational Schema', 'Docker', 'Apache Kafka'],
    requiredSkills: [
      { name: 'Python (Data Structures)', detail: 'Data structures, algorithms, and scripting.', verified: true },
      { name: 'SQL & Relational Schema', detail: 'Schema design and analytical queries.', verified: true },
      { name: 'Docker', detail: 'Containerised data jobs and local environments.', verified: false },
      { name: 'Apache Kafka', detail: 'Streaming pipelines and event-driven design.', verified: false },
    ],
    preferredSkills: ['Apache Spark', 'Airflow', 'dbt'],
    description: 'Help Spotify Labs build the data pipelines behind music discovery using Python, SQL, and streaming systems.',
    responsibilities: [
      'Build and test Python data pipelines and SQL models.',
      'Improve data quality checks and pipeline observability.',
    ],
  },
]

const SEED_COMPANY = {
  name: 'Vercel Ecosystems',
  tagline: 'Build and deploy the modern Web with verified engineering talent.',
  industry: 'Cloud Infrastructure & Developer Tools',
  website: 'https://vercel.com',
  location: 'San Francisco, CA · Remote-First',
  verified: true,
  ferpaCompliant: true,
}

const SEED_TEAM = [
  { id: 'tm-1', name: 'Nadia Mansour', email: 'nadia.mansour@vercel-demo.io', role: 'Company Admin', status: 'Active', activeRoles: 4 },
  { id: 'tm-2', name: 'Karim El-Sayed', email: 'karim.recruiter@vercel-demo.io', role: 'Recruiter', status: 'Active', activeRoles: 2 },
  { id: 'tm-3', name: 'Hannah Brooks', email: 'hannah.talent@vercel-demo.io', role: 'Recruiter', status: 'Invited', activeRoles: 1 },
]

const SEED_CANDIDATES = [
  {
    id: 'cand-maya',
    name: 'Maya Lin',
    email: 'maya.lin@cs.edu',
    university: 'UC Berkeley',
    major: 'B.S. Computer Science',
    graduationYear: '2025',
    roleId: 'vercel-frontend',
    roleTitle: 'Frontend Engineering Intern',
    company: 'Vercel Ecosystems',
    match: 80,
    stage: 'Shortlisted',
    appliedAt: '2 days ago',
    githubHandle: 'github.com/mayalin-dev',
    verifiedSkills: [
      { name: 'HTML5 & Semantic Web', source: 'Coursework: CS160 Web Architecture (Grade: A)', verifiedAt: 'Verified' },
      { name: 'CSS3 & Modern Layouts', source: 'GitHub Repo: responsive-grid-ui (18 commits)', verifiedAt: 'Verified' },
      { name: 'JavaScript (ES6+)', source: 'GitHub Repo: async-task-runner + Unit Tests', verifiedAt: 'Verified' },
      { name: 'Git & Distributed Workflow', source: 'GitHub PRs & Branch History Audit', verifiedAt: 'Verified' },
    ],
    missingSkills: ['React Framework'],
    notes: 'Strong fundamentals and clean Git history. Currently completing React hooks capstone module.',
  },
  {
    id: 'cand-omar',
    name: 'Omar Hassan',
    email: 'omar.hassan@eng.edu.eg',
    university: 'Cairo University',
    major: 'Computer & Systems Engineering',
    graduationYear: '2026',
    roleId: 'vercel-frontend',
    roleTitle: 'Frontend Engineering Intern',
    company: 'Vercel Ecosystems',
    match: 92,
    stage: 'Interview',
    appliedAt: '4 days ago',
    githubHandle: 'github.com/omarhassan-fe',
    verifiedSkills: [
      { name: 'HTML5 & Semantic Web', source: 'W3C Accessibility Audit Project', verifiedAt: 'Verified' },
      { name: 'CSS3 & Modern Layouts', source: 'GitHub Repo: design-tokens-kit', verifiedAt: 'Verified' },
      { name: 'JavaScript (ES6+)', source: 'Coursework: SWE302 + JS Algorithms', verifiedAt: 'Verified' },
      { name: 'React Framework', source: 'GitHub Repo: khatwa-career-platform (42 commits)', verifiedAt: 'Verified' },
      { name: 'Git & Distributed Workflow', source: 'Open-Source Contributor (6 merged PRs)', verifiedAt: 'Verified' },
    ],
    missingSkills: [],
    notes: '100% core skill coverage. Scheduled technical UI architecture interview for Thursday.',
  },
  {
    id: 'cand-sara',
    name: 'Sara El-Masry',
    email: 'sara.masry@aui.edu',
    university: 'American University in Cairo',
    major: 'Data Science & AI',
    graduationYear: '2026',
    roleId: 'stripe-fullstack',
    roleTitle: 'Junior Full-Stack Intern',
    company: 'Stripe • FinTech Labs',
    match: 85,
    stage: 'New',
    appliedAt: '1 day ago',
    githubHandle: 'github.com/sara-builds',
    verifiedSkills: [
      { name: 'React.js', source: 'GitHub Repo: fintech-analytics-dash', verifiedAt: 'Verified' },
      { name: 'TypeScript', source: 'GitHub Repo: typed-api-client', verifiedAt: 'Verified' },
      { name: 'Node.js', source: 'Coursework: Backend Engineering Lab', verifiedAt: 'Verified' },
      { name: 'PostgreSQL', source: 'GitHub Repo: ledger-schema-migrations', verifiedAt: 'Verified' },
    ],
    missingSkills: ['Stripe API'],
    notes: 'Strong backend + TypeScript foundation.',
  },
  {
    id: 'cand-liam',
    name: 'Liam Chen',
    email: 'lchen@gatech.edu',
    university: 'Georgia Tech',
    major: 'Computer Science',
    graduationYear: '2025',
    roleId: 'datadog-cloud',
    roleTitle: 'Cloud & Distributed Systems Intern',
    company: 'Datadog',
    match: 88,
    stage: 'Offer',
    appliedAt: '1 week ago',
    githubHandle: 'github.com/liamchen-sys',
    verifiedSkills: [
      { name: 'Linux Internals', source: 'Coursework: CS3210 Operating Systems', verifiedAt: 'Verified' },
      { name: 'Distributed Systems', source: 'GitHub Repo: raft-consensus-go', verifiedAt: 'Verified' },
      { name: 'Docker', source: 'GitHub Repo: multi-stage-telemetry', verifiedAt: 'Verified' },
      { name: 'Go (Golang)', source: 'GitHub Repo: grpc-metrics-collector', verifiedAt: 'Verified' },
    ],
    missingSkills: [],
    notes: 'Passed final systems round. Offer letter extended.',
  },
]

const SEED_ROADMAP_TASKS = [
  {
    id: 'seed-1',
    title: 'Redis Caching & Key Store',
    detail: 'Week 1 · Core skills · 45 min left · Target: Stripe Full-Stack Intern (+11% boost)',
    sprint: 'Sprint #3',
    done: true,
    isCustom: false,
  },
  {
    id: 'seed-2',
    title: 'GitHub Actions CI/CD Script',
    detail: 'Week 2 · Portfolio · Est. 1.5 hrs · Deploy an automated unit testing pipeline',
    sprint: 'Sprint #3',
    done: false,
    isCustom: false,
  },
  {
    id: 'seed-3',
    title: 'Re-Score & Automatic Verification',
    detail: 'Week 3 · Job readiness · Auto-generate recruiter verification badge once tasks pass',
    sprint: 'Sprint #3',
    done: false,
    isCustom: false,
  },
]

function notify() {
  window.dispatchEvent(new Event(RECRUITER_UPDATED_EVENT))
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function getCompanyJobs() {
  const saved = readJson(KEYS.JOBS, null)
  if (saved) return saved
  const initial = DEFAULT_INTERNSHIPS.map((item) => ({
    ...item,
    status: 'Active',
    applicantsCount: SEED_CANDIDATES.filter((c) => c.roleId === item.id).length || 3,
  }))
  localStorage.setItem(KEYS.JOBS, JSON.stringify(initial))
  return initial
}

export function saveCompanyJobs(jobs) {
  localStorage.setItem(KEYS.JOBS, JSON.stringify(jobs))
  notify()
}

export function getCandidates() {
  const saved = readJson(KEYS.CANDIDATES, null)
  if (saved) return saved
  localStorage.setItem(KEYS.CANDIDATES, JSON.stringify(SEED_CANDIDATES))
  return SEED_CANDIDATES
}

export function updateCandidateStage(candidateId, stage, notes) {
  const list = getCandidates().map((cand) =>
    cand.id === candidateId
      ? { ...cand, stage, ...(notes !== undefined ? { notes } : {}) }
      : cand
  )
  localStorage.setItem(KEYS.CANDIDATES, JSON.stringify(list))
  notify()
  return list
}

export function submitStudentApplication({ user, internship, matchPercent, matchedSkills, missingSkills }) {
  const list = getCandidates()
  const studentEmail = user?.email || 'student@skillproof.edu'
  const studentName = user?.user_metadata?.full_name || studentEmail.split('@')[0] || 'Student Applicant'
  const existingIndex = list.findIndex(
    (c) => c.roleId === internship.id && c.email.toLowerCase() === studentEmail.toLowerCase()
  )

  const reqList = internship.requiredSkills || []
  const verifiedList = (matchedSkills || reqList.filter((s) => s.verified).map((s) => s.name)).map((name) => ({
    name,
    source: 'Verified via SkillProof Profile & GitHub Audit',
    verifiedAt: 'Verified',
  }))
  const missingList =
    missingSkills || reqList.filter((s) => !s.verified).map((s) => s.name)
  const score =
    typeof matchPercent === 'number'
      ? matchPercent
      : reqList.length
      ? Math.round((verifiedList.length / reqList.length) * 100)
      : internship.match || 80

  const record = {
    id: existingIndex >= 0 ? list[existingIndex].id : `cand-${Date.now()}`,
    name: studentName,
    email: studentEmail,
    university: user?.user_metadata?.university || 'Computer Science & AI University',
    major: user?.user_metadata?.major || 'Computer Science',
    graduationYear: user?.user_metadata?.graduation_year || '2026',
    roleId: internship.id,
    roleTitle: internship.title,
    company: internship.company,
    match: score,
    stage: existingIndex >= 0 ? list[existingIndex].stage : 'New',
    appliedAt: 'Just now',
    githubHandle: `github.com/${studentEmail.split('@')[0].replace(/[^a-z0-9-]/gi, '')}`,
    verifiedSkills: verifiedList,
    missingSkills: missingList,
    notes:
      existingIndex >= 0
        ? list[existingIndex].notes
        : 'Submitted via SkillProof Verified Fast-Track.',
    isStudentSubmission: true,
  }

  const next =
    existingIndex >= 0
      ? list.map((item, idx) => (idx === existingIndex ? record : item))
      : [record, ...list]

  localStorage.setItem(KEYS.CANDIDATES, JSON.stringify(next))
  notify()
  return record
}

export function getRoadmapTasks() {
  const saved = readJson(KEYS.ROADMAP, null)
  if (saved) return saved
  localStorage.setItem(KEYS.ROADMAP, JSON.stringify(SEED_ROADMAP_TASKS))
  return SEED_ROADMAP_TASKS
}

export function saveRoadmapTasks(tasks) {
  localStorage.setItem(KEYS.ROADMAP, JSON.stringify(tasks))
  notify()
}

export function addSkillsToRoadmap(entries) {
  const current = getRoadmapTasks()
  let updated = [...current]
  entries.forEach(({ skill, roleTitle, company }) => {
    const cleanSkill = String(skill || '').trim()
    if (!cleanSkill) return
    const exists = updated.some(
      (t) =>
        t.skillName?.toLowerCase() === cleanSkill.toLowerCase() &&
        t.roleTitle === roleTitle
    )
    if (!exists) {
      updated = [
        {
          id: `gap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          skillName: cleanSkill,
          roleTitle: roleTitle || 'Target Internship',
          title: `${cleanSkill} — Practical Sprint & Verification`,
          detail: `Target: ${roleTitle || 'Internship'}${company ? ` (${company})` : ''} · Build a verified mini-project or link GitHub evidence to close this skill gap`,
          sprint: 'Skill Gap',
          done: false,
          isCustom: true,
        },
        ...updated,
      ]
    }
  })
  saveRoadmapTasks(updated)
  return updated
}

export function getCompanyProfile() {
  return readJson(KEYS.COMPANY, SEED_COMPANY)
}

export function saveCompanyProfile(profile) {
  localStorage.setItem(KEYS.COMPANY, JSON.stringify(profile))
  notify()
}

export function getTeamMembers() {
  return readJson(KEYS.TEAM, SEED_TEAM)
}

export function saveTeamMembers(members) {
  localStorage.setItem(KEYS.TEAM, JSON.stringify(members))
  notify()
}