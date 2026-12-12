import { Link } from 'react-router-dom';
import { ago, duration } from '../../lib.jsx';

// a poster for projects that have no picture yet: a deep colour from the title and its first letter
const posterOf = (title = '') => {
  let h = 0; for (const c of String(title)) h = (h * 31 + c.charCodeAt(0)) % 360;
  return { background: `radial-gradient(120% 90% at 20% 0%, hsl(${h} 70% 38%) 0%, hsl(${(h + 40) % 360} 60% 14%) 70%)` };
};
const DOT = { 'bg-danfo text-white': 'bg-[#FFC21A]', 'bg-money text-white': 'bg-money', 'bg-alert text-white': 'bg-alert', 'bg-ink text-white': 'bg-money', 'bg-ink/10 text-ink': 'bg-ink-mute' };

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

const THUMB = { '16:9': 'aspect-video', '1:1': 'aspect-square', A4: 'aspect-[1240/1754]', '4:5': 'aspect-[4/5]' };

/** One project as a list row: picture, name, status, size. The whole row opens the project; ⋯ opens the actions. */
export default function ProjectCard({ p, onMenu, menuLabel }) {
  const st = statusLabel(p) || { t: '', c: '' };
  const flyer = p.kind === 'flyer';
  return (
    <li className="m-card flex items-stretch gap-3 !p-2.5">
      <Link to={nextStep(p)} className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl">
        <span className={`relative grid w-[96px] shrink-0 place-items-center overflow-hidden rounded-xl ${flyer ? 'bg-[#F4EFE8]' : 'bg-[#0B0A12]'} ${THUMB[p.aspect_ratio] || 'aspect-[9/14]'}`} style={{ maxHeight: 150 }}>
          {p.thumbnail_url ? <img src={p.thumbnail_url} alt="" className="size-full object-cover" loading="lazy" />
            : <span className="grid size-full place-items-center font-display text-[40px] font-extrabold text-white/90" style={posterOf(p.title)} aria-hidden="true">{String(p.title || '?').trim()[0]?.toUpperCase()}</span>}
          {!flyer && p.duration_seconds > 0 && <span className="absolute bottom-1 left-1 rounded bg-black/65 px-1 py-0.5 text-[11px] font-semibold tabular-nums text-white">{duration(p.duration_seconds)}</span>}
        </span>
        <span className="min-w-0 flex-1 py-1">
          <span className="line-clamp-2 break-words text-[16px] font-semibold leading-snug tracking-[-0.01em]">{p.title}</span>
          <span className="mt-1.5 flex items-center gap-2 text-[13.5px] font-semibold">
            <span className={`size-2 rounded-full ${DOT[st.c] || 'bg-ink-mute'}`} aria-hidden="true" />{st.t}{flyer && <span className="font-medium text-ink-mute">· Flyer</span>}
          </span>
          <span className="mt-1.5 block text-[13px] text-ink-mute">{p.aspect_ratio} · {ago(p.updated_at)}</span>
        </span>
      </Link>
      <button type="button" onClick={() => onMenu(p)} aria-label={menuLabel(p)} className="press m-iconbtn self-center !text-ink-soft">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
      </button>
    </li>
  );
}
