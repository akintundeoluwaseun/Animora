import { announceKind } from '../components/Shell.jsx';
import { deviceEngineOn, generateOnDevice } from '../engine/device.js';
import { publicMessage } from '../lib/errors.js';
// Page 2: live preview + edit by prompt + code view.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, ASPECTS, duration, shrinkImage } from '../lib.jsx';
import { Alert, PageLoader } from '../components/ui.jsx';
import { Button, Sheet } from '../ui/index.js';
import MicButton from '../components/MicButton.jsx';
import { FullView, LivePreview, goFull } from '../components/Preview.jsx';
import VoicePanel from '../components/VoicePanel.jsx';
import SoundPanel from '../components/SoundPanel.jsx';
import DownloadVideo from '../components/DownloadVideo.jsx';
import FlyerDownload from '../components/FlyerDownload.jsx';
import BuyCredits from '../components/BuyCredits.jsx';
import { enablePush } from '../lib/notify.js';

const SUGGESTIONS = ['Start by zooming into my logo', 'Make the text bigger', 'Use calmer, premium transitions', 'Make the price stand out more'];
const FLYER_SUGGESTIONS = ['Try a different layout', 'Make the headline shorter', 'Show the prices bigger', 'Use darker colours'];
// While the server makes the video: what it's doing now, and that it's safe to leave.
function Generating({ message, startedAt, pushOn, flyer }) {
  const what = flyer ? 'flyer' : 'video';
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const secs = startedAt ? Math.max(0, Math.round((now - new Date(startedAt).getTime()) / 1000)) : 0;
  return (
    <div className="grid min-h-[70dvh] place-items-center px-6 text-center">
      <div className="max-w-sm">
        <div className="stage mx-auto grid size-28 place-items-center !rounded-[2rem]">
          <img src="/animora-mark.png" width="56" height="56" alt="" className="animate-pulse" />
        </div>
        <p className="mt-6 text-2xl font-bold tracking-[-0.03em]" aria-live="polite">{message || `Making your ${what}`}…</p>
        <p className="mt-2 tabular-nums text-ink-mute">{secs >= 60 ? `${Math.floor(secs / 60)} min ${secs % 60} s` : `${secs} s`}</p>
        <div className="mx-auto mt-5 h-1 w-48 overflow-hidden rounded-full bg-lilac"><div className="gen-sweep h-full w-1/3 rounded-full bg-danfo" /></div>
        <p className="mt-6 text-sm leading-relaxed text-ink-soft">
          {pushOn ? `You can close Animora. We'll send a notification to this device when your ${what} is ready.` : `You can leave this page; your ${what} keeps being made. Allow notifications to get told when it is ready.`}
        </p>
      </div>
    </div>
  );
}

// When something is ready: a small corner note, never a full-screen box. It fades by itself.
function Feedback({ open, onClose }) {
  useEffect(() => { if (!open) return undefined; const t = setTimeout(onClose, 9000); return () => clearTimeout(t); }, [open, onClose]);
  if (!open) return null;
  return (
    <motion.div role="status" className="fixed bottom-[calc(96px+env(safe-area-inset-bottom))] left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-[14px] bg-ink px-4 py-3 text-sm text-white shadow-lg"
      initial={{ opacity: 0, y: 28, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 28 }}>
      <p className="min-w-0 flex-1">Ready. If you have any edits, go down and tell me what to change.</p>
      <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full text-white/70 hover:text-white">&#10005;</button>
    </motion.div>
  );
}

