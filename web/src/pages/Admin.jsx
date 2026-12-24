// A small stats dashboard for the team. Everything here is real, from /admin/stats:
// people who've made something, MP4s rendered, and money in. Animora doesn't track page
// visits anywhere, so there's no "visitors" number -- the 30-day bar chart below shows new
// sign-ups instead, which is real.
import { useEffect, useState } from 'react';
import { usePhone } from '../components/Shell.jsx';
import { api, naira } from '../lib.jsx';
import { Alert, PageLoader } from '../components/ui.jsx';

function RefreshIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.2 5.6M20 4v7h-7" /></svg>;
}

function Bars({ daily, dark }) {
  const max = Math.max(1, ...daily.map((d) => d.count));
  return (
    <div className="flex h-24 items-end gap-[3px]">
      {daily.map((d, i) => (
        <span key={d.day} className="flex-1 rounded-t-[3px]" title={`${d.day}: ${d.count}`}
          style={{ height: `${Math.max(4, (d.count / max) * 96)}px`, background: i === daily.length - 1 ? 'var(--color-maccent)' : dark ? 'rgba(85,70,255,.75)' : 'var(--color-danfo)' }} />
      ))}
    </div>
  );
}

export default function Admin() {
  const phone = usePhone();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    setBusy(true); setError('');
    api('/admin/stats').then(setStats).catch((e) => setError(e.message)).finally(() => setBusy(false));
  };
  useEffect(load, []);

  if (!stats) return error ? <div className="mx-auto max-w-xl px-4 py-24"><Alert>{error}</Alert></div> : <PageLoader />;

  const card = phone
    ? { background: 'var(--color-mcard)', border: '1px solid var(--color-mborder)' }
    : { background: '#fff', border: '1px solid rgba(0,0,0,.08)' };
  const mute = phone ? { color: 'var(--color-mmute)' } : { color: 'var(--color-ink-soft, #6b6b76)' };
  const page = phone
    ? { background: 'var(--color-mdark)', color: 'var(--color-mtext)', fontFamily: 'var(--font-mbody)', minHeight: '100dvh' }
    : { minHeight: '100dvh' };
  const disp = phone ? { fontFamily: 'var(--font-mdisplay)' } : {};

  return (
    <div className={phone ? 'px-6 pb-28 pt-[max(44px,env(safe-area-inset-top))]' : 'mx-auto max-w-3xl px-4 py-8'} style={page}>
      <div className="flex items-center gap-3">
        <h1 className={phone ? 'flex-1 text-[2.5rem] font-extrabold tracking-[-0.04em]' : 'flex-1 text-2xl font-extrabold sm:text-3xl'} style={disp}>Admin</h1>
        <button onClick={load} aria-label="Refresh" disabled={busy}
          className={`grid size-12 place-items-center rounded-2xl ${phone ? '' : 'border border-ink/10 hover:bg-ink/5'}`}
          style={phone ? { background: '#211D2D', color: 'var(--color-mtext)' } : undefined}>
          <RefreshIcon />
        </button>
      </div>
      {error && <div className="mt-4"><Alert onClose={() => setError('')}>{error}</Alert></div>}

      <div className="mt-5 overflow-hidden rounded-[28px] p-6" style={{ background: 'linear-gradient(130deg,#2A1FB8,#5546FF)', color: '#fff' }}>
        <span className="text-[15px] font-semibold opacity-90">People who made something</span>
        <b className="mt-1.5 block text-7xl font-extrabold tracking-[-0.04em]" style={disp}>{stats.makers.total.toLocaleString()}</b>
        <span className="text-[15px] opacity-90">{stats.makers.today} today · {stats.makers.thisWeek} this week</span>
      </div>

      <div className="mt-3.5 rounded-3xl px-5" style={card}>
        <div className="flex min-h-14 items-center justify-between border-b" style={{ borderColor: phone ? 'var(--color-mborder)' : 'rgba(0,0,0,.08)' }}>
          <span className="text-[16px]" style={mute}>MP4s made</span>
          <b className="text-[22px] font-extrabold tracking-[-0.03em]" style={disp}>{stats.mp4sMade.toLocaleString()}</b>
        </div>
        <div className="flex min-h-14 items-center justify-between">
          <span className="text-[16px]" style={mute}>Money</span>
          <b className="text-[22px] font-extrabold tracking-[-0.03em]" style={disp}>{naira(stats.moneyNgn)}</b>
        </div>
      </div>

      <div className="mt-3.5 rounded-3xl px-5 py-4.5" style={card}>
        <div className="flex justify-between">
          <b className="text-[16px]">New sign-ups</b>
          <span className="text-[13px]" style={mute}>30 days</span>
        </div>
        <div className="mt-3.5"><Bars daily={stats.newUsersDaily} dark={phone} /></div>
      </div>
    </div>
  );
}
