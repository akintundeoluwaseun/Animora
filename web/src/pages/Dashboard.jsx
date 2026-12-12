import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { api, useAuth, usePolling } from '../lib.jsx';
import { Alert } from '../components/ui.jsx';
import BuyCredits, { creditsLeft } from '../components/BuyCredits.jsx';
import { FullView, goFull } from '../components/Preview.jsx';
import { newPath } from '../components/Shell.jsx';
import { Screen, Skeleton } from '../ui/index.js';
import { Poster } from './dashboard/ProjectCard.jsx';
import ProjectMenu from './dashboard/ProjectMenu.jsx';

// Other pages still import these from here.
export { StyleCard, StylePicker, KindBadge } from '../components/styleParts.jsx';

const Plus = () => <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>;

export default function Dashboard({ kind = 'video' }) {   // /videos shows videos, /flyers shows flyers
  const { user, refresh } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [projects, setProjects] = useState(null);
  const [pricing, setPricing] = useState(null);
  const [error, setError] = useState('');
  const [buyOpen, setBuyOpen] = useState(false);
  const [paidMsg, setPaidMsg] = useState('');
  const [menu, setMenu] = useState(null);       // the project whose ⋯ sheet is open
  const flyer = kind === 'flyer';

  // back from Paystack: confirm the payment and add the videos
  useEffect(() => {
    const ref = params.get('paid'); if (!ref) return;
    api(`/credits/verify?ref=${encodeURIComponent(ref)}`).then((r) => {
      setPaidMsg(r.status === 'paid' ? `Payment received. ${r.user?.credits?.packSize || 5} videos were added.` : "We're still waiting for Paystack to confirm your payment. It will show here once it does.");
      refresh();
    }).catch((e) => setPaidMsg(e.message)).finally(() => setParams({}, { replace: true }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // old "new" links (/videos?new=1, /flyers?new=flyer) start the project straight away
  const newParam = params.get('new');
  useEffect(() => { if (newParam) navigate(newPath(newParam === 'video' || newParam === 'flyer' ? newParam : kind), { replace: true }); }, [newParam]); // eslint-disable-line react-hooks/exhaustive-deps
  const startPath = newPath(kind);

  const [full, setFull] = useState(null);   // { html, aspect } of the flyer shown full screen
  // full screen starts inside the tap (browsers only allow it there); the flyer loads into it a moment later
  const openFull = async (p) => {
    const aspect = p.aspect_ratio || '4:5';
    goFull(aspect); setFull({ html: null, aspect });
    try { const { project } = await api(`/projects/${p.id}`); if (project.code) setFull({ html: project.code, aspect: project.aspectRatio || aspect }); else setFull(null); }
    catch (e) { setFull(null); setError(e.message); }
  };
  const load = async () => { try { setProjects((await api('/projects')).projects.filter((p) => (p.kind || 'video') === kind)); } catch (e) { setError(e.message); setProjects((x) => x || []); } };
  useEffect(() => { load(); refresh(); api('/pricing').then((r) => setPricing(r.pricing)).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // videos made online have no thumbnail yet: make them here, one at a time, in the background
  const thumbing = useRef(false);
  useEffect(() => {
    if (!projects || thumbing.current) return;
    const missing = projects.filter((p) => !p.thumbnail_url && ['ready', 'rendered'].includes(p.status)).slice(0, 6);
    if (!missing.length) return;
    thumbing.current = true;
    (async () => {
      try {
        const { snapshot } = await import('../lib/exportVideo.js');
        const { prepareHtml } = await import('../components/Preview.jsx');
        for (const m of missing) {
          try {
            const { project } = await api(`/projects/${m.id}`);
            if (!project.code) continue;
            const blob = await snapshot({ html: prepareHtml(project.code), aspect: project.aspectRatio });
            const form = new FormData(); form.append('file', blob, 'thumb.jpg');
            const r = await api(`/projects/${m.id}/thumbnail`, { method: 'POST', form });
            setProjects((list) => list?.map((x) => (x.id === m.id ? { ...x, thumbnail_url: r.thumbnailUrl } : x)));
          } catch { /* skip this one */ }
        }
      } finally { thumbing.current = false; }
    })();
  }, [projects?.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const active = projects?.some((p) => ['queued', 'rendering'].includes(p.last_render?.status));
  usePolling(load, 3000, active);

  const remove = async (p) => { try { await api(`/projects/${p.id}`, { method: 'DELETE' }); } catch (e) { setError(e.message); } load(); };

  const limit = pricing?.proVideosPerMonth || 30;
  const left = user ? creditsLeft(user) : null;
  const count = projects?.length;
  return (
    <Screen tabs title="Library" large={false}>
      {full && <FullView html={full.html} aspect={full.aspect} still onClose={() => setFull(null)} />}
      <div className="flex flex-col gap-3">
        <nav className="lib-switch" aria-label="Library">
          <NavLink to="/videos" aria-current={flyer ? undefined : 'page'} replace>Videos</NavLink>
          <NavLink to="/flyers" aria-current={flyer ? 'page' : undefined} replace>Flyers</NavLink>
        </nav>

        {user && left !== null && (
          <div className="lib-pill">
            <span><b className="tabular-nums">{left}</b> {user.credits.free > 0 && !user.credits.paid ? 'free ' : ''}video{left === 1 ? '' : 's'} left</span>
            <button type="button" onClick={() => setBuyOpen(true)}>Buy {user.credits.packSize}</button>
          </div>
        )}
        {user && !user.testMode && user.plan === 'pro' && <p className="px-1 text-[14px] text-ink-soft">{user.proVideosRemaining} of {limit} ad-free videos left this month</p>}
        {paidMsg && <div className="rounded-2xl border border-money/30 bg-money/10 px-4 py-3 text-[15px] font-semibold" role="status">{paidMsg}</div>}
        <Alert>{error}</Alert>

        {!projects ? (
          <div className="poster-grid" aria-busy="true">{[0, 1, 2, 3].map((i) => <Skeleton key={i} h={230} />)}</div>
        ) : (
          <ul className="poster-grid">
            <li><Link to={startPath} className="poster-new press"><span className="ico"><Plus /></span>New {flyer ? 'flyer' : 'video'}</Link></li>
            {projects.map((p) => <Poster key={p.id} p={p} onMenu={setMenu} menuLabel={(x) => `More for ${x.title}`} />)}
          </ul>
        )}
        {projects && !projects.length && <p className="px-1 text-center text-[15px] text-ink-soft">{flyer ? 'Your flyers will show up here.' : 'Your videos will show up here.'}</p>}
      </div>
      <ProjectMenu p={menu} onClose={() => setMenu(null)} onDelete={remove} onFull={openFull} />
      <BuyCredits open={buyOpen} onClose={() => setBuyOpen(false)} />
    </Screen>
  );
}
