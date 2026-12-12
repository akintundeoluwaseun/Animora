import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../ui/index.js';

export const ago = (t) => { const s = (Date.now() - new Date(t).getTime()) / 1000; return s < 90 ? 'just now' : s < 5400 ? `${Math.round(s / 60)} min ago` : s < 129600 ? `${Math.round(s / 3600)} h ago` : `${Math.round(s / 86400)} d ago`; };
export const size = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(2)} GB` : b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`);

/** One line of a stat list: label left, big number right. A section that failed says so and offers a retry. */
export function StatRow({ label, value, sub, tone, failed, retry }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 border-b border-ink/10 py-2 last:border-0">
      <div className="min-w-0"><p className="text-[16px] font-semibold">{label}</p>{sub && !failed && <p className="text-[13px] text-ink-mute">{sub}</p>}</div>
      {failed
        ? <button type="button" onClick={retry} className="press min-h-11 shrink-0 px-2 text-[14px] font-semibold text-alert underline">Couldn't load · Try again</button>
        : <p className={`shrink-0 font-display text-[26px] font-extrabold tabular-nums tracking-tight ${tone || ''}`}>{value}</p>}
    </div>
  );
}

/** The big number at the top. */
export function Hero({ label, value, sub, failed, retry }) {
  return (
    <section className="rounded-[28px] bg-gradient-to-br from-[#2A1FB8] to-danfo p-5 text-white" aria-label={label}>
      <p className="text-[15px] font-semibold opacity-90">{label}</p>
      {failed
        ? <button type="button" onClick={retry} className="mt-2 min-h-11 text-[16px] font-semibold underline">Couldn't load · Try again</button>
        : <p className="mt-1 font-display text-[64px] font-extrabold leading-none tracking-tight tabular-nums">{value}</p>}
      {sub && !failed && <p className="mt-2 text-[15px] opacity-90">{sub}</p>}
    </section>
  );
}

/** 30 days as bars, plain SVG. */
export function Bars({ title, series, colour }) {
  const max = Math.max(1, ...series.map((x) => x.n)), total = series.reduce((a, x) => a + x.n, 0), w = 600, h = 120, bw = w / series.length;
  return (
    <div className="surface min-w-0 p-4">
      <div className="flex items-baseline justify-between"><p className="text-[16px] font-semibold">{title}</p><p className="text-[13px] text-ink-soft tabular-nums">{total} in 30 days</p></div>
      <svg viewBox={`0 0 ${w} ${h + 18}`} className="mt-3 w-full" role="img" aria-label={`${title}, last 30 days`}>
        {series.map((x, i) => { const bh = Math.max(x.n ? 3 : 0, (x.n / max) * h); return <rect key={x.day} x={i * bw + 2} y={h - bh} width={bw - 4} height={bh} rx="3" fill={i === series.length - 1 ? '#FFC21A' : colour} opacity={x.n ? 1 : 0.15}><title>{`${x.day}: ${x.n}`}</title></rect>; })}
        <text x="0" y={h + 14} fontSize="12" fill="currentColor" opacity=".6">{series[0]?.day.slice(5)}</text>
        <text x={w} y={h + 14} fontSize="12" textAnchor="end" fill="currentColor" opacity=".6">Today</text>
      </svg>
    </div>
  );
}

export function List({ title, rows, empty }) {
  return (
    <div className="surface min-w-0 p-4">
      <p className="text-[16px] font-semibold">{title}</p>
      {rows.length ? <ul className="mt-1 divide-y divide-ink/10">{rows.map(([a, b], i) => <li key={i} className="flex min-h-12 items-center justify-between gap-3 py-2 text-[15px]"><span className="min-w-0 break-words">{a}</span><span className="shrink-0 text-ink-soft tabular-nums">{b}</span></li>)}</ul> : <p className="mt-2 text-[15px] text-ink-mute">{empty}</p>}
    </div>
  );
}

export function Latest({ rows }) {
  return (
    <div className="surface min-w-0 p-4" aria-label="Latest">
      <p className="text-[16px] font-semibold">Latest made</p>
      {rows.length
        ? <ul className="mt-1 divide-y divide-ink/10">{rows.map((x, i) => <li key={i} className="py-3"><p className="break-words text-[15px] font-medium">{x.title}</p><p className="mt-0.5 text-[13px] text-ink-soft">{x.kind === 'flyer' ? 'Flyer' : `Video${x.duration_seconds ? ` ${x.duration_seconds}s` : ''}`} · {x.aspect_ratio} · {ago(x.created_at)}</p></li>)}</ul>
        : <p className="mt-2 text-[15px] text-ink-mute">Nothing made yet.</p>}
    </div>
  );
}

/** What is using the database space, and one button that gives it back. */
export function Storage({ adminKey }) {
  const [st, setSt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const call = useCallback(async (method) => {
    const res = await fetch(method === 'POST' ? '/api/admin/storage/clean' : '/api/admin/storage', { method, headers: { 'x-admin-key': adminKey } });
    if (!res.ok) throw new Error('Could not read the storage.');
    return res.json();
  }, [adminKey]);
  useEffect(() => { call('GET').then(setSt).catch((e) => setMsg(e.message)); }, [call]);
  const clean = async () => {
    setBusy(true); setMsg('');
    try { const j = await call('POST'); setSt(j); setMsg(j.before > j.total ? `Freed ${size(j.before - j.total)}.` : 'Already clean.'); }
    catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  return (
    <section className="surface p-4" aria-label="Storage">
      <div className="flex items-center justify-between gap-3"><p className="text-[16px] font-semibold">Database space</p><p className="font-display text-[26px] font-extrabold tabular-nums">{st ? size(st.total) : '…'}</p></div>
      <p className="mt-1 text-[13px] text-ink-mute">MP4s are deleted 5 minutes after they are made. People can make them again for free.</p>
      {msg && <p className="mt-2 text-[14px] font-semibold text-money" role="status">{msg}</p>}
      {st && st.files.length > 0 && <ul className="mt-2 divide-y divide-ink/10 text-[15px]">{st.files.map((f) => <li key={f.name} className="flex min-h-12 items-center justify-between gap-3"><span>{f.name} <span className="text-ink-mute">· {f.n}</span></span><b className="tabular-nums">{size(f.bytes)}</b></li>)}</ul>}
      <Button variant="secondary" full className="mt-3" onClick={clean} loading={busy}>{busy ? 'Cleaning…' : 'Free up space now'}</Button>
    </section>
  );
}
