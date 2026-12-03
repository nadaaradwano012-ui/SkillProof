/* Shared UI helpers — Matched / In-Progress / Missing chips, match ring + 8px match bar,
   and the demo profile-photo store (localStorage, no backend). */

export function Chip({ status = 'matched', children }) {
  const cls = status === 'matched' ? 'chip chip-matched' : status === 'progress' ? 'chip chip-progress' : 'chip chip-missing'
  return <span className={cls}>{children}</span>
}

export function SkillChip({ name, status = 'matched' }) {
  return <Chip status={status}>{name}</Chip>
}

/** Circular match gauge — track #E2E8F0, fill #2563EB, #10B981 at 80%+. */
export function MatchRing({ value, size = 96, stroke = 7, label }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const color = value >= 80 ? '#10b981' : '#2563eb'
  return <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Match ${value}%`}>
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} />
    </svg>
    <span className="absolute inset-0 flex flex-col items-center justify-center">
      <span className="text-xl font-extrabold text-[#131b2e]">{value}%</span>
      {label && <span className="text-[10px] font-semibold text-[#464555]">{label}</span>}
    </span>
  </div>
}

export function MatchBar({ value, className = '' }) {
  return <div className={`match-bar ${value >= 80 ? 'high' : ''} ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${value}%` }} /></div>
}

/** Saved-internship state shared by the list, details and Saved pages. */
export const SAVED_KEY = 'skillproof-saved-internships'
export function readSaved() {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY) || '["vercel-frontend","stripe-fullstack"]') } catch { return ['vercel-frontend', 'stripe-fullstack'] }
}

