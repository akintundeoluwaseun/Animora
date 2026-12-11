// Home: what Animora is, how to start, a few real looks. One screen, thumb-first.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, naira } from '../lib.jsx';
import { Screen, Card, Button } from '../ui/index.js';

const STEPS = [
  ['Answer a few questions', 'Your business, what you sell, your message and pictures. One question at a time.'],
  ['The AI directs the shots', 'Every ad gets its own concept, moves and transitions.'],
  ['Download the MP4', 'Preview it, change anything in plain words, then share it on WhatsApp, TikTok or YouTube.'],
];
const REEL = ['studio-white', 'naija-bold', 'midnight-glow', 'owambe-party', 'fintech-blue', 'neon-nights'];

const Icon = ({ flyer }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {flyer ? <path d="M5 3h14v18H5zM8 15l3-3 2 2 3-3M9 7.5h.01" /> : <path d="M4 5h16v14H4zM10 9l5 3-5 3z" />}
  </svg>
);

function StartCard({ kind }) {
  const flyer = kind === 'flyer';
  return (
    <Card as={Link} to={`/new/${kind}`} tone={flyer ? 'flyer' : 'video'} className="flex min-h-[84px] items-center gap-4 !p-4">
      <span className={`grid size-14 shrink-0 place-items-center rounded-2xl text-white ${flyer ? 'bg-flyer' : 'bg-video'}`}><Icon flyer={flyer} /></span>
      <span className="min-w-0 flex-1"><b className="block text-[19px] tracking-[-0.02em]">{flyer ? 'Make a flyer' : 'Make a video'}</b><span className="mt-0.5 block text-[15px] text-ink-soft">{flyer ? 'A still design to post or print' : 'A motion ad that downloads as MP4'}</span></span>
      <span aria-hidden="true" className="text-xl text-ink-mute">→</span>
    </Card>
  );
}

export default function Home() {
  const [styles, setStyles] = useState([]);
  const [pricing, setPricing] = useState(null);
  const [playing, setPlaying] = useState(null);
  useEffect(() => {
    api('/styles').then((r) => setStyles(r.styles)).catch(() => {});
    api('/pricing').then((r) => setPricing(r.pricing)).catch(() => {});
  }, []);
  const reel = REEL.map((k) => styles.find((s) => s.slug === k)).filter((s) => s?.preview_url);

  return (
    <Screen tabs title="What will you make?" sub="Motion-design ads and flyers for your business, directed by AI.">
      <div className="flex flex-col gap-3"><StartCard kind="video" /><StartCard kind="flyer" /></div>

      {reel.length > 0 && (
        <section className="mt-8" aria-labelledby="looks">
          <div className="flex items-center justify-between">
            <h2 id="looks" className="text-[22px] font-bold tracking-[-0.03em]">A few of the looks</h2>
            <Link to="/styles" className="flex min-h-[44px] items-center text-[15px] font-semibold text-ink-soft">All {styles.length} →</Link>
          </div>
          <div data-tap-ok className="no-scrollbar -mx-4 mt-2 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2">
            {reel.map((s) => (
              <div key={s.id} className="w-[46%] max-w-[190px] shrink-0 snap-start">
                <button type="button" onClick={() => setPlaying(playing === s.id ? null : s.id)} aria-label={playing === s.id ? `Stop the ${s.name} preview` : `Play the ${s.name} preview`}
                  className="press relative block aspect-[9/16] w-full overflow-hidden rounded-3xl bg-ink">
                  {playing === s.id
                    ? <video src={s.preview_url} poster={s.poster_url} className="absolute inset-0 size-full object-cover" muted autoPlay loop playsInline />
                    : <>
                        <img src={s.poster_url} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
                        <span className="absolute bottom-2 left-2 grid size-10 place-items-center rounded-full bg-black/55 text-white" aria-hidden="true"><svg viewBox="0 0 24 24" className="ml-0.5 size-4" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
                      </>}
                </button>
                <p className="mt-2 text-[14px] font-medium">{s.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8" aria-labelledby="how">
        <h2 id="how" className="text-[22px] font-bold tracking-[-0.03em]">How it works</h2>
        <ol className="mt-3 flex flex-col gap-3">
          {STEPS.map(([title, text], i) => (
            <li key={title}><Card className="flex gap-3.5"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-[15px] font-bold text-white" aria-hidden="true">{i + 1}</span><span><b className="block text-[17px] tracking-[-0.01em]">{title}</b><span className="mt-0.5 block text-[15px] text-ink-soft">{text}</span></span></Card></li>
          ))}
        </ol>
      </section>

      <Card className="mt-8">
        <p className="text-[16px] text-ink-soft">Free with a short ad before each video, or {naira(pricing?.proPriceNgn || 5000)} a month for {pricing?.proVideosPerMonth || 30} ad-free videos.</p>
        <Button as={Link} to="/pricing" variant="secondary" full className="mt-3">See pricing</Button>
      </Card>
    </Screen>
  );
}
