// Home: what Animora is, how to start, a few real looks. One screen, thumb-first.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, useAuth } from '../lib.jsx';
import { Screen } from '../ui/index.js';
import { Poster } from './dashboard/ProjectCard.jsx';

const REEL = ['studio-white', 'naija-bold', 'midnight-glow', 'owambe-party', 'fintech-blue', 'neon-nights'];

const Icon = ({ k }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {k === 'flyer' ? <path d="M5 3h14v18H5zM8 15l3-3 2 2 3-3M9 7.5h.01" /> : <path d="M4 5h16v14H4zM10 9l5 3-5 3z" />}
  </svg>
);

export default function Home() {
  const { user } = useAuth();
  const [styles, setStyles] = useState([]);
  const [recent, setRecent] = useState(null);
  const [playing, setPlaying] = useState(null);
  useEffect(() => {
    api('/styles').then((r) => setStyles(r.styles)).catch(() => {});
    api('/projects').then((r) => setRecent(r.projects.slice(0, 8))).catch(() => setRecent([]));
  }, []);
  const reel = REEL.map((k) => styles.find((s) => s.slug === k)).filter((s) => s?.preview_url);
  const first = user && !user.testMode ? String(user.name || '').split(' ')[0] : '';

  return (
    <Screen tabs title="Animora" large={false}>
      <section className="hub-hero" aria-labelledby="hero">
        <h1 id="hero">{first ? `Hi ${first}, what will you make?` : 'What will you make?'}</h1>
        <p>Motion ads and flyers for your business, planned by AI in minutes.</p>
        <div className="hub-make">
          <Link to="/new/video" className="press"><span className="ico"><Icon k="video" /></span><span>Video<small>Downloads as MP4</small></span></Link>
          <Link to="/new/flyer" className="press"><span className="ico"><Icon k="flyer" /></span><span>Flyer<small>To post or print</small></span></Link>
        </div>
      </section>

      {recent?.length > 0 && (
        <section aria-labelledby="recent">
          <div className="hub-head"><h2 id="recent">Pick up where you left off</h2><Link to="/videos">Library</Link></div>
          <ul className="hub-row" data-tap-ok>{recent.map((p) => <Poster key={p.id} p={p} className="w-[150px]" />)}</ul>
        </section>
      )}

      {reel.length > 0 && (
        <section aria-labelledby="looks">
          <div className="hub-head"><h2 id="looks">Looks to start from</h2><Link to="/styles">All {styles.length}</Link></div>
          <div data-tap-ok className="hub-row">
            {reel.map((s) => (
              <div key={s.id} className="w-[150px]">
                <button type="button" onClick={() => setPlaying(playing === s.id ? null : s.id)} aria-label={playing === s.id ? `Stop the ${s.name} preview` : `Play the ${s.name} preview`}
                  className="poster press w-full text-left">
                  {playing === s.id
                    ? <video src={s.preview_url} poster={s.poster_url} className="absolute inset-0 size-full object-cover" muted autoPlay loop playsInline />
                    : <img src={s.poster_url} alt="" loading="lazy" decoding="async" />}
                  <span className="poster-info"><b>{s.name}</b></span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="how">
        <div className="hub-head"><h2 id="how">How it works</h2></div>
        <div className="hub-strip">
          <div><b>1</b><span>Answer a few questions</span></div>
          <div><b>2</b><span>AI plans every shot</span></div>
          <div><b>3</b><span>Preview, tweak, download</span></div>
        </div>
      </section>
    </Screen>
  );
}