function EditPanel({ project, onUpdate }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);
  const history = project.editHistory || [];
  useEffect(() => { if (history.length) endRef.current?.scrollIntoView({ block: 'center' }); }, [history.length, busy]);

  const [pasting, setPasting] = useState(false);
  // paste a picture into the edit box: it is uploaded and named in the instruction so the AI can use it
  const onPaste = async (e) => {
    const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
    if (!f) return;
    e.preventDefault(); setPasting(true); setError('');
    try {
      const form = new FormData();
      const name = `pasted picture ${Date.now() % 10000}`;
      form.append('file', await shrinkImage(new File([f], `${name}.png`, { type: f.type }))); form.append('role', 'photo'); form.append('name', name);
      const { asset } = await api(`/projects/${project.id}/assets`, { method: 'POST', form });
      setText((t) => `${t ? `${t.trim()} ` : ''}(use the picture "${asset.name}")`);
    } catch (err) { setError(err.message); } finally { setPasting(false); }
  };

  const send = async (instruction) => {
    const msg = (instruction ?? text).trim();
    if (!msg || busy) return;
    setBusy(true); setError(''); setText('');
    try {
      const r = await api(`/projects/${project.id}/edit`, { method: 'POST', body: { instruction: msg } });
      onUpdate(r.project);
    } catch (e) { setError(e.message); setText(msg); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="studio-ideas" data-tap-ok>
        {(project.kind === 'flyer' ? FLYER_SUGGESTIONS : SUGGESTIONS).map((s) => <button key={s} disabled={busy} onClick={() => send(s)} className="chip press">{s}</button>)}
      </div>
      <div className="space-y-3 px-4 pb-4" aria-live="polite">
        {history.length === 0 && <p className="text-ink-soft">Tell me what to change, in your own words. {project.kind === 'flyer' ? "I'll update the flyer" : "I'll update the video"} and you'll see it straight away.</p>}
        {history.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : ''}`}>
            <div className={`max-w-[88%] px-4 py-2.5 text-[15px] ${m.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>{m.text}</div>
          </div>
        ))}
        {busy && <div className="flex"><div className="bubble-ai typing px-4 py-3.5"><span /><span /><span /></div></div>}
        <div ref={endRef} />
      </div>
      <div className="studio-composer m-fixed">
        {error && <div className="mb-2"><Alert onClose={() => setError('')}>{error}</Alert></div>}
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} onPaste={onPaste} placeholder={pasting ? 'Adding your picture…' : 'Tell me what to change'} aria-label="Describe a change" enterKeyHint="send"
            className="h-12 min-w-0 flex-1 rounded-2xl border border-ink/15 bg-paper px-4 text-[16px] focus:border-ink focus:outline-none" />
          <MicButton onText={(t) => setText((x) => (x.trim() ? `${x.trim()} ${t}` : t))} onError={setError} />
          <Button type="submit" loading={busy} disabled={!text.trim()}>Apply</Button>
        </form>
      </div>
    </>
  );
}

function CodePanel({ project, onUpdate }) {
  const [code, setCode] = useState(project.code);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setCode(project.code); }, [project.code]);
  const save = async () => {
    setBusy(true); setProblems(null); setSaved(false);
    try { const r = await api(`/projects/${project.id}/code`, { method: 'PUT', body: { html: code } }); onUpdate(r.project); setSaved(true); }
    catch (e) { setProblems(e.data?.problems || [e.message]); } finally { setBusy(false); }
  };
  return (
    <div className="flex h-full flex-col p-4">
      <p className="mb-2 text-sm text-ink-soft">The AI-written HTML/CSS/GSAP code. Edit it directly if you know code; it's checked before saving.</p>
      <textarea value={code} onChange={(e) => { setCode(e.target.value); setSaved(false); }} spellCheck={false} aria-label="Animation code"
        className="min-h-0 flex-1 resize-none rounded-2xl bg-[#14102E] p-3 font-mono text-xs leading-relaxed text-[#E8E4FF] focus:outline-none" />
      {problems && <div className="mt-2"><Alert>{problems.map((p) => <div key={p}>• {p}</div>)}</Alert></div>}
      {saved && <div className="mt-2"><Alert kind="success">Saved. The preview has been updated.</Alert></div>}
      <div className="mt-3 flex gap-2">
        <Button onClick={save} loading={busy} disabled={code === project.code}>Save code</Button>
        <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(code)}>Copy</Button>
      </div>
    </div>
  );
}

