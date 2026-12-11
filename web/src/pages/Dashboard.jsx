import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, naira, useAuth, usePolling } from '../lib.jsx';
import { Alert } from '../components/ui.jsx';
import BuyCredits, { creditsLeft } from '../components/BuyCredits.jsx';
import { FullView, goFull } from '../components/Preview.jsx';
import { newPath } from '../components/Shell.jsx';
import { Screen, Card, Button, Skeleton } from '../ui/index.js';
import ProjectCard from './dashboard/ProjectCard.jsx';
import ProjectMenu from './dashboard/ProjectMenu.jsx';
import OtherDevice from './dashboard/OtherDevice.jsx';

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
  const [syncOpen, setSyncOpen] = useState(false);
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
  const startNew = () => navigate(newPath(kind));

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
  const tone = flyer ? '!bg-flyer' : '!bg-video';

  return (
    <Screen tabs title={flyer ? 'Flyers' : 'Videos'} sub={count ? `${count} ${flyer ? 'flyer' : 'video'}${count === 1 ? '' : 's'}` : undefined}>
      {full && <FullView html={full.html} aspect={full.aspect} still onClose={() => setFull(null)} />}
      <div className="flex flex-col gap-3">
        <Button full size="lg" className={tone} onClick={startNew}><Plus />New {flyer ? 'flyer' : 'video'}</Button>

        {user && (
          <Card className="!p-3">
            <div className="flex min-h-[44px] items-center gap-3 px-1">
              {left !== null ? <span className="text-[15px] text-ink-soft"><b className="text-[19px] tabular-nums text-ink">{left}</b> {user.credits.free > 0 && !user.credits.paid ? 'free ' : ''}video{left === 1 ? '' : 's'} left</span> : <span className="text-[15px] text-ink-soft">Unlimited videos</span>}
              {left !== null && <Button variant="secondary" className="ml-auto !min-h-[44px]" onClick={() => setBuyOpen(true)}>Buy {user.credits.packSize}</Button>}
            </div>
            {!user.testMode && (
              <div className="border-t border-ink/8 px-1 pt-2 text-[14px] text-ink-soft">
                {user.plan === 'pro' ? <span className="flex min-h-[36px] items-center">{user.proVideosRemaining} of {limit} ad-free videos left this month</span>
                  : <Link to="/checkout" className="flex min-h-[44px] items-center font-semibold text-ink">Upgrade to Pro for {naira(pricing?.proPriceNgn || 5000)}/month</Link>}
              </div>
            )}
            <button type="button" onClick={() => setSyncOpen(true)} className="press mt-1 flex min-h-[44px] w-full items-center gap-2 border-t border-ink/8 px-1 pt-1 text-[14px] font-semibold text-ink-soft">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="4" width="13" height="10" rx="1.5" /><rect x="16" y="8" width="6" height="12" rx="1.5" /><path d="M6 18h6" /></svg>
              Sync my phone and computer
            </button>
          </Card>
        )}
        {paidMsg && <div className="rounded-2xl border border-money/30 bg-money/10 px-4 py-3 text-[15px] font-semibold" role="status">{paidMsg}</div>}
        <Alert>{error}</Alert>

        {!projects ? (
          <div className="flex flex-col gap-3" aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} h={118} />)}</div>
        ) : !projects.length ? (
          <Card tone={flyer ? 'flyer' : 'video'} className="!p-5">
            <h2 className="text-[24px] font-bold leading-[1.15] tracking-[-0.03em]">{flyer ? 'Your first flyer is a few answers away.' : 'Your first video is a few answers away.'}</h2>
            <ol className="mt-4 flex flex-col gap-3">
              {(flyer
                ? [['Tell me about your business', 'Name, what you sell, your offer. Skip anything you like.'], ['Pick a look', 'Or let Animora choose one that suits you.'], ['Download the picture', 'Ready for WhatsApp, Instagram or print.']]
                : [['Say what you want', 'A birthday, an invite, a tribute or an ad. One sentence is enough.'], ['Watch the preview', 'Change anything by typing it, like "make it red".'], ['Download the MP4', 'With music and sound, ready for WhatsApp, TikTok or Instagram.']]
              ).map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[14px] font-bold text-white ${flyer ? 'bg-flyer' : 'bg-video'}`} aria-hidden="true">{i + 1}</span>
                  <span><b className="block text-[16px]">{t}</b><span className="text-[15px] text-ink-soft">{d}</span></span>
                </li>
              ))}
            </ol>
            <Button full size="lg" className={`mt-5 ${tone}`} onClick={startNew}>{flyer ? 'Make my first flyer' : 'Make my first video'}</Button>
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {projects.map((p) => <ProjectCard key={p.id} p={p} onMenu={setMenu} menuLabel={(x) => `More for ${x.title}`} />)}
          </ul>
        )}
      </div>
      <ProjectMenu p={menu} onClose={() => setMenu(null)} onDelete={remove} onFull={openFull} />
      <OtherDevice open={syncOpen} onClose={() => setSyncOpen(false)} onLinked={() => { load(); refresh(); }} />
      <BuyCredits open={buyOpen} onClose={() => setBuyOpen(false)} />
    </Screen>
  );
}
