import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib.jsx';
import { downloadVideo } from '../../lib/videoFile.js';
import { Sheet, Button } from '../../ui/index.js';

const MI = {
  chat: <path d="M4 5.5h16v11H10L5.5 20v-3.5H4z" />,
  play: <path d="M7 4.5v15l12-7.5z" />, down: <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />, edit: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  trash: <path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 11v5.5M13.5 11v5.5" />, full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
};
const MIcon = ({ k }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{MI[k]}</svg>;

/** Actions for one project as a bottom sheet, plus a named delete confirmation. p = null when closed. */
export default function ProjectMenu({ p, onClose, onDelete, onFull }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [pct, setPct] = useState(null);
  const flyer = p?.kind === 'flyer';
  const designed = p && p.status !== 'planning';
  const done = p?.last_render?.status === 'done';
  const busy = ['queued', 'rendering'].includes(p?.last_render?.status);
  const close = () => { setConfirming(false); onClose(); };
  const go = (to) => { close(); navigate(to); };
  const download = async () => {
    setPct(0);
    try { const { render } = await api(`/renders/${p.last_render.id}`); if (render) await downloadVideo(render, p.title, setPct); else go(`/p/${p.id}/render?new=1&download=1`); }
    catch { go(`/p/${p.id}/render`); } finally { setPct(null); }
  };
  const items = !p ? [] : flyer
    ? [designed && ['Edit flyer', 'edit', () => go(`/p/${p.id}/studio`)], designed && ['Open chat', 'chat', () => go(`/p/${p.id}/plan`)], designed && ['Full screen', 'full', () => { close(); onFull(p); }], !designed && ['Continue', 'edit', () => go(`/p/${p.id}/plan`)]]
    : designed
      ? [busy ? ['See progress', 'play', () => go(`/p/${p.id}/render`)] : ['Generate video', 'play', () => go(`/p/${p.id}/render?new=1`)],
        !busy && ['Generate & download', 'down', () => go(`/p/${p.id}/render?new=1&download=1`)],
        done && [pct != null ? `Downloading ${Math.round(pct * 100)}%` : 'Download MP4', 'down', download],
        ['Edit video', 'edit', () => go(`/p/${p.id}/studio`)],
        ['Open chat', 'chat', () => go(`/p/${p.id}/plan`)]]
      : [['Continue planning', 'edit', () => go(`/p/${p.id}/plan`)]];
  const what = flyer ? 'flyer' : 'video';
  return (
    <Sheet open={!!p} onClose={close} title={confirming ? `Delete “${p?.title}”?` : p?.title}>
      {p && !confirming && (
        <div className="flex flex-col gap-1" role="menu">
          {items.filter(Boolean).map(([label, icon, fn]) => (
            <button key={label} role="menuitem" type="button" onClick={fn} className="press flex min-h-[56px] items-center gap-3.5 rounded-2xl px-2 text-left text-[17px] font-semibold active:bg-ink/5">
              <span className={`grid size-10 place-items-center rounded-xl ${flyer ? 'bg-flyer-soft text-flyer' : 'bg-video-soft text-video'}`}><MIcon k={icon} /></span>{label}
            </button>
          ))}
          <button role="menuitem" type="button" onClick={() => setConfirming(true)} className="press flex min-h-[56px] items-center gap-3.5 rounded-2xl px-2 text-left text-[17px] font-semibold text-alert active:bg-alert/8">
            <span className="grid size-10 place-items-center rounded-xl bg-alert/10"><MIcon k="trash" /></span>Delete {what}
          </button>
        </div>
      )}
      {p && confirming && (
        <>
          <p className="-mt-1 text-[16px] text-ink-soft">{flyer ? 'The flyer will be gone for good.' : 'The video and its MP4s will be gone for good. This can’t be undone.'}</p>
          <div className="mt-5 flex flex-col gap-2">
            <Button variant="danger" full onClick={() => { const q = p; close(); onDelete(q); }}>Delete {what}</Button>
            <Button variant="secondary" full onClick={() => setConfirming(false)}>Keep it</Button>
          </div>
        </>
      )}
    </Sheet>
  );
}
