import { useEffect, useState } from 'react';
import { publicMessage } from '../../lib/errors.js';
import { api, otherDeviceLink } from '../../lib.jsx';
import { Button, Sheet } from '../../ui/index.js';

// "Sync my devices": the same private videos on a phone and a computer, no sign-in.
// One device shows a 6-digit code; the other types it in. A long private link still works as a backup.
export default function OtherDevice({ open, onClose, onLinked }) {
  const [code, setCode] = useState(null);
  const [left, setLeft] = useState(0);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [info, setInfo] = useState({ count: 1, canUnlink: false });
  const [sure, setSure] = useState(false);
  useEffect(() => { if (open) api('/devices').then(setInfo).catch(() => {}); setSure(false); }, [open]);
  useEffect(() => { if (!code) return undefined; const t = setInterval(() => setLeft((s) => { if (s <= 1) { setCode(null); return 0; } return s - 1; }), 1000); return () => clearInterval(t); }, [code]);
  const unlink = async () => { setBusy(true); setError(''); try { await api('/devices/unlink', { method: 'POST' }); window.location.assign('/videos'); } catch (e) { setError(e.message); setBusy(false); } };
  const make = async () => { setError(''); try { const r = await api('/devices/code', { method: 'POST' }); setCode(r.code); setLeft(r.minutes * 60); } catch (e) { setError(e.message); } };
  const link = async () => {
    setBusy(true); setError(''); setMsg('');
    try { const r = await api('/devices/link', { method: 'POST', body: { code: typed } }); setMsg(r.same ? 'This device is already linked.' : 'Linked. Your videos are here now.'); setTyped(''); onLinked?.(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const copyLink = async () => { try { await navigator.clipboard.writeText(otherDeviceLink()); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* blocked */ } };
  return (
    <Sheet open={open} onClose={onClose} title="Sync your phone and computer">
      <p className="-mt-1 text-[15px] text-ink-soft">No account needed. Link your devices once and they share the same videos and flyers.</p>
      <div className="mt-4 rounded-3xl border border-ink/12 p-4">
        <p className="font-semibold">1. On this device</p>
        {code ? (
          <div className="mt-3 text-center">
            <p className="font-mono text-4xl font-bold tabular-nums tracking-[0.2em]" aria-live="polite">{code.slice(0, 3)} {code.slice(3)}</p>
            <p className="mt-1 text-[13px] text-ink-mute">Type it on your other device · expires in {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
          </div>
        ) : <Button full className="mt-3" onClick={make}>Show a code</Button>}
      </div>
      <div className="mt-3 rounded-3xl border border-ink/12 p-4">
        <p className="font-semibold">2. Or type the code from your other device</p>
        <div className="mt-3 flex gap-2">
          <input value={typed} onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" aria-label="Code from your other device"
            className="h-12 min-w-0 flex-1 rounded-2xl border border-ink/15 px-4 font-mono text-[20px] tracking-[0.2em] outline-none focus:border-ink/50" />
          <Button onClick={link} loading={busy} disabled={typed.length !== 6}>Link</Button>
        </div>
      </div>
      {msg && <p className="mt-3 text-[15px] font-semibold text-money" role="status">{msg}</p>}
      {error && <p className="mt-3 text-[15px] text-alert" role="alert">{publicMessage(error)}</p>}
      <Button variant="ghost" full className="mt-2" onClick={copyLink}>{copied ? 'Private link copied' : 'Copy a private link instead'}</Button>
      {info.canUnlink && (
        <div className="mt-3 rounded-3xl border border-alert/30 p-4">
          <p className="font-semibold">Linked to {info.count - 1} other device{info.count - 1 === 1 ? '' : 's'}</p>
          <p className="mt-1 text-[15px] text-ink-soft">Unlink this device to stop seeing the shared videos here. It starts empty, and the videos stay on the other devices.</p>
          {sure
            ? <div className="mt-3 flex gap-2"><Button variant="danger" className="flex-1" onClick={unlink} loading={busy}>Unlink this device</Button><Button variant="secondary" onClick={() => setSure(false)}>Keep linked</Button></div>
            : <Button variant="secondary" full className="mt-3 !text-alert" onClick={() => setSure(true)}>Unlink this device</Button>}
        </div>
      )}
    </Sheet>
  );
}
