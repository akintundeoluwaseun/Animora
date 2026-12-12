import { Link } from 'react-router-dom';
import { ago, duration } from '../../lib.jsx';

// a poster for projects that have no picture yet: a deep colour from the title and its first letter
const posterOf = (title = '') => {
  let h = 0; for (const c of String(title)) h = (h * 31 + c.charCodeAt(0)) % 360;
  return { background: `radial-gradient(120% 90% at 20% 0%, hsl(${h} 70% 38%) 0%, hsl(${(h + 40) % 360} 60% 14%) 70%)` };
};

export function statusLabel(p) {
  const r = p.last_render;
  if (r?.status === 'rendering') return { t: `Rendering ${Math.round(r.progress)}%`, c: 'bg-danfo text-white' };
  if (r?.status === 'queued') return { t: 'In the queue', c: 'bg-danfo text-white' };
  if (r?.status === 'done') return { t: 'Video ready', c: 'bg-money text-white' };
  if (r?.status === 'failed') return { t: 'Render failed', c: 'bg-alert text-white' };
  return { planning: { t: 'Planning', c: 'bg-ink/10 text-ink' }, coding: { t: p.kind === 'flyer' ? 'Designing' : 'Making video', c: 'bg-ink/10 text-ink' }, ready: { t: p.kind === 'flyer' ? 'Flyer ready' : 'Ready', c: 'bg-ink text-white' }, rendered: { t: 'Video ready', c: 'bg-money text-white' } }[p.status];
}

export function nextStep(p) {
  if (p.kind === 'flyer') return p.status === 'planning' ? `/p/${p.id}/plan` : `/p/${p.id}/studio`;
  if (p.last_render && ['queued', 'rendering', 'done'].includes(p.last_render.status)) return `/p/${p.id}/render`;
  return p.status === 'planning' ? `/p/${p.id}/plan` : `/p/${p.id}/studio`;
}

const TONE = { 'bg-danfo text-white': '#7FD0FF', 'bg-money text-white': '#4BE0A9', 'bg-alert text-white': '#FF7A85', 'bg-ink text-white': '#4BE0A9', 'bg-ink/10 text-ink': '#C9C4F5' };

/** One project as a poster: the picture fills the tile, the title and size sit on it. Opens the project. */
export function Poster({ p, onMenu, menuLabel, className = '' }) {
  const st = statusLabel(p) || { t: '', c: '' };
  const flyer = p.kind === 'flyer';
  return (
    <li className={`relative ${className}`}>
      <Link to={nextStep(p)} className="poster press">
        {p.thumbnail_url ? <img src={p.thumbnail_url} alt="" loading="lazy" /> : <span className="poster-fill grid place-items-center font-display text-[56px] font-extrabold text-white/90" style={posterOf(p.title)} aria-hidden="true">{String(p.title || '?').trim()[0]?.toUpperCase()}</span>}
        <span className="poster-chip" style={{ color: TONE[st.c] || '#C9C4F5' }}><i aria-hidden="true" /><span className="text-white">{st.t}</span></span>
        <span className="poster-info"><b>{p.title}</b><span>{flyer ? 'Flyer' : p.duration_seconds > 0 ? duration(p.duration_seconds) : 'Video'} · {p.aspect_ratio} · {ago(p.updated_at)}</span></span>
      </Link>
      {onMenu && (
        <button type="button" onClick={() => onMenu(p)} aria-label={menuLabel(p)} className="poster-more press">
          <span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg></span>
        </button>
      )}
    </li>
  );
}
export default Poster;
