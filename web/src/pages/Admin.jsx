import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { compact, nairaCompact } from '../lib/format.js';
import { Button, Screen, Sheet } from '../ui/index.js';
import { Bars, Hero, Latest, List, StatRow, Storage, ago } from './admin/parts.jsx';

const KEY = 'animora-admin-key';
const read = () => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
const Icon = ({ d }) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

export default function Admin() {
  const [key, setKey] = useState(read());
  const [typed, setTyped] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);

  const load = useCallback(async (k) => {
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/admin/stats', { headers: { 'x-admin-key': k } });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(res.status === 404 ? 'The admin dashboard is off. Add ADMIN_KEY in your Vercel settings, then redeploy.' : res.status === 403 ? 'That key is not right.' : 'Could not load the numbers. Try again.');
      setData(j); try { sessionStorage.setItem(KEY, k); } catch { /* fine */ } setKey(k);
    } catch (e) { setError(e.message); setData(null); if (read()) { try { sessionStorage.removeItem(KEY); } catch { /* fine */ } } } finally { setBusy(false); }
  }, []);
  useEffect(() => { const k = read(); if (k) load(k); }, [load]);
  useEffect(() => { if (!key || !data) return undefined; const t = setInterval(() => load(key), 60000); return () => clearInterval(t); }, [key, data, load]);
  const lock = () => { try { sessionStorage.removeItem(KEY); } catch { /* fine */ } setMenu(false); setKey(''); setData(null); setTyped(''); };

  if (!data) {
    return (
      <Screen title="Owner dashboard" sub="Private. Enter your admin key to see how Animora is doing." back="/videos">
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) load(typed.trim()); }}>
          <label htmlFor="admin-key" className="text-[15px] font-semibold">Admin key</label>
          <input id="admin-key" type="password" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className="h-14 rounded-2xl border border-ink/15 bg-paper px-4 text-[17px] outline-none focus:border-ink/40" />
          <Button type="submit" size="lg" full disabled={!typed.trim()} loading={busy}>Open dashboard</Button>
        </form>
        {error && <p className="mt-4 text-[15px] text-alert" role="alert">{error}</p>}
      </Screen>
    );
  }

  const { users, projects, renders, money } = data;
  const bad = (k) => (data.errors || []).includes(k);
  const retry = () => load(key);
  const okRate = renders && renders.done + renders.failed ? Math.round((renders.done / (renders.done + renders.failed)) * 100) : 100;
  const right = (
    <>
      <button type="button" onClick={() => load(key)} disabled={busy} className="m-iconbtn" aria-label="Refresh"><Icon d="M20 11a8 8 0 1 0-2.2 5.6M20 4v7h-7" /></button>
      <button type="button" onClick={() => setMenu(true)} className="m-iconbtn" aria-label="Admin menu"><Icon d="M5 12h.01M12 12h.01M19 12h.01" /></button>
    </>
  );
  return (
    <Screen title="Admin" sub={`Updated ${ago(data.at)}. Days follow Lagos time.`} back="/videos" right={right}>
      <div className="space-y-3">
        <Hero label="People who made something" failed={bad('users') || !users} retry={retry} value={compact(users?.creators.total)} sub={`${users?.creators.today} active today · ${users?.creators.week} this week`} />
        <section className="surface px-4 py-1" aria-label="Totals">
          <StatRow label="Visitors" failed={bad('users') || !users} retry={retry} value={compact(users?.visitors.total)} sub={`${users?.visitors.today} new today · ${users?.visitors.week} this week`} />
          <StatRow label="MP4s made" failed={bad('renders') || !renders} retry={retry} value={compact(renders?.done)} sub={`${renders?.today} today · ${okRate}% worked`} tone={okRate < 80 ? 'text-alert' : ''} />
          <StatRow label="Money in" failed={bad('money') || !money} retry={retry} value={nairaCompact(money?.revenue)} sub={`${nairaCompact(money?.month)} in 30 days · ${money?.paid} payments`} tone="text-money" />
          <StatRow label="Made today" failed={bad('projects') || !projects} retry={retry} value={compact(projects?.today)} sub="finished films, not drafts" />
          <StatRow label="Made this week" failed={bad('projects') || !projects} retry={retry} value={compact(projects?.week)} sub={projects?.started ? `${projects.started} more started, not finished` : 'finished films only'} />
          <StatRow label="Rendering now" failed={bad('renders') || !renders} retry={retry} value={compact(renders?.busy)} sub="queued or in progress" />
          <StatRow label="Failed MP4s" failed={bad('renders') || !renders} retry={retry} value={compact(renders?.failed)} sub="all time" tone={renders?.failed ? 'text-alert' : ''} />
        </section>
      </div>

      <h2 className="mb-2 mt-6 text-[18px] font-bold">Last 30 days</h2>
      <div className="admin-charts" data-tap-ok aria-label="Last 30 days">
        <Bars title="New people" series={data.daily.users} colour="#5546FF" />
        <Bars title="MP4s finished" series={data.daily.renders} colour="#0E9F6E" />
        <Bars title="Videos started" series={data.daily.videos} colour="#4F46E5" />
        <Bars title="Flyers started" series={data.daily.flyers} colour="#F2691B" />
      </div>

      <div className="mt-4 space-y-3">
        <List title="Most used styles" rows={data.styles.map((x) => [x.name, x.n])} empty="Nothing yet." />
        <List title="Sizes people pick" rows={data.aspects.map((x) => [x.name, x.n])} empty="Nothing yet." />
        <List title="Why MP4s failed (30 days)" rows={data.failures.map((x) => [x.msg, x.n])} empty="No failures." />
        <Storage adminKey={key} />
        <Latest rows={data.recent} />
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)} title="Admin">
        <div className="grid gap-2">
          <Button as={Link} to="/videos" variant="secondary">Back to Animora</Button>
          <Button variant="secondary" onClick={lock}>Lock the dashboard</Button>
        </div>
      </Sheet>
    </Screen>
  );
}