// "Adjust": change the size, colours, text size and speed with a tap, instantly, without typing to the AI.
const SIZES_VIDEO = [['9:16', 'Status / TikTok'], ['1:1', 'Square'], ['4:5', 'Feed post'], ['16:9', 'YouTube']];
const SIZES_FLYER = [['4:5', 'Feed post'], ['9:16', 'Status / Story'], ['1:1', 'Square'], ['A4', 'Print A4']];
const COLOR_FIELDS = [['primary', 'Main colour'], ['secondary', 'Second colour'], ['background', 'Background'], ['text', 'Text']];
function AdjustPanel({ project, onUpdate }) {
  const flyer = project.kind === 'flyer';
  const [look, setLook] = useState(null);
  const [cols, setCols] = useState({});
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { api(`/projects/${project.id}/look`).then((l) => { setLook(l); setCols(l.colors || {}); }).catch(() => setLook({})); }, [project.id, project.code]);
  const apply = async (key, changes) => {
    setBusy(key); setErr(''); setMsg('');
    try { const r = await api(`/projects/${project.id}/adjust`, { method: 'POST', body: changes }); onUpdate(r.project); setMsg(r.summary); }
    catch (e) { setErr(e.message); } finally { setBusy(''); }
  };
  const changedCols = Object.fromEntries(Object.entries(cols).filter(([k, v]) => v && look?.colors?.[k] && v.toLowerCase() !== String(look.colors[k]).toLowerCase()));
  const chip = (on) => `press min-h-12 rounded-xl border px-3 py-2.5 text-left text-sm ${on ? 'border-ink bg-ink text-paper' : 'border-ink/12'}`;
  return (
    <div className="space-y-6 pb-2">
      {msg && <p className="rounded-xl bg-money/10 px-3 py-2 text-sm font-semibold text-ink" role="status">{msg} Undo is under the preview.</p>}
      {err && <Alert onClose={() => setErr('')}>{err}</Alert>}
      <div>
        <h3 className="font-bold">Size</h3>
        <p className="text-sm text-ink-mute">Same design, new shape. Your words and shots stay.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(flyer ? SIZES_FLYER : SIZES_VIDEO).map(([v, l]) => (
            <button key={v} type="button" disabled={!!busy || project.aspectRatio === v} onClick={() => apply('size', { aspect: v })} className={chip(project.aspectRatio === v)} aria-pressed={project.aspectRatio === v}>
              <span className="block font-semibold">{busy === 'size' ? '…' : v}</span><span className="block text-xs opacity-70">{l}</span>
            </button>
          ))}
        </div>
      </div>
      {look?.themes?.length > 0 && (
        <div>
          <h3 className="font-bold">Look</h3>
          <p className="text-sm text-ink-mute">A whole new style: fonts, colours and background. Your words stay.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {look.themes.map((t) => {
              const on = look.theme === t.key;
              return (
                <button key={t.key} type="button" disabled={!!busy || on} onClick={() => apply('theme', { theme: t.key })} className={`${chip(on)} flex items-center gap-2.5`} aria-pressed={on}>
                  <span className="flex shrink-0 overflow-hidden rounded-md border border-ink/10" aria-hidden="true">
                    {[t.colors?.background, t.colors?.primary, t.colors?.secondary].map((c, i) => <i key={i} className="block h-6 w-3" style={{ background: c }} />)}
                  </span>
                  <span className="min-w-0 truncate font-semibold">{busy === 'theme' ? '…' : t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {!flyer && look?.story && (
        <div>
          <h3 className="font-bold">Sound</h3>
          <p className="text-sm text-ink-mute">{look.music === 'all' && look.song ? `Playing "${look.song}". Free to use (public domain).` : 'Free songs that suit your video, cut on the beat.'}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[['all', 'Music + effects'], ['another', 'Another song'], ['sfx', 'Effects only'], ['none', 'No sound']].map(([v, l]) => {
              const on = v !== 'another' && look.music === v;
              return <button key={v} type="button" disabled={!!busy || on || (v === 'another' && look.music !== 'all')} onClick={() => apply('music', { music: v })} className={chip(on)} aria-pressed={on}><span className="block text-center font-semibold">{busy === 'music' ? '…' : l}</span></button>;
            })}
          </div>
        </div>
      )}
      {!flyer && look && !look.story && (
        <div>
          <h3 className="font-bold">Background music</h3>
          <p className="text-sm text-ink-mute">Plays quietly under the sound effects.</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[['none', 'None'], ['piano', 'Soft piano'], ['soft', 'Soft music']].map(([v, l]) => {
              const on = (look.music || 'none') === v;
              return <button key={v} type="button" disabled={!!busy || on} onClick={() => apply('music', { music: v })} className={chip(on)} aria-pressed={on}><span className="block text-center font-semibold">{busy === 'music' ? '…' : l}</span></button>;
            })}
          </div>
        </div>
      )}
      <div>
        <h3 className="font-bold">Colours</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {COLOR_FIELDS.filter(([k]) => !look?.story || ['primary', 'secondary'].includes(k)).map(([k, l]) => (
            <label key={k} className="flex min-h-12 items-center gap-2 rounded-xl border border-ink/12 px-2.5 py-2 text-sm">
              <input type="color" value={cols[k] && /^#[0-9a-f]{6}$/i.test(cols[k]) ? cols[k] : '#000000'} onChange={(e) => setCols((c) => ({ ...c, [k]: e.target.value }))} className="size-8 cursor-pointer rounded-lg border-0 bg-transparent p-0" aria-label={l} />
              <span>{l}</span>
            </label>
          ))}
        </div>
        <Button className="mt-3" disabled={!Object.keys(changedCols).length || !!busy} loading={busy === 'colors'} onClick={() => apply('colors', { colors: changedCols })}>Apply colours</Button>
      </div>
      {!flyer && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-bold">Text size</h3>
            <div className="mt-2 flex gap-2">
              <Button variant="secondary" disabled={!!busy} onClick={() => apply('text', { textScale: 0.88 })}>Smaller</Button>
              <Button variant="secondary" disabled={!!busy} onClick={() => apply('text', { textScale: 1.14 })}>Bigger</Button>
            </div>
          </div>
          <div>
            <h3 className="font-bold">Speed</h3>
            <div className="mt-2 flex gap-2">
              <Button variant="secondary" disabled={!!busy} onClick={() => apply('speed', { speed: 0.85 })}>Slower</Button>
              <Button variant="secondary" disabled={!!busy} onClick={() => apply('speed', { speed: 1.18 })}>Faster</Button>
            </div>
          </div>
        </div>
      )}
      <p className="text-sm text-ink-mute">For anything else (words, pictures, scenes), say it in the box at the bottom.</p>
    </div>
  );
}

export default function Studio() {
  const [full, setFull] = useState(false);   // full-screen view of the flyer / video
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [project, setProject] = useState(null);
  useEffect(() => { if (project) announceKind(project.kind || 'video', project); }, [project?.kind, project?.title, !!project?.plan, !!project?.code, !!project]); // eslint-disable-line react-hooks/exhaustive-deps
  const [canRender, setCanRender] = useState(true);
  useEffect(() => { api('/status').then((st) => setCanRender(st.render !== false)).catch(() => {}); }, []);
  const [sheet, setSheet] = useState('');   // which bottom sheet is open: look | sound | voice | plan | more
  const [again, setAgain] = useState(false);
  const [pInfo, setPInfo] = useState(null);   // the preview's sound events and length (for the Sound tab)
  const [pTime, setPTime] = useState(0);
  const control = useRef(null);
  const sheetRef = useRef(sheet); sheetRef.current = sheet;
  const lastPT = useRef(0);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const started = useRef(false);
  const [askOpen, setAskOpen] = useState(false);
  const [needBuy, setNeedBuy] = useState(false);
  const asked = useRef(new Set());   // ask once per version
  const ask = (code) => { if (code && !asked.current.has(code)) { asked.current.add(code); setAskOpen(true); } };

  const [pushOn, setPushOn] = useState(() => typeof Notification !== 'undefined' && Notification.permission === 'granted');
  const poll = useRef(null);
  const watch = () => {
    clearInterval(poll.current);
    setGenerating(true);
    poll.current = setInterval(async () => {
      try {
        const r = await api(`/projects/${id}`);
        setProject(r.project);
        const g = r.project.gen;
        if (!g || g.state !== 'working') {
          clearInterval(poll.current); setGenerating(false); setParams({}, { replace: true });
          if (g?.state === 'failed') setError(g.error || "Your video didn't finish. Press Make my video to try again.");
          else if (g?.message) setNotice(g.message);
          if (r.project.plan?.voiceover?.enabled) setSheet(/ANIMORA_PREMIUM/.test(r.project.code || '') ? 'sound' : 'voice');
        }
      } catch { /* network blip: keep checking */ }
    }, 2500);
  };
  useEffect(() => () => clearInterval(poll.current), []);

  const generate = async (kind = project?.kind) => {
    setError(''); setNotice('');
    if (deviceEngineOn() && kind !== 'flyer') {   // the app makes the film itself; only the AI's thinking goes online
      setGenerating(true);
      try {
        const r = await generateOnDevice(id);
        setProject(r.project); setParams({}, { replace: true });
        if (r.project.gen?.message) setNotice(r.project.gen.message);
      } catch (e) { if (e.data?.code === 'NEED_CREDITS') setNeedBuy(true); else setError(e.message || 'Something went wrong making the video. Press Make my video to try again.'); }
      setGenerating(false);
      return;
    }
    enablePush().then(setPushOn);
    try {
      const r = await api(`/projects/${id}/generate`, { method: 'POST' });
      setProject(r.project);
      watch();
    } catch (e) { if (e.data?.code === 'NEED_CREDITS') setNeedBuy(true); else setError(e.message); setGenerating(false); }
  };

  useEffect(() => {
    api(`/projects/${id}`).then((r) => {
      setProject(r.project);
      if (r.project.gen?.state === 'working') { started.current = true; watch(); return; }   // still being made (e.g. after closing the app)
      if (!started.current && r.project.plan && (params.get('generate') === '1' || !r.project.code)) { started.current = true; generate(r.project.kind); }
    }).catch((e) => setError(e.message));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // no thumbnail yet (made online without Chrome): take a still of the video in the browser and save it
  const thumbFor = useRef('');
  useEffect(() => {
    if (!project?.code || project.thumbnailUrl || generating || thumbFor.current === project.code) return;
    thumbFor.current = project.code;
    const t = setTimeout(async () => {
      try {
        const { snapshot } = await import('../lib/exportVideo.js');
        const { prepareHtml } = await import('../components/Preview.jsx');
        const blob = await snapshot({ html: prepareHtml(project.code), aspect: project.aspectRatio });
        if (!blob) return;
        const form = new FormData(); form.append('file', blob, 'thumb.jpg');
        const r = await api(`/projects/${id}/thumbnail`, { method: 'POST', form });
        setProject((p) => (p ? { ...p, thumbnailUrl: r.thumbnailUrl } : p));
      } catch { /* the thumbnail is optional */ }
    }, 2500);   // fewer server calls while the AI works
    return () => clearTimeout(t);
  }, [project?.code, project?.thumbnailUrl, generating]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (project?.kind !== 'flyer' || !project.code || generating || full) return undefined;   // never pops up over full screen
    const t = setTimeout(() => ask(project.code), 4000);
    return () => clearTimeout(t);
  }, [project?.code, generating, full]); // eslint-disable-line react-hooks/exhaustive-deps

  const undo = async () => { try { setProject((await api(`/projects/${id}/undo`, { method: 'POST' })).project); } catch (e) { setError(e.message); } };

  if (!project) return error ? <div className="p-6"><Alert>{error}</Alert></div> : <PageLoader />;
  if (!project.plan) {
    return <div className="p-6 text-center"><p className="text-ink-soft">Plan your video first.</p><Button as={Link} to={`/p/${id}/plan`} className="mt-4">Answer the questions</Button></div>;
  }
  const flyer = project.kind === 'flyer';
  if (generating) return <Generating message={project.gen?.message} startedAt={project.gen?.startedAt} pushOn={pushOn} flyer={flyer} />;
  const makeFlyer = async () => {
    setError('');
    try { enablePush().then(setPushOn); const r = await api(`/projects/${id}/flyer`, { method: 'POST', body: {} }); navigate(`/p/${r.project.id}/studio`); }
    catch (e) { if (e.data?.code === 'NEED_CREDITS') setNeedBuy(true); else setError(e.message); }
  };

  const premium = /ANIMORA_PREMIUM/.test(project.code || '');
  const sheets = [
    ['look', 'Look', 'M4 6h16M4 12h10M4 18h6'],
    !flyer && ['sound', premium ? 'Sound & voice' : 'Sound', 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6'],
    !flyer && !premium && ['voice', 'Script', 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h4'],
    !flyer && !premium && ['plan', 'Scenes', 'M3 6h18v12H3zM9 6v12M15 6v12'],
  ].filter(Boolean);
  const aspect = ASPECTS[project.aspectRatio] || ASPECTS['9:16'];
  const previewW = Math.round(Math.min(340, 350 * (aspect.w / aspect.h)));
  const closeSheet = () => setSheet('');
  const icon = (d) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  const sheetTitle = { look: 'Size & look', sound: premium ? 'Sound & voice' : 'Sound', voice: 'Narration script', plan: 'Scenes', more: 'More' }[sheet];

  return (
    <div className="studio-screen">
      <div className="px-4">
        <p className="truncate text-sm text-ink-mute">{flyer ? 'Flyer' : duration(project.durationSeconds)} · {aspect.label}</p>
        <BuyCredits open={needBuy} onClose={() => setNeedBuy(false)} reason="You've used your free videos" />
        <Feedback open={askOpen} onClose={() => setAskOpen(false)} />
        {error && <div className="mt-3"><Alert onClose={() => setError('')}>{error}</Alert></div>}
        {notice && <div className="mt-3"><Alert kind="warn" onClose={() => setNotice('')}>{publicMessage(notice)}</Alert></div>}
      </div>

      {full && project.code && <FullView html={project.code} aspect={project.aspectRatio} still={flyer} onClose={() => setFull(false)} />}
      {project.code ? (
        <>
          <section aria-label="Preview" className="stage studio-stage">
            <LivePreview html={project.code} aspect={project.aspectRatio} maxWidth={previewW} still={flyer}
              onEnded={flyer ? undefined : () => { if (!full) ask(project.code); }}
              sound={project.sfx !== false} onInfo={setPInfo} onTime={(x) => { if (sheetRef.current === 'sound' && Math.abs(x - lastPT.current) > 0.08) { lastPT.current = x; setPTime(x); } }} controlRef={control}
              onSoundChange={async (on) => { setProject((p) => ({ ...p, sfx: on })); try { const r = await api(`/projects/${id}`, { method: 'PATCH', body: { sfx: on } }); setProject((p) => ({ ...p, code: r.project.code, sfx: r.project.sfx })); } catch { /* keep the local choice */ } }} />
          </section>

          <div className="studio-tools" role="group" aria-label="Change this design">
            {sheets.map(([k, l, d]) => <button key={k} type="button" className="press" onClick={() => setSheet(k)}>{icon(d)}<span>{l}</span></button>)}
            <button type="button" className="press" onClick={() => setSheet('more')}>{icon('M5 12h.01M12 12h.01M19 12h.01')}<span>More</span></button>
          </div>

          <div className="px-4">
            {flyer ? <FlyerDownload project={project} size="lg" className="mt-1" />
              : canRender ? <Button size="lg" full onClick={() => navigate(`/p/${id}/render?new=1`)}>{project.status === 'rendered' ? 'Render video again' : 'Generate Video'}</Button>
                : <DownloadVideo project={project} size="lg" className="w-full" />}
          </div>

          <h2 className="px-4 pb-2 pt-6 text-[15px] font-semibold text-ink-soft">Ask for a change</h2>
          <EditPanel project={project} onUpdate={setProject} />

          <Sheet open={!!sheet} onClose={closeSheet} title={sheetTitle}>
            {sheet === 'look' && <AdjustPanel project={project} onUpdate={setProject} />}
            {sheet === 'voice' && <VoicePanel project={project} />}
            {sheet === 'sound' && <SoundPanel project={project} onUpdate={setProject} info={pInfo} time={pTime} control={control} />}
            {sheet === 'plan' && (
              <div>
                <ol className="space-y-2">
                  {project.plan.scenes.map((sc) => (
                    <li key={sc.id} className="rounded-2xl bg-lilac p-3.5 text-sm">
                      <p className="tabular-nums text-ink-mute">{sc.start}–{sc.end}s · {sc.purpose}</p>
                      <p className="mt-0.5 font-semibold">{[].concat(sc.on_screen_text).filter(Boolean).join(' · ')}</p>
                      {sc.images?.length > 0 && <p className="mt-1 text-ink-soft">🖼 {sc.images.map((im) => `${im.asset} (${String(im.placement || '').split(',')[0]})`).join(', ')}</p>}
                      {sc.voiceover && <p className="mt-1 italic text-ink-soft">🎙 “{sc.voiceover}”</p>}
                    </li>
                  ))}
                </ol>
                <Button as={Link} to={`/p/${id}/plan`} variant="secondary" full className="mt-4">Change my answers</Button>
              </div>
            )}
            {sheet === 'more' && (
              <div className="grid gap-2">
                <Button variant="secondary" onClick={() => { closeSheet(); goFull(project.aspectRatio); setFull(true); }}>Full screen</Button>
                <Button variant="secondary" onClick={() => { closeSheet(); undo(); }} disabled={!project.versions}>Undo last change</Button>
                {!flyer && <Button as={Link} to={`/p/${id}/plan`} variant="secondary">Edit video brief</Button>}
                {!flyer && <Button variant="secondary" onClick={() => { closeSheet(); makeFlyer(); }}>Make a flyer from this</Button>}
                <Button variant="secondary" onClick={() => { closeSheet(); setAgain(true); }}>{flyer ? 'Design it again' : 'Write the animation again'}</Button>
              </div>
            )}
          </Sheet>
          <Sheet open={again} onClose={() => setAgain(false)} title={flyer ? 'Design the flyer again?' : 'Write the animation again?'}>
            <p className="mb-4 text-ink-soft">{flyer ? 'You get a new layout and words.' : 'It is rewritten from your plan, so your edits are replaced.'} You can undo it afterwards.</p>
            <div className="grid gap-2">
              <Button onClick={() => { setAgain(false); generate(); }}>{flyer ? 'Design it again' : 'Write it again'}</Button>
              <Button variant="ghost" onClick={() => setAgain(false)}>Keep what I have</Button>
            </div>
          </Sheet>
        </>
      ) : (
        <div className="px-4 pt-10 text-center"><Button size="lg" full onClick={() => generate()}>{flyer ? 'Make my flyer' : 'Make my video'}</Button></div>
      )}
    </div>
  );
}
