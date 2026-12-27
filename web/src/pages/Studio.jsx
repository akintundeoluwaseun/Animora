import { announceKind, usePhone } from '../components/Shell.jsx';
import { publicMessage } from '../lib/errors.js';
// Page 2: live preview + edit by prompt + code view.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, ASPECTS, duration, shrinkImage } from '../lib.jsx';
import { Alert, Button, Modal, PageLoader, Spinner } from '../components/ui.jsx';
import MicButton from '../components/MicButton.jsx';
import { FullView, LivePreview, goFull } from '../components/Preview.jsx';
import VoicePanel from '../components/VoicePanel.jsx';
import DownloadVideo from '../components/DownloadVideo.jsx';
import FlyerDownload from '../components/FlyerDownload.jsx';
import BuyCredits from '../components/BuyCredits.jsx';
import { enablePush } from '../lib/notify.js';
import { KindBadge } from './Dashboard.jsx';

const SUGGESTIONS = ['Start by zooming into my logo', 'Make the text bigger', 'Use calmer, premium transitions', 'Make the price stand out more'];
const FLYER_SUGGESTIONS = ['Try a different layout', 'Make the headline shorter', 'Show the prices bigger', 'Use darker colours'];
// While the server makes the video: what it's doing now, and that it's safe to leave.
function Generating({ message, startedAt, pushOn, flyer }) {
  const what = flyer ? 'flyer' : 'video';
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const secs = startedAt ? Math.max(0, Math.round((now - new Date(startedAt).getTime()) / 1000)) : 0;
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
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

// After the person watches to the end (or the flyer is ready): happy with it, or tell the AI what to change.
function Feedback({ open, project, onClose, onUpdate, onHappy }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const flyer = project.kind === 'flyer';
  const chips = flyer ? ['Make the headline bigger', 'Try a different layout', 'Use my photos more'] : ['Make it slower and calmer', 'Make the text bigger', 'Show my logo more', 'Change the ending'];
  const send = async () => {
    const msg = text.trim(); if (!msg || busy) return;
    setBusy(true); setError('');
    try { const r = await api(`/projects/${project.id}/edit`, { method: 'POST', body: { instruction: msg }, timeoutMs: 170000 }); onUpdate(r.project); setText(''); onClose(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={() => !busy && onClose()} label="How is it?">
      {busy ? (
        <div className="py-8 text-center"><Spinner className="mx-auto size-8" /><p className="mt-3 font-semibold">Changing your {flyer ? 'flyer' : 'video'}…</p><p className="mt-1 text-sm text-ink-mute">Animora is working on your change. This takes about 20 to 60 seconds.</p></div>
      ) : (
        <>
          <h2 className="text-xl font-bold">How is it?</h2>
          <p className="mt-1 text-sm text-ink-soft">Not quite right? Tell Animora what to change, in your own words. Say everything at once; it does all of it in one go.</p>
          <div className="mt-4 flex items-start gap-2">
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} autoFocus aria-label="What should change?"
              placeholder={flyer ? 'e.g. "Put the prices in big circles and use my second photo"' : 'e.g. "Slow down the start, make the logo bigger, and end with my phone number"'}
              className="min-w-0 flex-1 resize-none rounded-[12px] border border-ink/15 bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-ink/40" />
            <MicButton onText={(t) => setText((x) => `${x ? `${x.trim()} ` : ''}${t}`)} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map((c) => <button key={c} type="button" className="chip press !px-3 !py-1.5 !text-xs" onClick={() => setText((x) => (x ? `${x.trim()}. ${c}` : c))}>{c}</button>)}
          </div>
          {error && <p className="mt-3 text-sm text-alert" role="alert">{publicMessage(error)}</p>}
          <div className="mt-5 flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={onHappy}>{flyer ? 'Looks good' : 'Looks good, make the MP4'}</Button>
            <Button className="flex-1" onClick={send} disabled={!text.trim()}>Make the change</Button>
          </div>
        </>
      )}
    </Modal>
  );
}

function EditPanel({ project, onUpdate, dark }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);
  const history = project.editHistory || [];
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [history.length, busy]);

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
      // Edits can call the AI, which may try a couple of models before it's done or falls back;
      // give it real room (the default api() ceiling still guarantees this can never hang forever).
      const r = await api(`/projects/${project.id}/edit`, { method: 'POST', body: { instruction: msg }, timeoutMs: 170000 });
      onUpdate(r.project);
    } catch (e) { setError(e.message); setText(msg); } finally { setBusy(false); }
  };

  return (
    <div className="flex h-full flex-col" style={dark ? { color: 'var(--color-mtext)' } : undefined}>
      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {history.length === 0 && <p className={dark ? 'text-[var(--color-mmute)]' : 'text-ink-soft'}>Tell me what to change, in your own words. {project.kind === 'flyer' ? "I'll update the flyer" : "I'll update the video"} and you'll see it straight away.</p>}
        {history.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : ''}`}>
            <div className={`max-w-[88%] px-4 py-2.5 text-[15px] ${m.role === 'user' ? 'bubble-user' : 'bubble-ai'}`} style={dark && m.role !== 'user' ? { background: 'var(--color-mcard)', color: 'var(--color-mtext)', border: '1px solid var(--color-mborder)' } : undefined}>{m.text}</div>
          </div>
        ))}
        {busy && <div className="flex"><div className="bubble-ai typing px-4 py-3.5" style={dark ? { background: 'var(--color-mcard)', border: '1px solid var(--color-mborder)' } : undefined}><span /><span /><span /></div></div>}
        <div ref={endRef} />
      </div>
      <div className={dark ? 'p-3' : 'border-t border-ink/8 bg-lilac/40 p-3'} style={dark ? { background: 'var(--color-mpanel)', borderTop: '1px solid var(--color-mborder)' } : undefined}>
        {error && <div className="mb-2"><Alert onClose={() => setError('')}>{error}</Alert></div>}
        <div className="mb-2 flex flex-wrap gap-1.5">
          {(project.kind === 'flyer' ? FLYER_SUGGESTIONS : SUGGESTIONS).map((s) => (
            <button key={s} disabled={busy} onClick={() => send(s)} className={dark ? 'press rounded-full px-3 py-1.5 text-xs font-semibold' : 'chip press !px-3 !py-1.5 !text-xs'}
              style={dark ? { background: 'var(--color-mcard)', border: '1px solid var(--color-mborder)', color: 'var(--color-mtext)' } : undefined}>{s}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} onPaste={onPaste} placeholder={pasting ? 'Adding your picture…' : 'Say what to change…'} aria-label="Describe a change"
            className={dark ? 'h-[52px] flex-1 rounded-[18px] px-4 text-[16px] focus:outline-none' : 'h-12 flex-1 rounded-[10px] border border-ink/15 bg-white px-4 text-[15px] focus:border-ink focus:outline-none'}
            style={dark ? { background: 'var(--color-mcard)', border: '1px solid var(--color-mborder)', color: 'var(--color-mtext)' } : undefined} />
          <MicButton onText={(t) => setText((x) => (x.trim() ? `${x.trim()} ${t}` : t))} onError={setError} />
          <Button type="submit" variant="dark" className="h-12" loading={busy} disabled={!text.trim()}>Apply</Button>
        </form>
      </div>
    </div>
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
        <Button variant="dark" size="sm" onClick={save} loading={busy} disabled={code === project.code}>Save code</Button>
        <Button variant="ghost" size="sm" onClick={() => navigator.clipboard?.writeText(code)}>Copy</Button>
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
  const chip = (on) => `press rounded-xl border px-3 py-2.5 text-left text-sm ${on ? 'border-ink bg-ink text-white' : 'border-ink/12 bg-white hover:border-ink/30'}`;
  return (
    <div className="h-full space-y-6 overflow-y-auto p-4">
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
      {!flyer && look && (
        <div>
          <h3 className="font-bold">Background music</h3>
          <p className="text-sm text-ink-mute">{look.music === 'auto' && look.musicTitle ? `Now playing: ${look.musicTitle}.` : 'Plays quietly under the sound effects.'}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[['none', 'None'], ['auto', 'Auto-pick'], ['piano', 'Soft piano'], ['soft', 'Soft music']].map(([v, l]) => {
              const on = (look.music || 'none') === v;
              return <button key={v} type="button" disabled={!!busy || on} onClick={() => apply('music', { music: v })} className={chip(on)} aria-pressed={on}><span className="block text-center font-semibold">{busy === 'music' ? '…' : l}</span></button>;
            })}
          </div>
          {look.music === 'auto' && (
            <Button size="sm" variant="ghost" className="mt-2" disabled={!!busy} loading={busy === 'music'} onClick={() => apply('music', { music: 'shuffle' })}>Shuffle music</Button>
          )}
        </div>
      )}
      <div>
        <h3 className="font-bold">Colours</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {COLOR_FIELDS.map(([k, l]) => (
            <label key={k} className="flex items-center gap-2 rounded-xl border border-ink/12 bg-white px-2.5 py-2 text-sm">
              <input type="color" value={cols[k] && /^#[0-9a-f]{6}$/i.test(cols[k]) ? cols[k] : '#000000'} onChange={(e) => setCols((c) => ({ ...c, [k]: e.target.value }))} className="size-8 cursor-pointer rounded-lg border-0 bg-transparent p-0" aria-label={l} />
              <span>{l}</span>
            </label>
          ))}
        </div>
        <Button size="sm" className="mt-3" disabled={!Object.keys(changedCols).length || !!busy} loading={busy === 'colors'} onClick={() => apply('colors', { colors: changedCols })}>Apply colours</Button>
      </div>
      {!flyer && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-bold">Text size</h3>
            <div className="mt-2 flex gap-2">
              <Button variant="outline" size="sm" disabled={!!busy} onClick={() => apply('text', { textScale: 0.88 })}>Smaller</Button>
              <Button variant="outline" size="sm" disabled={!!busy} onClick={() => apply('text', { textScale: 1.14 })}>Bigger</Button>
            </div>
          </div>
          <div>
            <h3 className="font-bold">Speed</h3>
            <div className="mt-2 flex gap-2">
              <Button variant="outline" size="sm" disabled={!!busy} onClick={() => apply('speed', { speed: 0.85 })}>Slower</Button>
              <Button variant="outline" size="sm" disabled={!!busy} onClick={() => apply('speed', { speed: 1.18 })}>Faster</Button>
            </div>
          </div>
        </div>
      )}
      <p className="text-xs text-ink-mute">For anything else (words, pictures, scenes), use the Edit tab and say it in your own words.</p>
    </div>
  );
}

// --- Phone Studio (dark/yellow mobile look, from the pre-existing design): same project state, same
// /adjust, /edit and /look calls as AdjustPanel/EditPanel above -- only the chrome is new.
function DarkSheet({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0" style={{ background: 'rgba(5,4,10,.66)' }} onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-[30px] px-6 pb-8 pt-2.5"
        style={{ background: 'var(--color-mcard)', borderTop: '1px solid var(--color-mborder)', color: 'var(--color-mtext)', fontFamily: 'var(--font-mbody)' }}>
        <div className="mx-auto mb-4 h-[5px] w-10 rounded-full" style={{ background: 'var(--color-mborder)' }} />
        <h2 className="mb-4 text-[28px] font-extrabold" style={{ fontFamily: 'var(--font-mdisplay)', letterSpacing: '-.04em' }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

function LookSheet({ open, onClose, project, onUpdate }) {
  const flyer = project.kind === 'flyer';
  const [look, setLook] = useState(null);
  const [busy, setBusy] = useState('');
  useEffect(() => { if (open) api(`/projects/${project.id}/look`).then(setLook).catch(() => setLook({})); }, [open, project.id]);
  const apply = async (key, changes) => {
    setBusy(key);
    try { const r = await api(`/projects/${project.id}/adjust`, { method: 'POST', body: changes }); onUpdate(r.project); }
    catch { /* shown via the main error banner on next interaction */ } finally { setBusy(''); }
  };
  return (
    <DarkSheet open={open} onClose={onClose} title="Look">
      <b className="text-sm" style={{ color: 'var(--color-mmute)' }}>Shape</b>
      <div className="my-2 mb-5 grid grid-cols-4 gap-2">
        {(flyer ? SIZES_FLYER : SIZES_VIDEO).map(([v]) => {
          const on = project.aspectRatio === v;
          return (
            <button key={v} type="button" disabled={!!busy || on} onClick={() => apply('size', { aspect: v })}
              className="flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-2xl"
              style={{ border: on ? '2px solid var(--color-danfo)' : '1px solid var(--color-mborder)', background: on ? 'rgba(85,70,255,.22)' : 'var(--color-ink2, #211D2D)' }} aria-pressed={on}>
              <span className="block h-5 w-5 rounded border-2" style={{ borderColor: on ? 'var(--color-mviolet)' : 'var(--color-mmute)' }} />
              <span className="text-xs font-bold">{busy === 'size' ? '…' : v}</span>
            </button>
          );
        })}
      </div>
      {look?.themes?.length > 0 && (
        <>
          <b className="text-sm" style={{ color: 'var(--color-mmute)' }}>Style</b>
          <div className="my-2 mb-5 grid grid-cols-3 gap-2">
            {look.themes.map((t) => {
              const on = look.theme === t.key;
              return (
                <button key={t.key} type="button" disabled={!!busy || on} onClick={() => apply('theme', { theme: t.key })} className="overflow-hidden rounded-2xl text-left" aria-pressed={on}
                  style={{ border: on ? '2px solid var(--color-maccent)' : '1px solid var(--color-mborder)' }}>
                  <div className="flex h-[62px] items-end p-2.5 text-2xl font-extrabold" style={{ background: `linear-gradient(150deg, ${t.colors?.background || '#1B1446'}, ${t.colors?.primary || '#0D0B14'})`, color: t.colors?.secondary || '#FFC21A', fontFamily: 'var(--font-mdisplay)', letterSpacing: '-.04em' }}>Aa</div>
                  <div className="px-2.5 py-2 text-[13px] font-bold" style={{ background: 'var(--color-ink2, #211D2D)' }}>{busy === 'theme' ? '…' : t.label}</div>
                </button>
              );
            })}
          </div>
        </>
      )}
      <button type="button" onClick={onClose} className="min-h-14 w-full rounded-[20px] text-[17px] font-bold" style={{ background: 'var(--color-maccent)', color: 'var(--color-mink)' }}>Done</button>
    </DarkSheet>
  );
}

function SoundSheet({ open, onClose, project, onUpdate, onSoundChange }) {
  const flyer = project.kind === 'flyer';
  const [look, setLook] = useState(null);
  const [busy, setBusy] = useState('');
  useEffect(() => { if (open) api(`/projects/${project.id}/look`).then(setLook).catch(() => setLook({})); }, [open, project.id]);
  const apply = async (key, changes) => {
    setBusy(key);
    try { const r = await api(`/projects/${project.id}/adjust`, { method: 'POST', body: changes }); onUpdate(r.project); }
    catch { /* best-effort */ } finally { setBusy(''); }
  };
  return (
    <DarkSheet open={open} onClose={onClose} title="Sound">
      {!flyer && (
        <label className="mb-5 flex items-center justify-between rounded-2xl px-4 py-3.5" style={{ background: 'var(--color-ink2, #211D2D)' }}>
          <span className="font-semibold">Sound effects</span>
          <input type="checkbox" checked={project.sfx !== false} onChange={(e) => onSoundChange(e.target.checked)} className="size-5" />
        </label>
      )}
      {!flyer && (
        <>
          <b className="text-sm" style={{ color: 'var(--color-mmute)' }}>Background music</b>
          <div className="my-2 mb-3 grid grid-cols-2 gap-2">
            {[['none', 'None'], ['auto', 'Auto-pick'], ['piano', 'Soft piano'], ['soft', 'Soft music']].map(([v, l]) => {
              const on = (look?.music || 'none') === v;
              return (
                <button key={v} type="button" disabled={!!busy || !look || on} onClick={() => apply('music', { music: v })}
                  className="min-h-[56px] rounded-2xl text-sm font-bold" aria-pressed={on}
                  style={{ border: on ? '2px solid var(--color-danfo)' : '1px solid var(--color-mborder)', background: on ? 'rgba(85,70,255,.22)' : 'var(--color-ink2, #211D2D)' }}>{busy === 'music' ? '…' : l}</button>
              );
            })}
          </div>
          {look?.music === 'auto' && (
            <button type="button" disabled={!!busy} onClick={() => apply('music', { music: 'shuffle' })}
              className="mb-5 min-h-11 w-full rounded-xl text-sm font-bold" style={{ border: '1px solid var(--color-mborder)', color: 'var(--color-mmute)' }}>
              {busy === 'music' ? '…' : `Shuffle music${look.musicTitle ? ` (now: ${look.musicTitle})` : ''}`}
            </button>
          )}
        </>
      )}
      <button type="button" onClick={onClose} className="min-h-14 w-full rounded-[20px] text-[17px] font-bold" style={{ background: 'var(--color-maccent)', color: 'var(--color-mink)' }}>Done</button>
    </DarkSheet>
  );
}

function MoreSheet({ open, onClose, project, onFull, onUndo, onRegenerate, onMakeFlyer, onRender, canRender }) {
  const flyer = project.kind === 'flyer';
  const [page, setPage] = useState('menu'); // 'menu' | 'scenes' | 'script'
  const close = () => { onClose(); setPage('menu'); };
  const row = (label, onClick, disabled) => (
    <button type="button" disabled={disabled} onClick={onClick} className="flex min-h-14 w-full items-center justify-between rounded-2xl px-4 text-left font-semibold disabled:opacity-40"
      style={{ background: 'var(--color-ink2, #211D2D)' }}>{label}<span style={{ color: 'var(--color-mmute)' }}>›</span></button>
  );
  if (page === 'scenes') {
    return (
      <DarkSheet open={open} onClose={close} title="Scenes">
        <ol className="space-y-2 pb-1">
          {project.plan.scenes.map((s) => (
            <li key={s.id} className="rounded-2xl p-3.5 text-sm" style={{ background: 'var(--color-ink2, #211D2D)' }}>
              <p className="tabular-nums" style={{ color: 'var(--color-mmute)' }}>{s.start}–{s.end}s · {s.purpose}</p>
              <p className="mt-0.5 font-semibold">{[].concat(s.on_screen_text).filter(Boolean).join(' · ')}</p>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => setPage('menu')} className="mt-4 text-sm font-semibold" style={{ color: 'var(--color-mmute)' }}>← Back</button>
      </DarkSheet>
    );
  }
  if (page === 'script') {
    return (
      <DarkSheet open={open} onClose={close} title="Script">
        <VoicePanel project={project} />
        <button type="button" onClick={() => setPage('menu')} className="mt-4 text-sm font-semibold" style={{ color: 'var(--color-mmute)' }}>← Back</button>
      </DarkSheet>
    );
  }
  return (
    <DarkSheet open={open} onClose={close} title="More">
      <div className="space-y-2.5 pb-1">
        {row('Full screen', () => { onFull(); close(); })}
        {row('Undo last change', () => { onUndo(); close(); }, !project.versions)}
        {row(flyer ? 'Design again' : 'Regenerate', () => { onRegenerate(); close(); })}
        {!flyer && row('Make a flyer from this', () => { onMakeFlyer(); close(); })}
        {flyer ? <FlyerDownload project={project} size="lg" className="w-full" /> : canRender ? row(project.status === 'rendered' ? 'Render video again' : 'Generate video', () => { onRender(); close(); }) : <DownloadVideo project={project} size="lg" className="w-full" />}
        {!flyer && row('Script', () => setPage('script'))}
        {row('Scenes', () => setPage('scenes'))}
      </div>
    </DarkSheet>
  );
}

function PhoneStudio({ project, flyer, canRender, navigate, id, undo, generate, makeFlyer, setFull, setProject }) {
  const [sheet, setSheet] = useState(null); // 'look' | 'sound' | 'more' | null
  return (
    <div className="fixed inset-0 z-40 flex flex-col" style={{ background: 'var(--color-mdark)', color: 'var(--color-mtext)', fontFamily: 'var(--font-mbody)' }}>
      <div className="h-[3px]" style={{ background: 'var(--color-danfo)' }} />
      <div className="flex items-center gap-1 px-2 pt-[env(safe-area-inset-top)]">
        <button onClick={() => navigate(flyer ? '/flyers' : '/videos')} aria-label="Back" className="grid size-12 shrink-0 place-items-center">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <b className="min-w-0 flex-1 truncate text-[17px]">{project.title}</b>
        {!project.code && (
          <button onClick={generate} className="mr-2 min-h-11 shrink-0 rounded-full px-4 text-[15px] font-bold" style={{ background: 'var(--color-maccent)', color: 'var(--color-mink)' }}>{flyer ? 'Make flyer' : 'Make video'}</button>
        )}
      </div>

      {project.code ? (
        <>
          <div className="relative mt-2 flex justify-center px-6" style={{ minHeight: 280 }}>
            <div className="absolute left-1/2 top-6 size-[200px] -translate-x-1/2 rounded-full" style={{ background: 'rgba(255,194,26,.18)', filter: 'blur(60px)' }} />
            <div className="relative" style={{ boxShadow: '0 24px 54px rgba(0,0,0,.6)', borderRadius: 22 }}>
              <LivePreview html={project.code} aspect={project.aspectRatio} maxWidth={project.aspectRatio === '16:9' ? 260 : flyer ? 230 : 190} still={flyer}
                sound={project.sfx !== false}
                onSoundChange={async (on) => { setProject((p) => ({ ...p, sfx: on })); try { const r = await api(`/projects/${id}`, { method: 'PATCH', body: { sfx: on } }); setProject((p) => ({ ...p, code: r.project.code, sfx: r.project.sfx })); } catch { /* keep local */ } }} />
            </div>
          </div>
          <div className="flex justify-center gap-2 px-4 py-3">
            {[['Look', 'look'], ['Sound', 'sound'], ['More', 'more']].map(([l, k]) => (
              <button key={k} type="button" onClick={() => setSheet(k)} className="inline-flex min-h-12 items-center gap-2 rounded-full px-[18px] text-[15px] font-semibold" style={{ background: 'var(--color-ink2, #211D2D)' }}>{l}</button>
            ))}
            <button type="button" onClick={() => { if (confirm(flyer ? 'Design the flyer again? You get a new layout and words (you can undo).' : 'Write the animation again from the plan? Your edits will be replaced (you can undo).')) generate(); }}
              className="inline-flex min-h-12 items-center gap-2 rounded-full px-[18px] text-[15px] font-semibold" style={{ background: 'var(--color-maccent)', color: 'var(--color-mink)' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.3-6.4L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.3 6.4L3 16M3 21v-5h5" /></svg>
              {flyer ? 'Design again' : 'Regenerate'}
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <EditPanel project={project} onUpdate={setProject} dark />
          </div>
          <LookSheet open={sheet === 'look'} onClose={() => setSheet(null)} project={project} onUpdate={setProject} />
          <SoundSheet open={sheet === 'sound'} onClose={() => setSheet(null)} project={project} onUpdate={setProject}
            onSoundChange={async (on) => { setProject((p) => ({ ...p, sfx: on })); try { const r = await api(`/projects/${id}`, { method: 'PATCH', body: { sfx: on } }); setProject((p) => ({ ...p, code: r.project.code, sfx: r.project.sfx })); } catch { /* keep local */ } }} />
          <MoreSheet open={sheet === 'more'} onClose={() => setSheet(null)} project={project} canRender={canRender}
            onFull={() => { goFull(project.aspectRatio); setFull(true); }}
            onUndo={undo}
            onRegenerate={() => { if (confirm(flyer ? 'Design the flyer again? You get a new layout and words (you can undo).' : 'Write the animation again from the plan? Your edits will be replaced (you can undo).')) generate(); }}
            onMakeFlyer={makeFlyer}
            onRender={() => navigate(`/p/${id}/render?new=1`)} />
        </>
      ) : (
        <div className="mt-16 text-center"><Button onClick={generate}>{flyer ? 'Make my flyer' : 'Make my video'}</Button></div>
      )}
    </div>
  );
}

export default function Studio() {
  const phone = usePhone();
  const [full, setFull] = useState(false);   // full-screen view of the flyer / video
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [project, setProject] = useState(null);
  useEffect(() => { if (project) announceKind(project.kind || 'video', project); }, [project?.kind, project?.title, !!project?.plan, !!project?.code, !!project]); // eslint-disable-line react-hooks/exhaustive-deps
  const [canRender, setCanRender] = useState(true);
  useEffect(() => { api('/status').then((st) => setCanRender(st.render !== false)).catch(() => {}); }, []);
  const [tab, setTab] = useState('edit');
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
          if (r.project.plan?.voiceover?.enabled) setTab('voice');
        }
      } catch { /* network blip: keep checking */ }
    }, 2500);
  };
  useEffect(() => () => clearInterval(poll.current), []);

  const generate = async () => {
    setError(''); setNotice('');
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
      const ln = params.get('lengthNote');   // set by Plan.jsx when the content didn't fit the chosen length
      if (ln) { const [from, to] = ln.split('-'); setNotice(`${from} seconds wasn't enough to show everything clearly, so this video is ${to} seconds instead.`); }
      if (r.project.gen?.state === 'working') { started.current = true; watch(); return; }   // still being made (e.g. after closing the app)
      if (!started.current && r.project.plan && (params.get('generate') === '1' || !r.project.code)) { started.current = true; generate(); }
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

  if (!project) return error ? <div className="mx-auto max-w-xl p-8"><Alert>{error}</Alert></div> : <PageLoader />;
  if (!project.plan) {
    return <div className="mx-auto max-w-xl p-8 text-center"><p className="text-ink-soft">Plan your video first.</p><Button as={Link} to={`/p/${id}/plan`} className="mt-4">Answer the questions</Button></div>;
  }
  const flyer = project.kind === 'flyer';
  if (generating) return <Generating message={project.gen?.message} startedAt={project.gen?.startedAt} pushOn={pushOn} flyer={flyer} />;
  const makeFlyer = async () => {
    setError('');
    try { enablePush().then(setPushOn); const r = await api(`/projects/${id}/flyer`, { method: 'POST', body: {} }); navigate(`/p/${r.project.id}/studio`); }
    catch (e) { if (e.data?.code === 'NEED_CREDITS') setNeedBuy(true); else setError(e.message); }
  };

  if (phone) {
    return (
      <>
        <BuyCredits open={needBuy} onClose={() => setNeedBuy(false)} reason="You've used your free videos" />
        <Feedback open={askOpen} project={project} onClose={() => setAskOpen(false)}
          onUpdate={(p) => { setProject(p); setNotice('Done. Your change is in the preview.'); }}
          onHappy={() => { setAskOpen(false); if (!flyer && canRender) navigate(`/p/${id}/render?new=1`); }} />
        {full && project.code && <FullView html={project.code} aspect={project.aspectRatio} still={flyer} onClose={() => setFull(false)} />}
        <PhoneStudio project={project} flyer={flyer} canRender={canRender} navigate={navigate} id={id}
          undo={undo} generate={generate} makeFlyer={makeFlyer} setFull={setFull} setProject={setProject} />
      </>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2"><KindBadge kind={project.kind} className="shrink-0" /><h1 className="truncate text-xl font-extrabold sm:text-2xl">{project.title}</h1></div>
          <p className="text-sm text-ink-mute">{flyer ? 'Flyer' : duration(project.durationSeconds)} · {ASPECTS[project.aspectRatio]?.label}</p>
        </div>
        <div className="flex items-center gap-3">
          {project.code && <span className="hidden lg:block">{flyer ? <FlyerDownload project={project} /> : canRender ? <Button onClick={() => navigate(`/p/${id}/render?new=1`)}>{project.status === 'rendered' ? 'Render video again' : 'Generate Video'}</Button> : <DownloadVideo project={project} />}</span>}
        </div>
      </div>
      <BuyCredits open={needBuy} onClose={() => setNeedBuy(false)} reason="You've used your free videos" />
      <Feedback open={askOpen} project={project} onClose={() => setAskOpen(false)}
        onUpdate={(p) => { setProject(p); setTab('edit'); setNotice('Done. Your change is in the preview. Watch it again, or keep editing below.'); }}
        onHappy={() => { setAskOpen(false); if (!flyer && canRender) navigate(`/p/${id}/render?new=1`); }} />
      {error && <div className="mt-4"><Alert onClose={() => setError('')}>{error}</Alert></div>}
      {notice && <div className="mt-4"><Alert kind="warn" onClose={() => setNotice('')}>{publicMessage(notice)}</Alert></div>}

      {full && project.code && <FullView html={project.code} aspect={project.aspectRatio} still={flyer} onClose={() => setFull(false)} />}
      {project.code ? (
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
          <section aria-label="Preview" className="stage flex flex-col justify-center px-4 py-8 sm:px-8">
            <LivePreview html={project.code} aspect={project.aspectRatio} maxWidth={project.aspectRatio === '16:9' ? 320 : flyer ? 340 : 290} still={flyer}
              onEnded={flyer ? undefined : () => { if (!full) ask(project.code); }}
              sound={project.sfx !== false}
              onSoundChange={async (on) => { setProject((p) => ({ ...p, sfx: on })); try { const r = await api(`/projects/${id}`, { method: 'PATCH', body: { sfx: on } }); setProject((p) => ({ ...p, code: r.project.code, sfx: r.project.sfx })); } catch { /* keep the local choice */ } }} />
            {!flyer && <p className="mt-3 text-center text-xs text-white/55">{project.sfx !== false ? 'Sound is on. Tap play to hear it; the same sound effects go into your MP4.' : 'Sound is off for this video.'}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button variant="glass" size="sm" onClick={() => { goFull(project.aspectRatio); setFull(true); }}>Full screen</Button>
              <Button variant="glass" size="sm" onClick={undo} disabled={!project.versions}>Undo</Button>
              <Button variant="glass" size="sm" onClick={() => { if (confirm(flyer ? 'Design the flyer again? You get a new layout and words (you can undo).' : 'Write the animation again from the plan? Your edits will be replaced (you can undo).')) generate(); }}>Regenerate</Button>
              {!flyer && <Button variant="glass" size="sm" onClick={makeFlyer}>Make a flyer from this</Button>}
              {flyer ? <FlyerDownload project={project} size="lg" alt="glass" className="w-full sm:ml-2 sm:w-auto lg:hidden" /> : canRender ? <Button size="lg" className="w-full sm:ml-2 sm:w-auto lg:hidden" onClick={() => navigate(`/p/${id}/render?new=1`)}>{project.status === 'rendered' ? 'Render video again' : 'Generate Video'}</Button> : <span className="w-full sm:ml-2 sm:w-auto lg:hidden"><DownloadVideo project={project} size="lg" className="w-full" /></span>}
            </div>
          </section>

          <section className="flex h-[calc(100vh-12rem)] min-h-[520px] flex-col overflow-hidden surface">
            <div className="segmented m-2" role="tablist">
              {(flyer ? [['edit', 'Edit'], ['adjust', 'Size & look']] : [['edit', 'Edit'], ['adjust', 'Size & look'], ['voice', 'Script'], ['plan', 'Scenes']]).map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                  className="press">{l}</button>
              ))}
            </div>
            <div className="min-h-0 flex-1">
              {tab === 'edit' && <EditPanel project={project} onUpdate={setProject} />}
              {tab === 'adjust' && <AdjustPanel project={project} onUpdate={setProject} />}
              {tab === 'voice' && <VoicePanel project={project} />}
              {tab === 'plan' && (
                <div className="h-full overflow-y-auto p-4">
                  <ol className="space-y-2">
                    {project.plan.scenes.map((s) => (
                      <li key={s.id} className="rounded-2xl bg-lilac p-3.5 text-sm">
                        <p className="tabular-nums text-ink-mute">{s.start}–{s.end}s · {s.purpose}</p>
                        <p className="mt-0.5 font-semibold">{[].concat(s.on_screen_text).filter(Boolean).join(' · ')}</p>
                        {s.images?.length > 0 && <p className="mt-1 text-ink-soft">🖼 {s.images.map((im) => `${im.asset} (${String(im.placement || '').split(',')[0]})`).join(', ')}</p>}
                        {s.voiceover && <p className="mt-1 italic text-ink-soft">🎙 “{s.voiceover}”</p>}
                      </li>
                    ))}
                  </ol>
                  <Button as={Link} to={`/p/${id}/plan`} variant="ghost" size="sm" className="mt-3">Change my answers</Button>
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        <div className="mt-10 text-center"><Button onClick={generate}>{flyer ? 'Make my flyer' : 'Make my video'}</Button></div>
      )}
    </div>
  );
}
