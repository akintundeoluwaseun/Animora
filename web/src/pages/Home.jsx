// Home: what Animora is, one real video, how it works. Nothing else.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, useAuth } from '../lib.jsx';
import { Button } from '../components/ui.jsx';

const STEPS = [
  ['Answer a few questions', 'Your business name, what you sell, your message and your pictures. One question at a time.'],
  ['The AI directs the shots', 'Every ad gets its own concept, moves and transitions. No two videos come out the same.'],
  ['Download the MP4', 'Watch the preview, change anything in plain words, then download it for WhatsApp, TikTok or YouTube.'],
];

// Two doors, each says exactly what it makes and goes straight there.
function StartCard({ kind }) {
  const flyer = kind === 'flyer';
  return (
    <Link to={`/new/${kind}`} className={`press group flex items-center gap-3.5 rounded-2xl p-3.5 pr-4 transition-colors ${flyer ? 'bg-white/[0.06] ring-1 ring-white/12 hover:bg-white/[0.1]' : 'bg-white text-ink hover:bg-white/90'}`}>
      <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-white ${flyer ? 'bg-flyer' : 'bg-video'}`}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{flyer ? <path d="M5 3h14v18H5zM8 15l3-3 2 2 3-3M9 7.5h.01" /> : <path d="M4 5h16v14H4zM10 9l5 3-5 3z" />}</svg>
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <b className="block text-[17px] font-semibold tracking-[-0.02em]">{flyer ? 'Make a flyer' : 'Make a video'}</b>
        <span className={`mt-0.5 block text-[13px] ${flyer ? 'text-white/55' : 'text-ink-mute'}`}>{flyer ? 'A still design to post or print' : 'Motion ad, downloads as MP4'}</span>
      </span>
      <span aria-hidden="true" className={`text-lg transition-transform group-hover:translate-x-0.5 ${flyer ? 'text-white/50' : 'text-ink-mute'}`}>→</span>
    </Link>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [styles, setStyles] = useState([]);
  const [mine, setMine] = useState([]);
  useEffect(() => {
    api('/styles').then((r) => setStyles(r.styles)).catch(() => {});
  }, []);
  useEffect(() => {
    if (!user) { setMine([]); return; }
    api('/projects').then((r) => setMine(r.projects.slice(0, 6))).catch(() => {});
  }, [user]);
  const reel = ['studio-white', 'naija-bold', 'midnight-glow', 'owambe-party', 'fintech-blue', 'neon-nights'].map((k) => styles.find((s) => s.slug === k)).filter((s) => s?.preview_url).slice(0, 3);
  const [hero, ...more] = reel;
  const [playing, setPlaying] = useState(null);

  return (
    <div>
      <section className="bg-[#0B0A12] text-white">
        <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:py-24">
          <div>
            <h1 className="max-w-[14ch] text-[2.75rem] font-bold leading-[1] tracking-[-0.045em] sm:text-[4.25rem]">Motion-design video ads for your business.</h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-white/65">
              Tell Animora about your business. Its AI director plans every shot, and you download a finished MP4 in a few minutes. Need something to post or print? It designs flyers too.
            </p>
            <div className="mt-9 grid max-w-[520px] gap-3 sm:grid-cols-2">
              <StartCard kind="video" />
              <StartCard kind="flyer" />
            </div>
            <Link to="/examples" className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-white/60 hover:text-white">See more examples <span aria-hidden="true">→</span></Link>
          </div>
          <figure className="mx-auto w-full max-w-[380px]" aria-label="Frames from videos made with Animora">
            <div className="ring-stage" aria-hidden="true">
              <div className="ring-spin" style={{ '--n': Math.max(reel.length, 1) }}>
                {reel.map((s, i) => (
                  <div key={s.id} className="ring-card" style={{ '--i': i }}>
                    <img src={s.poster_url} alt="" loading="eager" decoding="async" />
                  </div>
                ))}
              </div>
              <div className="ring-floor" />
            </div>
            <figcaption className="mt-2 text-center text-sm text-white/45">{reel.length ? `${reel.length} of the ${styles.length} looks, all made with Animora` : '\u00a0'}</figcaption>
          </figure>
        </div>
      </section>

      {user && mine.length > 0 && (
        <section className="mx-auto max-w-[1180px] px-6 pt-12 sm:px-10" aria-labelledby="mine">
          <div className="flex items-end justify-between gap-4">
            <h2 id="mine" className="text-xl font-bold tracking-[-0.02em]">Your work</h2>
            <Link to="/videos" className="font-semibold text-ink-soft hover:text-ink">See all</Link>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {mine.map((p) => {
              const tile = p.aspect_ratio === '16:9' ? 'aspect-video' : p.aspect_ratio === '1:1' ? 'aspect-square' : p.aspect_ratio === 'A4' ? 'aspect-[1240/1754]' : p.aspect_ratio === '4:5' ? 'aspect-[4/5]' : 'aspect-[9/14]';
              return (
                <Link key={p.id} to={p.status === 'ready' || p.status === 'rendered' ? `/p/${p.id}/studio` : `/p/${p.id}/plan`} className="group block">
                  <div className={`relative grid ${tile} place-items-center overflow-hidden rounded-lg ${p.kind === 'flyer' ? 'bg-[#F4EFE8] ring-1 ring-flyer/30' : 'bg-[#0B0A12] ring-1 ring-video/25'} transition-transform duration-200 group-hover:-translate-y-0.5`}>
                    {p.thumbnail_url
                      ? <img src={p.thumbnail_url} alt="" className="size-full object-cover" loading="lazy" />
                      : <img src="/animora-mark.png" alt="" className="size-7 opacity-50" />}
                  </div>
                  <p className="mt-1.5 truncate text-[13px] font-medium">{p.title}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1180px] px-6 py-16 sm:px-10 lg:py-20" aria-labelledby="how">
        <h2 id="how" className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">How it works</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t border-ink/12 pt-6">
              <span className="text-sm font-semibold tabular-nums text-ink-mute">{i + 1}</span>
              <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em]">{title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {more.length > 0 && (
        <section className="mx-auto max-w-[1180px] px-6 pb-16 sm:px-10" aria-labelledby="looks">
          <div className="flex items-end justify-between gap-4">
            <h2 id="looks" className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">A few videos we've made</h2>
            <Link to="/examples" className="font-semibold text-ink-soft hover:text-ink">All {styles.length} examples</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {more.map((s) => (
              <div key={s.id}>
                <button type="button" className="group relative block aspect-[9/16] w-full overflow-hidden rounded-xl bg-ink" onClick={() => setPlaying(playing === s.id ? null : s.id)} aria-label={playing === s.id ? `Stop the ${s.name} video` : `Play the ${s.name} video`}>
                  {playing === s.id
                    ? <video src={s.preview_url} poster={s.poster_url} className="absolute inset-0 size-full object-cover" muted autoPlay loop playsInline />
                    : <>
                        <img src={s.poster_url} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
                        <span className="absolute bottom-2 left-2 grid size-9 place-items-center rounded-full bg-black/55 text-white transition-transform group-hover:scale-110" aria-hidden="true">
                          <svg viewBox="0 0 24 24" className="ml-0.5 size-4" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                        </span>
                      </>}
                </button>
                <p className="mt-2 text-sm font-medium">{s.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-ink/10">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-6 px-6 py-12 sm:px-10">
          <p className="max-w-[40ch] text-lg text-ink-soft">Answer a few questions and get your first video or flyer in minutes.</p>
          <div className="flex gap-3">
            <Button as={Link} to="/new/flyer" variant="outline">Make a flyer</Button>
            <Button as={Link} to="/new/video" variant="dark">Make a video</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
