import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, BarChart3, Building2, CheckCircle2, Cloud, Code2, GraduationCap, Hourglass, Info, Palette, Route, Star, Terminal } from 'lucide-react'
import { MatchRing } from '../components/common/skillproof-ui'

const steps = [
  { n: '01', Icon: Code2, title: 'Prove What You Know', text: 'Add coursework transcripts, GitHub repositories, and capstone project evidence beyond standard buzzword resumes. We parse code commits and syllabi for proof.', tag: 'GitHub / GitLab Evidence Parser', tagDetail: '34 commits analyzed • Validated' },
  { n: '02', Icon: BarChart3, title: 'Analyze The Exact Gap', text: 'Compare your verified skills directly against verified company internship specifications. View transparent match scores and know precisely why you qualify.', tag: 'Deterministic Match Algorithm', tagDetail: 'No black-box rejections • Explainable' },
  { n: '03', Icon: CheckCircle2, title: 'Close Gaps with Action Roadmaps', text: 'Receive step-by-step curated learning tasks and mini-projects to reach 100% readiness before you submit your application to recruiters.', tag: 'Customized Study Sprints', tagDetail: 'Bridge missing gaps in 2-3 weeks' },
]

const blueprints = [
  { match: 89, Icon: BarChart3, title: 'Data Science & ML Intern', company: 'Quantum BioHealth • Boston, MA (Hybrid)', text: 'Apply predictive transformer models to biological sequence analysis pipelines.', matched: ['PyTorch', 'Pandas', 'SQL'], gap: 'Ray Distributed', pay: '$48 / hr • 12 Weeks' },
  { match: 78, Icon: Palette, title: 'UX Engineering Intern', company: 'Loomis Creative Systems • New York, NY', text: 'Bridge Figma tokens to Tailwind design systems with micro-animations and WCAG accessibility.', matched: ['Figma', 'CSS / Tailwind', 'WCAG 2.1'], gap: 'Storybook.js', pay: '$42 / hr • 10 Weeks' },
  { match: 92, Icon: Cloud, title: 'Cloud & DevOps Intern', company: 'Nexus Infrastructure • Seattle, WA (Remote)', text: 'Build infrastructure-as-code deployment pipelines with multi-region Kubernetes orchestrations.', matched: ['Docker', 'Linux Bash', 'GitHub CI/CD', 'AWS IAM'], gap: null, pay: '$52 / hr • 14 Weeks' },
]

const testimonials = [
  { quote: 'Before SkillProof, I sent over 120 resumes into black holes with zero feedback. SkillProof showed me my exact gap for FinTech roles was GraphQL. I completed the 2-week learning roadmap, verified the project, and received an offer within 18 days.', name: 'Maya Rodriguez', role: 'Software Engineering Intern • Carnegie Mellon ’26' },
  { quote: 'Campus recruiting without verified proof is a massive gamble. SkillProof lets us skip resume exaggeration entirely. We only review candidates whose coursework and code repositories objectively prove they can handle our stack on Day 1.', name: 'David Chen', role: 'Head of University Talent • Stratum Cloud Solutions' },
]

