import { announceKind, usePhone } from '../components/Shell.jsx';
import { publicMessage } from '../lib/errors.js';
// Page 3: watch an ad if needed, render with our engine, then download.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, ASPECTS, clock, duration, naira, useAuth, usePolling } from '../lib.jsx';
import { Alert, Button, Modal, PageLoader, Spinner } from '../components/ui.jsx';
import { VideoPhone } from '../components/Preview.jsx';
import { downloadVideo, fetchVideo } from '../lib/videoFile.js';
import { Icon } from '../components/icons.jsx';

function AdGate({ open, projectId, onDone, onCancel }) {
  const [ad, setAd] = useState(null);
  const [left, setLeft] = useState(null);
  const [error, setError] = useState('');
  const [muted, setMuted] = useState(true);
  const [busy, setBusy] = useState(false);
  const videoRef = useRef(null);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!open) return undefined;
    setAd(null); setError(''); setLeft(null);
    api('/ads/start', { method: 'POST', body: { projectId } }).then((r) => {
      setAd(r); startedAt.current = Date.now(); setLeft(r.ad.durationSeconds);
    }).catch((e) => setError(e.message));
    return undefined;
  }, [open, projectId]);

  useEffect(() => {
    if (!ad) return undefined;
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil(ad.ad.durationSeconds - (Date.now() - startedAt.current) / 1000));
      setLeft(l);
    }, 250);
    return () => clearInterval(t);
  }, [ad]);

  const finish = async () => {
    setBusy(true); setError('');
    try { await api(`/ads/${ad.adViewId}/complete`, { method: 'POST' }); onDone(ad.adViewId); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={left === 0 ? finish : onCancel} label="Sponsored video">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="font-semibold">Sponsored · {ad?.ad.advertiser || '…'}</span>
        <span className="tabular-nums text-ink-mute">{left === null ? '' : left > 0 ? `Your video unlocks in ${left}s` : 'Unlocked'}</span>
      </div>
      <Alert>{error}</Alert>
      <div className="relative mx-auto aspect-[9/16] max-h-[60vh] overflow-hidden rounded-3xl bg-ink">
        {ad && <video ref={videoRef} src={ad.ad.videoUrl} poster={ad.ad.posterUrl || undefined} className="size-full object-cover" autoPlay muted={muted} playsInline loop />}
        {!ad && !error && <div className="grid size-full place-items-center text-white/60"><Spinner /></div>}
        {ad && <button onClick={() => setMuted(!muted)} className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white">{muted ? 'Tap for sound' : 'Mute'}</button>}
      </div>
      <p className="mt-3 text-center text-sm text-ink-soft">Ads keep Animora free. Pro members skip ads for 30 videos a month.</p>
      <div className="mt-4 flex gap-2">
        <Button variant="ghost" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button className="flex-1" disabled={left !== 0} loading={busy} onClick={finish}>{left === 0 ? 'Start my video' : `Wait ${left ?? ''}s`}</Button>
      </div>
    </Modal>
  );
}

function Progress({ render, onCancel }) {
  const pct = Number(render.progress) || 0;
  const queued = render.status === 'queued';
  const [since] = useState(() => Date.now());
  const [, tick] = useState(0);
  useEffect(() => { if (!queued) return undefined; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [queued]);
  const waited = Math.round((Date.now() - since) / 1000);
  return (
    <div className="surface mx-auto max-w-lg p-6 text-center sm:p-8">
      <p className="font-display text-7xl font-extrabold tabular-nums" aria-live="polite">{queued ? '…' : `${Math.round(pct)}%`}</p>
      <p className="mt-2 font-semibold">{queued ? (render.queuePosition ? `In the queue · ${render.queuePosition} video${render.queuePosition > 1 ? 's' : ''} ahead of yours` : `Starting the video server · ${waited} s`) : pct >= 98 ? 'Finishing and saving your MP4…' : 'Rendering your video frame by frame'}</p>
      <div className="mt-6 h-3 overflow-hidden rounded-full bg-lilac" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-danfo transition-[width] duration-700" style={{ width: `${queued ? Math.min(12, 2 + waited / 4) : pct}%` }} />
      </div>
      {queued && <p className="mt-3 text-sm text-ink-soft">A computer on GitHub is getting ready. This usually takes 20 to 40 seconds, then recording starts.</p>}
      {!queued && (
        <p className="mt-3 text-sm tabular-nums text-ink-soft">
          Frame {render.framesDone.toLocaleString()} of {render.totalFrames.toLocaleString()}
          {render.etaSeconds > 0 && ` · about ${clock(render.etaSeconds)} left`}
        </p>
      )}
      <p className="mt-6 text-sm text-ink-mute">You can close Animora. It keeps going, and you get a notification when your MP4 is ready.</p>
      <button onClick={onCancel} className="mt-3 text-sm font-semibold text-alert hover:underline">Cancel render</button>
    </div>
  );
}

// Fetch the whole MP4. Videos made online come back in 4 MB ranges, so ask for each part in turn.
function DownloadButton({ render, title }) {
  const [pct, setPct] = useState(null);
  return (
    <Button size="lg" loading={pct != null} onClick={async () => { setPct(0); try { await downloadVideo(render, title, setPct); } finally { setPct(null); } }}>
      {pct == null && <Icon k="download" size={19} strokeWidth={2.2} />}
      {pct != null ? `Saving ${Math.round(pct * 100)}%` : 'Download MP4'}
    </Button>
  );
}

async function shareVideo(render, title) {
  try {
    const blob = await fetchVideo(render.videoUrl);
    const file = new File([blob], `${title || 'animora-video'}.mp4`, { type: 'video/mp4' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title }); return true; }
  } catch { /* fall through */ }
  return false;
}

// Phone-dark progress ring, matching the design's circular countdown around the video/flyer thumbnail.
function PhoneProgress({ project, render, onCancel }) {
  const pct = Math.round(Number(render.progress) || 0);
  const queued = render.status === 'queued';
  const [since] = useState(() => Date.now());
  const [, tick] = useState(0);
  useEffect(() => { if (!queued) return undefined; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [queued]);
  const waited = Math.round((Date.now() - since) / 1000);
  const ringPct = queued ? Math.min(12, 2 + waited / 4) : pct;
  const eta = !queued && render.etaSeconds > 0 ? clock(render.etaSeconds) : null;
  return (
    <div className="relative mx-auto flex max-w-sm flex-col items-center px-6 text-center" style={{ color: 'var(--color-mtext)' }}>
      <div className="relative mt-6 grid place-items-center">
        <div className="absolute size-[300px] rounded-full" style={{ background: 'rgba(255,194,26,.16)', filter: 'blur(80px)' }} aria-hidden="true" />
        <div className="relative grid size-[260px] place-items-center rounded-full transition-[background] duration-700"
          style={{ background: `conic-gradient(var(--color-maccent) 0 ${ringPct}%, var(--color-mborder) 0)` }}>
          <div className="grid size-[236px] place-items-center overflow-hidden rounded-full" style={{ background: 'var(--color-mdark)' }}>
            {project.thumbnailUrl
              ? <img src={project.thumbnailUrl} alt="" className="size-full object-cover opacity-70" />
              : <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-mmute)" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="3" /><path d="M17 9l4-2v10l-4-2" /></svg>}
          </div>
        </div>
      </div>
      <p className="mt-7 font-display text-6xl font-extrabold tabular-nums" aria-live="polite">{queued ? '…' : `${pct}%`}</p>
      <p className="mt-2 text-lg font-bold">{queued ? (render.queuePosition ? `In the queue · ${render.queuePosition} ahead of yours` : 'Making your video') : pct >= 98 ? 'Finishing and saving your MP4' : 'Making your video'}</p>
      <p className="mt-1 text-[15px]" style={{ color: 'var(--color-mmute)' }}>
        {queued ? `Starting the video server · ${waited}s` : eta ? `About ${eta} left` : 'Just a moment…'}
      </p>
      <p className="mt-9 text-[15px] leading-relaxed" style={{ color: 'var(--color-mmute)' }}>You can leave. We'll tell you when it's ready.</p>
      <button onClick={onCancel} className="mt-10 text-[16px] font-semibold" style={{ color: '#FF8A8A' }}>Cancel</button>
    </div>
  );
}

// Phone-dark "make my MP4" ask + finished-video download, same data/handlers as the desktop flow.
function PhoneRender({ project, check, render, tooLong, lastDone, script, scriptError, canShare, busy, begin, retry, loadRender, downloadScript, setCanShare, navigate, id }) {
  const user = check.user;
  if (render?.status === 'done') {
    return (
      <div className="px-5 pb-10 pt-6" style={{ color: 'var(--color-mtext)' }}>
        {render.stale && (
          <div className="mb-5 rounded-2xl p-4" style={{ background: 'rgba(85,70,255,.14)', border: '1px solid var(--color-mborder)' }}>
            <p className="font-semibold">You changed this video after this MP4 was made.</p>
            <Button size="lg" className="mt-3 w-full" style={{ background: 'var(--color-maccent)', color: 'var(--color-mink)' }} onClick={() => { loadRender(null); begin(); }} loading={busy}>Render video again</Button>
          </div>
        )}
        <div className="mx-auto max-w-[280px] rounded-[28px] p-5" style={{ background: 'var(--color-mcard)', border: '1px solid var(--color-mborder)' }}>
          <VideoPhone src={render.videoUrl} poster={render.thumbnailUrl} aspect={render.aspectRatio} maxWidth={240} />
        </div>
        <p className="mt-6 text-center text-[15px] font-semibold" style={{ color: 'var(--color-mviolet)' }}>{render.stale ? 'Your last MP4' : 'Your video is ready'}</p>
        <h2 className="mt-1 text-center text-2xl font-extrabold">Download and post it</h2>
        <p className="mt-2 text-center text-[14px]" style={{ color: 'var(--color-mmute)' }}>{duration(render.durationSeconds)} · {ASPECTS[render.aspectRatio]?.w}×{ASPECTS[render.aspectRatio]?.h} · {(render.fileSize / 1e6).toFixed(1)} MB</p>
        <div className="mt-6 flex flex-col gap-2.5">
          <DownloadButton render={render} title={project.title} />
          {project.plan?.voiceover?.enabled && (script
            ? <Button variant="outline" size="lg" onClick={downloadScript}>Download narration script</Button>
            : <Button as={Link} to={`/p/${id}/studio`} variant="outline" size="lg">Open narration script</Button>)}
          {canShare && <Button variant="outline" size="lg" onClick={async () => setCanShare(await shareVideo(render, project.title))}>Share to WhatsApp</Button>}
        </div>
        {scriptError && <p className="mt-2 text-sm" style={{ color: '#FF8A8A' }}>Could not load the narration script: {scriptError}</p>}
        {!canShare && <p className="mt-2 text-[13px]" style={{ color: 'var(--color-mmute)' }}>Sharing isn't supported on this device. Download the MP4, then post it from your gallery.</p>}
        <div className="mt-8 flex justify-center gap-5 border-t pt-5" style={{ borderColor: 'var(--color-mborder)' }}>
          <Link to={`/p/${id}/studio`} className="text-[14px] font-semibold" style={{ color: 'var(--color-mmute)' }}>Edit and render again</Link>
          <Link to="/new/video" className="text-[14px] font-semibold" style={{ color: 'var(--color-mmute)' }}>Make another video</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="px-5 pb-10 pt-6" style={{ color: 'var(--color-mtext)' }}>
      {render?.status === 'failed' && <div className="mb-4 rounded-2xl p-3 text-[14px]" style={{ background: 'rgba(255,138,138,.12)', border: '1px solid var(--color-mborder)', color: '#FF8A8A' }}>{publicMessage(render.error)}</div>}
      <h2 className="text-2xl font-extrabold">Make your MP4</h2>
      <dl className="mt-5 space-y-3 text-[15px]">
        <div className="flex justify-between"><dt style={{ color: 'var(--color-mmute)' }}>Length</dt><dd className="font-semibold">{duration(project.durationSeconds)}</dd></div>
        <div className="flex justify-between gap-3"><dt style={{ color: 'var(--color-mmute)' }}>Audio</dt><dd className="text-right font-semibold">{project.sfx === false ? 'None (sound is off)' : 'Included, as in the preview'}</dd></div>
        <div className="flex justify-between"><dt style={{ color: 'var(--color-mmute)' }}>Format</dt><dd className="font-semibold">{ASPECTS[project.aspectRatio]?.label} · {project.aspectRatio}</dd></div>
        <div className="flex justify-between"><dt style={{ color: 'var(--color-mmute)' }}>Frames</dt><dd className="font-semibold tabular-nums">{(project.durationSeconds * 30).toLocaleString()} at 30 fps</dd></div>
      </dl>
      <div className="mt-6 rounded-2xl p-4 text-[14px]" style={{ background: 'var(--color-mcard)', border: '1px solid var(--color-mborder)' }}>
        {tooLong ? <p style={{ color: '#FF8A8A' }}>{check.error}</p>
          : check.needsAd
            ? <p style={{ color: 'var(--color-mmute)' }}>{user.plan === 'pro' ? `You've used all your Pro videos this month. ` : ''}Watch a 15-second ad to unlock this video. <Link to="/checkout" className="font-semibold underline" style={{ color: 'var(--color-mtext)' }}>Go Pro</Link> to skip ads.</p>
            : user.testMode ? <p style={{ color: 'var(--color-mmute)' }}>Test mode: no ad, no limit. Your video starts rendering straight away.</p>
            : <p style={{ color: 'var(--color-mmute)' }}>Ad-free · uses 1 of your Pro videos ({user.proVideosRemaining} left this month).</p>}
      </div>
      {tooLong
        ? <Button as={Link} to="/checkout" size="lg" className="mt-5 w-full" style={{ background: 'var(--color-maccent)', color: 'var(--color-mink)' }}>Upgrade to Pro — {naira(5000)}/month</Button>
        : <Button size="lg" className="mt-5 w-full" style={{ background: 'var(--color-maccent)', color: 'var(--color-mink)' }} onClick={render?.status === 'failed' ? retry : begin} loading={busy}>{check.needsAd ? 'Watch ad & ' : ''}{lastDone ? 'Render video again' : 'Generate Video'}</Button>}
      {lastDone && !tooLong && <button className="mt-3 w-full text-[14px] font-semibold" style={{ color: 'var(--color-mmute)' }} onClick={() => loadRender(lastDone.id)}>See my last video</button>}
    </div>
  );
}

export default function Render() {
  const { id } = useParams();
  const phone = usePhone();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { refresh } = useAuth();
  const [project, setProject] = useState(null);
  useEffect(() => { if (project) announceKind(project.kind || 'video', project); }, [project?.kind, project?.title, !!project?.plan, !!project?.code, !!project]); // eslint-disable-line react-hooks/exhaustive-deps
  const [check, setCheck] = useState(null);
  const [render, setRender] = useState(null);
  const [script, setScript] = useState(null);
  const [scriptError, setScriptError] = useState('');
  const [adOpen, setAdOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [canShare, setCanShare] = useState(true);
  const [lastDone, setLastDone] = useState(null);   // the last finished MP4 of this video (maybe from before an edit)

  const loadRender = async (rid) => { const r = await api(`/renders/${rid}`); setRender(r.render); return r.render; };

  useEffect(() => {
    api(`/projects/${id}/voiceover`)
      .then((r) => setScript(r.formats))
      .catch((e) => setScriptError(e.message));
    (async () => {
      try {
        const [p, c, list] = await Promise.all([api(`/projects/${id}`), api(`/projects/${id}/render-check`), api('/renders')]);
        if (p.project.kind === 'flyer') { navigate(`/p/${id}/studio`, { replace: true }); return; }   // flyers are downloaded as pictures, never made into an MP4
        setProject(p.project); setCheck(c);
        // the last MP4 of this video, unless the video was edited after it was made (then make a new one)
        const last = list.renders.find((x) => x.projectId === id);
        setLastDone(list.renders.find((x) => x.projectId === id && x.status === 'done') || null);
        const rid = params.get('r') || (last && (!last.stale || ['queued', 'rendering'].includes(last.status)) ? last.id : null);
        if (rid) await loadRender(rid);
        else if (params.get('new') && c.ok !== false && !c.needsAd) autoStart.current = true;
      } catch (e) { setError(e.message); }
    })();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const active = render && ['queued', 'rendering'].includes(render.status);
  // "Generate & download" from the library: save the MP4 as soon as it is ready
  const autoDl = useRef(false);
  useEffect(() => {
    if (params.get('download') !== '1' || autoDl.current || render?.status !== 'done' || !render.videoUrl) return;
    autoDl.current = true;
    downloadVideo(render, project?.title || 'video', () => {}).catch(() => {});
  }, [render?.status]); // eslint-disable-line react-hooks/exhaustive-deps
  const autoStart = useRef(false);
  useEffect(() => { if (autoStart.current && check && !render && !busy) { autoStart.current = false; start(); } });   // "Generate Video" in the editor starts straight away
  usePolling(async () => {
    const r = await loadRender(render.id).catch(() => null);
    if (r?.status === 'done') refresh();
  }, 3000, active);   // every 3 s: fewer server calls (free plan), still feels live

  const start = async (adViewId) => {
    setBusy(true); setError(''); setAdOpen(false);
    try {
      const r = await api(`/projects/${id}/renders`, { method: 'POST', body: { adViewId } });
      setRender(r.render); setParams({ r: r.render.id }, { replace: true }); refresh();
    } catch (e) {
      if (e.data?.code === 'AD_REQUIRED') setAdOpen(true); else setError(e.message);
    } finally { setBusy(false); }
  };
  const begin = () => (check?.needsAd ? setAdOpen(true) : start());
  const retry = () => (render?.paidVia === 'ad' ? start(render.adViewId) : begin());

  const cancel = async () => {
    if (!confirm('Cancel this render? You get your video credit back.')) return;
    try { setRender((await api(`/renders/${render.id}/cancel`, { method: 'POST' })).render); refresh(); } catch (e) { setError(e.message); }
  };

  const downloadScript = () => {
    if (!script?.plain) return;
    const href = URL.createObjectURL(new Blob([script.plain], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = href;
    a.download = `${project.title || 'narration-script'}.txt`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  };

  if (!project || !check) return error ? <div className="mx-auto max-w-xl p-8"><Alert>{error}</Alert></div> : <PageLoader />;
  const user = check.user;
  const tooLong = check.ok === false;

  if (phone) {
    return (
      <div className="min-h-screen pt-2" style={{ background: 'var(--color-mdark)', fontFamily: 'var(--font-mbody)' }}>
        {error && <div className="px-5 pt-3"><Alert onClose={() => setError('')}>{error}</Alert></div>}
        <div className="mt-2">
          {active
            ? <PhoneProgress project={project} render={render} onCancel={cancel} />
            : <PhoneRender project={project} check={check} render={render} tooLong={tooLong} lastDone={lastDone} script={script} scriptError={scriptError}
                canShare={canShare} busy={busy} begin={begin} retry={retry} loadRender={loadRender} downloadScript={downloadScript} setCanShare={setCanShare} navigate={navigate} id={id} />}
        </div>
        <AdGate open={adOpen} projectId={id} onDone={(viewId) => start(viewId)} onCancel={() => setAdOpen(false)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="truncate text-xl font-extrabold sm:text-2xl">{project.title}</h1>
      </div>
      {error && <div className="mt-4"><Alert onClose={() => setError('')}>{error}</Alert></div>}

      <div className="mt-8">
        {render?.status === 'done' ? (
          <div className={`grid items-start gap-10 ${render.aspectRatio === '16:9' ? 'lg:grid-cols-[680px_1fr]' : 'md:grid-cols-[400px_1fr]'}`}>
            <div className="stage px-6 py-8"><VideoPhone src={render.videoUrl} poster={render.thumbnailUrl} aspect={render.aspectRatio} maxWidth={320} /><div className="stage-floor" /></div>
            <div className="md:pt-6">
              {render.stale && (
                <div className="mb-6 rounded-2xl border border-danfo/30 bg-danfo/10 p-4">
                  <p className="font-semibold">You changed this video after this MP4 was made.</p>
                  <Button size="lg" className="mt-3 w-full sm:w-auto" onClick={() => { setRender(null); begin(); }} loading={busy}>Render video again</Button>
                </div>
              )}
              <p className="text-sm font-semibold text-money">{render.stale ? 'Your last MP4' : 'Your video is ready'}</p>
              <h2 className="mt-1 text-3xl font-extrabold">Download and post it</h2>
              <p className="mt-2 text-ink-soft">{duration(render.durationSeconds)} · {ASPECTS[render.aspectRatio]?.w}×{ASPECTS[render.aspectRatio]?.h} MP4 · {(render.fileSize / 1e6).toFixed(1)} MB · plays on every phone.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <DownloadButton render={render} title={project.title} />
                {project.plan?.voiceover?.enabled && (script
                  ? <Button variant="outline" size="lg" onClick={downloadScript}>Download narration script</Button>
                  : <Button as={Link} to={`/p/${id}/studio`} variant="outline" size="lg">Open narration script</Button>)}
                {canShare && <Button variant="outline" size="lg" onClick={async () => setCanShare(await shareVideo(render, project.title))}>Share to WhatsApp</Button>}
              </div>
              {scriptError && <p className="mt-2 text-sm text-alert">Could not load the narration script: {scriptError}</p>}
              {!canShare && <p className="mt-2 text-sm text-ink-mute">Sharing isn't supported on this device. Download the MP4, then post it from your gallery.</p>}
              <div className="mt-10 flex flex-wrap gap-3 border-t border-ink/10 pt-6">
                <Button as={Link} to={`/p/${id}/studio`} variant="ghost">Edit and render again</Button>
                <Button as={Link} to="/new/video" variant="ghost">Make another video</Button>
              </div>
            </div>
          </div>
        ) : active ? (
          <Progress render={render} onCancel={cancel} />
        ) : (
          <div className="mx-auto max-w-lg">
            {render?.status === 'failed' && <div className="mb-4"><Alert>{publicMessage(render.error)}</Alert></div>}
            <div className="surface p-6 sm:p-8">
              <h2 className="text-2xl font-extrabold">Make your MP4</h2>
              <dl className="mt-5 space-y-3 text-[15px]">
                <div className="flex justify-between"><dt className="text-ink-soft">Length</dt><dd className="font-semibold">{duration(project.durationSeconds)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-ink-soft">Audio</dt><dd className="text-right font-semibold">{project.sfx === false ? 'None (sound is off)' : 'Included, as in the preview'}</dd></div>
                {project.plan?.voiceover?.enabled && <div className="flex justify-between gap-3"><dt className="text-ink-soft">Narration</dt><dd className="text-right font-semibold"><Link to={`/p/${id}/studio`} className="underline">Script for ElevenLabs or another generator</Link></dd></div>}
                <div className="flex justify-between"><dt className="text-ink-soft">Format</dt><dd className="font-semibold">{ASPECTS[project.aspectRatio]?.label} · {project.aspectRatio}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-soft">Frames</dt><dd className="font-semibold tabular-nums">{(project.durationSeconds * 30).toLocaleString()} at 30 fps</dd></div>
              </dl>

              <div className="mt-6 rounded-2xl bg-lilac p-4 text-sm">
                {tooLong ? <p className="text-alert">{check.error}</p>
                  : check.needsAd
                    ? <p>{user.plan === 'pro' ? `You've used all your Pro videos this month. ` : ''}Watch a 15-second ad to unlock this video. <Link to="/checkout" className="font-semibold underline">Go Pro</Link> to skip ads.</p>
                    : user.testMode ? <p>Test mode: no ad, no limit. Your video starts rendering straight away.</p>
                    : <p>Ad-free · uses 1 of your Pro videos ({user.proVideosRemaining} left this month).</p>}
              </div>
              {tooLong
                ? <Button as={Link} to="/checkout" size="lg" className="mt-5 w-full">Upgrade to Pro — {naira(5000)}/month</Button>
                : <Button size="lg" className="mt-5 w-full" onClick={render?.status === 'failed' ? retry : begin} loading={busy}>{check.needsAd ? 'Watch ad & ' : ''}{lastDone ? 'Render video again' : 'Generate Video'}</Button>}
              {lastDone && !tooLong && <button className="mt-3 w-full text-sm font-semibold text-ink-mute hover:text-ink" onClick={() => loadRender(lastDone.id)}>See my last video</button>}
            </div>
          </div>
        )}
      </div>
      <AdGate open={adOpen} projectId={id} onDone={(viewId) => start(viewId)} onCancel={() => setAdOpen(false)} />
    </div>
  );
}
