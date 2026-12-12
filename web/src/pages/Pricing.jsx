import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, naira, useAuth } from '../lib.jsx';
import { Button, Screen } from '../ui/index.js';

function Feature({ children, off }) {
  return (
    <li className={`flex gap-3 ${off ? 'text-ink-mute' : ''}`}>
      <span aria-hidden="true" className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-bold ${off ? 'bg-lilac' : 'bg-money text-white'}`}>{off ? '–' : '✓'}</span>
      <span>{children}</span>
    </li>
  );
}

export default function Pricing() {
  const { user } = useAuth();
  const [p, setP] = useState(null);
  useEffect(() => { api('/pricing').then((r) => setP(r.pricing)).catch(() => {}); }, []);
  if (!p) return <Screen title="Plans" back />;
  return (
    <Screen title="Plans" sub="Start free. Go Pro when ads slow you down." back>
      <section className="surface p-5">
        <h2 className="text-xl font-extrabold">Free</h2>
        <p className="mt-2 font-display text-4xl font-extrabold">{naira(0)}</p>
        <p className="mt-1 text-ink-soft">Watch a {p.adSeconds}-second ad before each video.</p>
        <ul className="mt-5 space-y-3">
          <Feature>Videos up to {p.freeMaxSeconds} seconds</Feature>
          <Feature>AI planning, live preview and edits</Feature>
          <Feature>HD MP4 for WhatsApp, Instagram, TikTok</Feature>
          <Feature off>1 to 5 minute videos</Feature>
        </ul>
        <Button as={Link} to="/new/video" variant="secondary" size="lg" full className="mt-6">Make a video</Button>
      </section>
      <section className="stage mt-4 p-5">
        <h2 className="text-xl font-extrabold">Pro</h2>
        <p className="mt-2 font-display text-4xl font-extrabold">{naira(p.proPriceNgn)}<span className="text-lg font-bold text-white/60"> / month</span></p>
        <p className="mt-1 text-white/70">About {naira(Math.round(p.proPriceNgn / p.proVideosPerMonth))} per video.</p>
        <ul className="mt-5 space-y-3">
          <Feature>{p.proVideosPerMonth} ad-free videos every month</Feature>
          <Feature>Videos up to {p.proMaxSeconds / 60} minutes</Feature>
          <Feature>After {p.proVideosPerMonth}, a short ad per video</Feature>
        </ul>
        {user?.plan === 'pro'
          ? <p className="mt-6 rounded-2xl bg-white/10 py-3.5 text-center font-semibold">You're on Pro</p>
          : <Button as={Link} to="/checkout" size="lg" full className="mt-6">Go Pro</Button>}
      </section>
    </Screen>
  );
}