export default function LandingPage() {
  const [stakeholder, setStakeholder] = useState('students')
  return <div className="min-h-screen bg-[#faf8ff] text-[#131b2e]">
    <header className="sticky top-0 z-20 border-b border-[#e2e8f0] bg-[#faf8ff]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/welcome" className="flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4f46e5] text-white shadow-md"><GraduationCap size={20} /></span><span className="text-xl font-extrabold tracking-tight">SkillProof</span></Link>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-[#464555] md:flex">
          <a href="#how-it-works">How It Works</a><a href="#stakeholders">For Students</a><a href="#stakeholders">For Recruiters</a><Link to="/student/internships">Explore Internships</Link>
        </nav>
        <nav className="flex items-center gap-2">
          <Link to="/login" className="rounded-lg px-4 py-2.5 text-sm font-bold text-[#131b2e]">Sign In</Link>
          <Link to="/register" className="sp-btn-primary px-4 py-2.5 text-sm">Get Started</Link>
        </nav>
      </div>
    </header>

    <main>
      {/* Hero */}
      <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#c3c0ff] bg-[#e2dfff] px-3 py-1.5 text-xs font-bold text-[#3323cc]"><span className="h-2 w-2 rounded-full bg-[#10b981]" />Skill Verification Engine 3.2 Live</span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[3rem] lg:leading-[3.5rem]">Know your skills. Identify the gaps. Build your internship readiness.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#464555]">The transparent skill gap matcher connecting university students, recruiters, and companies through verified projects, explainable readiness scores, and targeted learning roadmaps.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="sp-btn-primary px-5 py-3.5 text-sm">Find Your Skill Matches <ArrowRight size={17} /></Link>
            <Link to="/login" className="sp-btn-secondary px-5 py-3.5 text-sm">For Recruiters &amp; Companies</Link>
          </div>
          <div className="mt-10">
            <p className="text-xs font-semibold text-[#777587]">Trusted by students and leading internship programs across <strong className="text-[#131b2e]">45+ universities</strong></p>
            <div className="mt-3 flex flex-wrap items-center gap-3">{['MIT', 'STAN', 'BERK', 'CMU'].map(name => <span key={name} className="rounded-lg border border-[#e2e8f0] bg-white px-4 py-2 text-sm font-extrabold tracking-wider text-[#464555] shadow-sm">{name}</span>)}</div>
          </div>
        </div>
        {/* Preview card — Frontend Engineer Intern, 82% */}
        <article className="sp-card sp-card-hover p-6 shadow-sm sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><Terminal size={20} className="shrink-0" /></span><div className="min-w-0"><h2 className="font-bold leading-tight">Frontend Engineer Intern</h2><p className="mt-0.5 text-xs text-[#464555]">FinTech Innovations • Summer 2025 • Remote</p></div></div>
            <MatchRing value={82} size={84} stroke={6} />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#464555]">Calculated Match Affinity</p>
          <p className="mt-1 text-sm font-bold text-[#005338]">Strong Match</p>
          <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-[#464555]"><BadgeCheck size={16} className="mt-0.5 shrink-0 text-[#10b981]" /><span>Verified via 3 GitHub repos &amp; CS320 Coursework</span></p>
          <div className="mt-5">
            <p className="flex items-center gap-2 text-sm font-bold"><CheckCircle2 size={16} className="text-[#10b981]" />Verified Matched Skills (4) <span className="ml-auto text-xs font-semibold text-[#065f46]">100% Verified</span></p>
            <div className="mt-2 flex flex-wrap gap-2">{['React 18', 'TypeScript', 'REST APIs', 'Git Workflows'].map(s => <span key={s} className="chip chip-matched">{s}</span>)}</div>
          </div>
          <div className="mt-4">
            <p className="flex items-center gap-2 text-sm font-bold"><Info size={16} className="shrink-0 text-[#f59e0b]" />Identified Gap Skills (2) <span className="ml-auto text-xs font-semibold text-[#92400e]">Recommended</span></p>
            <div className="mt-2 flex flex-wrap gap-2">{['GraphQL Client', 'Jest Unit Testing'].map(s => <span key={s} className="chip chip-progress">{s}</span>)}</div>
          </div>
          <div className="mt-5 rounded-xl bg-[#f2f3ff] p-4">
            <p className="flex items-center gap-2 text-sm font-bold"><Route size={16} className="shrink-0 text-[#3525cd]" />Generate 3-Week Action Roadmap</p>
            <p className="mt-1 text-xs text-[#464555]">Target: GraphQL &amp; Jest in 14 days <span className="font-bold text-[#005338]">+18% Affinity Boost</span></p>
            <ol className="mt-3 space-y-1.5 text-xs leading-5 text-[#464555]"><li><strong className="text-[#131b2e]">1</strong> &nbsp;Week 1: Apollo Client integration project (4 hrs)</li><li><strong className="text-[#131b2e]">2</strong> &nbsp;Week 2: Component unit tests via Jest &amp; RTL (3 hrs)</li></ol>
          </div>
        </article>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3525cd]">Clear Verification Methodology</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">How SkillProof Bridges The Readiness Divide</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#464555]">A three-stage verifiable pipeline that translates unstructured academic experience into clear recruiter confidence.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(step => <article key={step.n} className="sp-card sp-card-hover p-6">
            <span className="text-3xl font-extrabold text-[#c3c0ff]">{step.n}</span>
            <span className="mt-4 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><step.Icon size={20} className="shrink-0" /></span>
            <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-[#464555]">{step.text}</p>
            <div className="mt-4 rounded-xl bg-[#f2f3ff] p-3"><p className="text-xs font-bold">{step.tag}</p><p className="mt-0.5 text-[11px] text-[#464555]">{step.tagDetail}</p></div>
          </article>)}
        </div>
      </section>

      {/* Stakeholders */}
      <section id="stakeholders" className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3525cd]">Unified Ecosystem</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Designed For Every Stakeholder</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#464555]">Three dedicated interfaces working in synchronization to replace guessing with verified capability.</p>
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Stakeholder">
          {[['students', 'For Students'], ['recruiters', 'For Recruiters'], ['admins', 'For Company Admins']].map(([value, label]) => <button key={value} role="tab" aria-selected={stakeholder === value} onClick={() => setStakeholder(value)} className={`rounded-full px-4 py-2.5 text-sm font-bold ${stakeholder === value ? 'bg-[#4f46e5] text-white shadow-md' : 'border border-[#e2e8f0] bg-white text-[#131b2e]'}`}>{label}</button>)}
        </div>
        {stakeholder === 'students' && <article className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="sp-card p-6 sm:p-7">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><GraduationCap size={20} className="shrink-0" /></span>
            <h3 className="mt-4 text-xl font-bold">Transform Coursework Into Interview Currency</h3>
            <p className="mt-2 text-sm leading-6 text-[#464555]">Never wonder why you were screened out. SkillProof shows you exactly which repositories verified your backend knowledge and gives you bite-sized modules to close gaps before deadlines.</p>
            <ul className="mt-4 space-y-2.5 text-sm leading-6 text-[#464555]">{['Automated Portfolio Auditing: Imports university assignments and personal projects.', 'Actionable Learning Roadmaps: Curated 2-3 week tutorials focused strictly on missing skills.', '1-Click Verified Applications: Apply with a tamper-proof verification link directly.'].map(item => <li key={item} className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#10b981]" />{item}</li>)}</ul>
          </div>
          <div className="sp-card p-6 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-[#464555]">Candidate Readiness Snapshot</p>
            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-[#e2e8f0] p-4"><BadgeCheck size={20} className="mt-0.5 shrink-0 text-[#10b981]" /><div className="min-w-0"><p className="text-sm font-bold">Profile Verified</p><p className="text-xs text-[#464555]">Algorithms &amp; Data Structures (CS 210) • Stanford University • Grade: A</p></div></div>
              <div className="flex items-start gap-3 rounded-xl border border-[#e2e8f0] p-4"><BadgeCheck size={20} className="mt-0.5 shrink-0 text-[#10b981]" /><div className="min-w-0"><p className="text-sm font-bold">Distributed Systems Microservice</p><p className="text-xs text-[#464555]">github.com/alex-dev/grpc-ledger</p></div></div>
              <div className="flex items-start gap-3 rounded-xl border border-[#e2e8f0] p-4"><Hourglass size={20} className="mt-0.5 shrink-0 text-[#f59e0b]" /><div className="min-w-0"><p className="text-sm font-bold">Next Milestone: Docker Containerization</p><p className="text-xs text-[#464555]">In progress • 65% completed</p></div></div>
            </div>
          </div>
        </article>}
        {stakeholder === 'recruiters' && <article className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="sp-card p-6 sm:p-7">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><BadgeCheck size={20} className="shrink-0" /></span>
            <h3 className="mt-4 text-xl font-bold">Calibrated Candidate Shortlists in Minutes</h3>
            <p className="mt-2 text-sm leading-6 text-[#464555]">Cut through thousands of identical PDF resumes. Receive an audit-grade ranking of candidates based on demonstrated project code, not self-reported keyword claims.</p>
            <ul className="mt-4 space-y-2.5 text-sm leading-6 text-[#464555]">{['Explainable Readiness Scores: Instant breakdowns of why a student matches 90% or 60%.', 'One-Click Evidence Audit: Direct links to verified commits, tests, and academic coursework.', 'Recruitment Stage Automation: Seamlessly move candidates from Review to Technical Interview.'].map(item => <li key={item} className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#10b981]" />{item}</li>)}</ul>
          </div>
          <div className="sp-card p-6 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-[#464555]">Summer ’25 Software Cohort (Top Matches) • Filter: &gt;80% Match</p>
            <div className="mt-4 space-y-3">
              {[['JL', 'Jessica Lin (UC Berkeley)', 'Python, PyTorch, Distributed SQL', '94% Match'], ['MK', 'Marcus Keller (Georgia Tech)', 'React, Go, Docker, AWS', '88% Match'], ['SP', 'Sarah Patel (Univ. of Michigan)', 'Kubernetes, Terraform, Python', '84% Match']].map(([ini, name, skills, match]) => <div key={name} className="flex items-center gap-3 rounded-xl border border-[#e2e8f0] p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e2e7ff] text-xs font-extrabold text-[#3323cc]">{ini}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{name}</p><p className="truncate text-xs text-[#464555]">{skills}</p></div><span className="text-sm font-extrabold text-[#005338]">{match}</span></div>)}
            </div>
          </div>
        </article>}
        {stakeholder === 'admins' && <article className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="sp-card p-6 sm:p-7">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><Building2 size={20} className="shrink-0" /></span>
            <h3 className="mt-4 text-xl font-bold">Standardize Internship Requirements Across Engineering Teams</h3>
            <p className="mt-2 text-sm leading-6 text-[#464555]">Eliminate vague job postings. Craft exact skill blueprints with mandatory versus nice-to-have parameters to attract students who fit your exact technology stack.</p>
            <ul className="mt-4 space-y-2.5 text-sm leading-6 text-[#464555]">{['Skill Blueprint Creator: Weight frameworks, tools, and paradigms by team priority.', 'Multi-Recruiter Management: Manage role assignments, hiring quotas, and university visits.', 'Pipeline Analytics: Track diversity metrics and conversion rates across participating universities.'].map(item => <li key={item} className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#10b981]" />{item}</li>)}</ul>
          </div>
          <div className="sp-card p-6 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-wider text-[#464555]">Active Internship Blueprint • Published</p>
            <h4 className="mt-3 text-lg font-bold">Backend Distributed Systems</h4>
            <p className="mt-1 text-xs text-[#464555]">Target Cohort: 8 Seats • Pipeline: 142 Analyzed</p>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[['32', 'Candidates >85% Ready'], ['12.4 Days', 'Avg Time to Offer'], ['98.2%', 'Skill Verification Accuracy']].map(([v, l]) => <div key={l} className="rounded-xl bg-[#f2f3ff] p-3"><p className="text-lg font-extrabold">{v}</p><p className="mt-1 text-[11px] leading-4 text-[#464555]">{l}</p></div>)}
            </div>
          </div>
        </article>}
      </section>

      {/* Blueprints */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3525cd]">Live Interactive Demonstration</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Explore Matched Internship Blueprints</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#464555]">Simulate how a student’s verified skills map to actual openings in engineering, design, and data.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {blueprints.map(bp => <article key={bp.title} className="sp-card sp-card-hover flex flex-col p-6">
            <div className="flex items-start justify-between gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><bp.Icon size={20} className="shrink-0" /></span><span className="shrink-0 rounded-full bg-[#ecfdf5] px-3 py-1.5 text-sm font-extrabold text-[#065f46]">{bp.match}% Match</span></div>
            <h3 className="mt-4 text-lg font-bold">{bp.title}</h3>
            <p className="mt-1 text-xs text-[#464555]">{bp.company}</p>
            <p className="mt-3 text-sm leading-6 text-[#464555]">{bp.text}</p>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#464555]">Skill Match Audit</p>
            <div className="mt-2 flex flex-wrap gap-2">{bp.matched.map(s => <span key={s} className="chip chip-matched">{s}</span>)}{bp.gap && <span className="chip chip-progress">{bp.gap}</span>}</div>
            <p className="mt-4 text-sm font-bold">{bp.pay}</p>
            <Link to="/student/internships" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#3525cd]">Inspect Gaps <ArrowRight size={16} /></Link>
          </article>)}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3525cd]">Proven Outcomes</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Trusted by Top University Programs &amp; Recruiters</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#464555]">Hear how transparent skill auditing removes guesswork from the competitive internship lifecycle.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {testimonials.map(t => <figure key={t.name} className="sp-card p-6">
            <div className="flex gap-1 text-[#f59e0b]">{[0, 1, 2, 3, 4].map(i => <Star key={i} size={16} fill="currentColor" />)}</div>
            <blockquote className="mt-4 text-sm leading-7 text-[#131b2e]">“{t.quote}”</blockquote>
            <figcaption className="mt-4"><p className="text-sm font-bold">{t.name}</p><p className="mt-0.5 text-xs text-[#464555]">{t.role}</p></figcaption>
          </figure>)}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-bold tracking-wider text-[#777587]">{['EDU-VERIFY', 'ACADEMIC-GRAPH', 'OPEN-BADGE 3.0', 'CANVAS-SYNC'].map(b => <span key={b} className="rounded-lg border border-[#e2e8f0] bg-white px-4 py-2.5">{b}</span>)}</div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1280px] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[#3525cd] p-8 text-center text-white shadow-md sm:p-12">
          <h2 className="text-3xl font-extrabold tracking-tight">Ready to turn coursework into verified internship offers?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#dad7ff]">Join thousands of university students and hundreds of modern recruiting teams building the transparent future of early career hiring.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
  to="/register"
  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-[#4f46e5] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#4338ca]"
>
  Get Started
</Link>
            <Link to="/register" className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-5 py-3.5 text-sm font-bold text-white">Request Recruiter Demo</Link>
          </div>
        </div>
      </section>
    </main>

    <footer className="border-t border-[#e2e8f0] bg-white">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
        <div><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4f46e5] text-white"><GraduationCap size={18} /></span><span className="font-extrabold">SkillProof</span></div><p className="mt-3 text-xs leading-5 text-[#464555]">Bridging student potential with verified skill match matrices for enterprise recruitment.</p></div>
        {[['Platform', ['Skill Gap Matching', 'Evidence Portfolio', 'Verified Badges']], ['Ecosystem', ['University Partners', 'Recruiter Portal', 'Academic Frameworks']], ['Compliance', ['Privacy Policy', 'Terms of Service', 'Security Verification']]].map(([title, items]) => <div key={title}><h3 className="text-sm font-bold">{title}</h3><ul className="mt-3 space-y-2 text-xs text-[#464555]">{items.map(item => <li key={item}><Link to="/welcome">{item}</Link></li>)}</ul></div>)}
      </div>
      <div className="border-t border-[#e2e8f0]"><div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[#777587] sm:px-6 lg:px-8"><span>© 2025 SkillProof Inc. Engineered for academic precision and recruitment clarity.</span><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#10b981]" />Systems Operational</span></div></div>
    </footer>
  </div>
}
