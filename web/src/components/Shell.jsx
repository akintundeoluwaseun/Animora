// App chrome. Three modes, because a marketing page, a library and a focused editor need different navigation:
//   site   (/, /pricing)         top bar over the page, footer
//   app    (/videos /flyers ...) light side rail + mobile bottom tabs, one Create button
//   focus  (/p/:id/...)          no rail: a slim bar with "Back to library", all the room goes to the work
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle, { applyTheme, currentTheme } from './ThemeToggle.jsx';
import { useAuth, api, naira } from '../lib.jsx';
import { useInstall } from './InstallApp.jsx';
import { Logo, PlanBadge, BuiltBy } from './ui.jsx';
import { Sheet } from '../ui/index.js';
import { creditsLeft } from './BuyCredits.jsx';
import OtherDevice from '../pages/dashboard/OtherDevice.jsx';

export function modeFor(pathname, signedIn = false) {
  if (pathname === '/checkout' || pathname === '/admin') return 'bare';   // Checkout has its own pay bar
  if (pathname === '/') return 'app';
  if (pathname === '/pricing') return signedIn ? 'app' : 'site';   // signed in: Pricing stays inside the app
  if (pathname.startsWith('/p/') || pathname.startsWith('/new/')) return 'focus';
  return 'app';
}
/** The one place that starts a video or a flyer. */
export const newPath = (kind) => `/new/${kind === 'flyer' ? 'flyer' : 'video'}`;

const P = {
  home: <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  library: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  videos: <path d="M4 5h16v14H4zM10 9l5 3-5 3z" />,
  flyers: <path d="M5 3h14v18H5zM8 15l3-3 2 2 3-3M9 7.5h.01" />,
  styles: <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />,
  pricing: <path d="M4 7h16v10H4zM4 11h16M8 15h3" />,
  plus: <path d="M12 5v14M5 12h14" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  back: <path d="M15 5l-7 7 7 7" />,
  user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" />,
};
const Icon = ({ k, size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[k]}</svg>;

// "What do you want to make?" lives in one place, reachable from every screen.
function CreateSheet({ open, onClose }) {
  const navigate = useNavigate();
  const go = (kind) => { onClose(); navigate(newPath(kind)); };
  const items = [
    ['video', 'Video', 'Motion graphics as an MP4 for any occasion', 'videos'],
    ['flyer', 'Flyer', 'A still design to post or print', 'flyers'],
  ];
  return (
    <Sheet open={open} onClose={onClose} title="What are we making?">
      <div className="flex flex-col gap-3">
        {items.map(([k, t, d, icon]) => (
          <button key={k} type="button" data-k={k} onClick={() => go(k)} className={`create-card press flex min-h-[84px] items-center gap-4 rounded-3xl p-4 text-left ${k === 'flyer' ? 'bg-flyer-soft' : 'bg-video-soft'}`}>
            <span className={`grid size-12 shrink-0 place-items-center rounded-2xl text-white ${k === 'flyer' ? 'bg-flyer' : 'bg-video'}`}><Icon k={icon} size={24} /></span>
            <span className="min-w-0"><b className="block text-[18px] tracking-[-0.02em]">{t}</b><span className="mt-0.5 block text-[15px] leading-snug text-ink-soft">{d}</span></span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

function useCreate() {
  const [open, setOpen] = useState(false);
  return { open, show: () => setOpen(true), hide: () => setOpen(false) };
}

// ---------------------------------------------------------------- site (marketing)
function SiteBar({ onCreate }) {
  const { user } = useAuth();
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const link = ({ isActive }) => `glass-pill px-4 py-2 text-[15px] font-medium ${isActive ? 'glass-pill-on' : ''}`;
  return (
    <header className={`sticky top-0 z-40 transition-colors site-bar ${solid ? 'site-bar-solid' : ''}`}>
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-2 px-6 sm:px-10">
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 sm:flex" aria-label="Main">
          <NavLink to="/styles" className={link}>Styles</NavLink>
          <NavLink to="/pricing" className={link}>Pricing</NavLink>
          {!user && <NavLink to="/videos" className={(s) => `${link(s)} hidden sm:inline-flex`}>My work</NavLink>}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {user && <Link to={lastLib()} className="glass-pill !hidden whitespace-nowrap px-4 py-2 text-[15px] font-medium sm:!inline-flex">My work</Link>}
          <button onClick={onCreate} className="press flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-3.5 text-[15px] font-semibold text-white hover:opacity-90 sm:px-4"><Icon k="plus" size={17} />Create</button>
        </div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-ink/10 bg-white">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-6 pb-8 pt-12 sm:px-10 md:grid-cols-[1.6fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-ink-soft">Motion-design video ads and flyers for businesses, directed by AI and rendered in minutes.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">Product</span>
          <Link to="/styles" className="text-ink-soft hover:text-ink">Styles</Link>
          <Link to="/pricing" className="text-ink-soft hover:text-ink">Pricing</Link>
          <Link to="/videos" className="text-ink-soft hover:text-ink">My videos</Link>
          <Link to="/flyers" className="text-ink-soft hover:text-ink">My flyers</Link>
        </nav>
      </div>
      <div className="mx-auto flex max-w-[1180px] justify-center border-t border-ink/8 px-6 pb-12 pt-6 sm:px-10"><BuiltBy /></div>
    </footer>
  );
}

// ---------------------------------------------------------------- app (library)
function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const left = creditsLeft(user);
  return (
    <div className="space-y-2">
      {left !== null && (
        <Link to="/videos" className="flex items-center justify-between rounded-xl border border-ink/10 bg-white px-3.5 py-3 hover:border-ink/25">
          <span className="text-sm text-ink-soft">Videos left</span>
          <b className="text-lg tabular-nums tracking-[-0.03em]">{left}</b>
        </Link>
      )}
      {!user.testMode && (
        <div className="flex items-center justify-between px-1 text-sm text-ink-soft">
          <span className="flex items-center gap-2">{user.name.split(' ')[0]} <PlanBadge plan={user.plan} /></span>
          <button onClick={() => { logout(); navigate('/'); }} className="font-semibold hover:text-ink">Log out</button>
        </div>
      )}
    </div>
  );
}


// ---------------------------------------------------------------- phones
// Remember which library you came from, so "back" from a project goes to Videos or Flyers correctly.
const LIB_KEY = 'animora.lib';
const rememberLib = (p) => { try { if (p === '/videos' || p === '/flyers') sessionStorage.setItem(LIB_KEY, p); } catch { /* private mode */ } };
let lastProject = null;
/** Project pages say what they are, so the top bar shows the right colour, name and steps. */
export function announceKind(kind, project = null) {
  const p = kind === 'flyer' ? '/flyers' : '/videos'; rememberLib(p);
  lastProject = project ? { id: project.id, kind: kind === 'flyer' ? 'flyer' : 'video', title: project.brief?.name || project.title || '', hasPlan: !!project.plan, hasCode: !!project.code } : null;
  window.dispatchEvent(new CustomEvent('animora:kind', { detail: { lib: p, project: lastProject } }));
}
const lastLib = () => { try { return sessionStorage.getItem(LIB_KEY) || '/videos'; } catch { return '/videos'; } };

// Floating dock: Home, a wide Create button, Library. Everything else (Styles, plans, account) lives behind the avatar.
function BottomTabs({ onCreate }) {
  const { pathname } = useLocation();
  const lib = pathname.startsWith('/videos') || pathname.startsWith('/flyers');
  const home = pathname === '/';
  return (
    <nav className="dock m-fixed fixed inset-x-0 bottom-0 z-40" aria-label="Main">
      <div className="dock-pill">
        <Link to="/" className="dock-tab press" aria-current={home ? 'page' : undefined}><Icon k="home" size={22} />Home</Link>
        <button type="button" onClick={onCreate} aria-label="Create a video or flyer" className="dock-make press"><Icon k="plus" size={22} />Create</button>
        <Link to={lastLib()} className="dock-tab press" aria-current={lib ? 'page' : undefined}><Icon k="library" size={22} />Library</Link>
      </div>
    </nav>
  );
}

function ThemeRow() {
  const [t, setT] = useState(currentTheme());
  const next = t === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" onClick={() => { applyTheme(next); setT(next); }} className="press mt-1 flex min-h-[56px] w-full items-center gap-3.5 rounded-2xl px-3 text-left hover:bg-ink/5">
      <span className="grid size-10 place-items-center rounded-xl bg-ink/[0.05] text-ink-soft" aria-hidden="true">{t === 'dark' ? '☀' : '☾'}</span>
      <span className="min-w-0 flex-1 leading-tight"><b className="block text-[15.5px] font-semibold">{t === 'dark' ? 'Light mode' : 'Dark mode'}</b><span className="block text-[13px] text-ink-mute">Switch the look of the app</span></span>
    </button>
  );
}

// "Me": credits, plan, the rest of the app, sign out.
function MeSheet({ open, onClose }) {
  const { user, refresh } = useAuth();
  const [sync, setSync] = useState(false);
  const inst = useInstall();
  const left = user ? creditsLeft(user) : null;
  const Row = ({ to, icon, children, sub }) => (
    <Link to={to} onClick={onClose} className="press flex items-center gap-3.5 rounded-2xl px-3 py-3.5 hover:bg-ink/5">
      <span className="grid size-10 place-items-center rounded-xl bg-ink/[0.05] text-ink-soft"><Icon k={icon} size={19} /></span>
      <span className="min-w-0 flex-1 leading-tight"><b className="block text-[15.5px] font-semibold">{children}</b>{sub && <span className="block text-[13px] text-ink-mute">{sub}</span>}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-ink-mute" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
    </Link>
  );
  return (
    <Sheet open={open} onClose={onClose} title="Me">
      {user && (
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-video to-flyer text-lg font-bold text-white">{String(user.name || 'You').trim().charAt(0).toUpperCase()}</span>
          <div className="min-w-0 flex-1 leading-tight"><b className="block truncate text-lg tracking-[-0.02em]">{user.testMode ? 'Welcome' : user.name}</b><span className="mt-0.5 inline-block"><PlanBadge plan={user.plan} /></span></div>
        </div>
      )}
      {left !== null && (
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <Link to="/videos" onClick={onClose} className="rounded-2xl bg-video-soft p-4"><b className="block text-3xl tabular-nums tracking-[-0.04em] text-video">{left}</b><span className="text-[13px] font-semibold text-ink-soft">videos left</span></Link>
          <Link to="/pricing" onClick={onClose} className="rounded-2xl bg-ink p-4 text-white"><b className="block text-[15px]">Get more</b><span className="text-[13px] text-white/65">Buy a pack or go Pro</span></Link>
        </div>
      )}
      <div className="mt-4 flex flex-col">
        <Row to="/styles" icon="styles" sub="Looks to start from">Styles</Row>
        <Row to="/pricing" icon="pricing" sub="Plans and video packs">Pricing</Row>
        <button type="button" onClick={() => setSync(true)} className="press flex items-center gap-3.5 rounded-2xl px-3 py-3.5 text-left hover:bg-ink/5">
          <span className="grid size-10 place-items-center rounded-xl bg-ink/[0.05] text-ink-soft"><Icon k="more" size={19} /></span>
          <span className="min-w-0 flex-1 leading-tight"><b className="block text-[15.5px] font-semibold">Sync phone and computer</b><span className="block text-[13px] text-ink-mute">See the same work on both</span></span>
        </button>
      </div>
      <OtherDevice open={sync} onClose={() => setSync(false)} onLinked={() => { refresh(); onClose(); }} />
      <ThemeRow />
      {inst.can && <button onClick={() => { inst.install(); onClose(); }} className="press mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-ink/12 py-3.5 text-[15px] font-semibold">Install the app on this phone</button>}
      <div className="mt-4"><Account /></div>
      <div className="mt-4 flex justify-center"><BuiltBy /></div>
    </Sheet>
  );
}

// ---------------------------------------------------------------- focus (editing a project)
function FocusBar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [back, setBack] = useState(lastLib);
  const [proj, setProj] = useState(lastProject);
  useEffect(() => { const on = (e) => { setBack(e.detail.lib); setProj(e.detail.project); }; window.addEventListener('animora:kind', on); return () => window.removeEventListener('animora:kind', on); }, []);
  const starting = pathname.startsWith('/new/');
  const flyer = starting ? pathname === '/new/flyer' : back === '/flyers';
  const id = pathname.split('/')[2];
  const p = proj && proj.id === id ? proj : null;
  const here = pathname.endsWith('/render') ? 'render' : pathname.endsWith('/studio') ? 'studio' : 'plan';
  const steps = flyer
    ? [['plan', 'Answers', true], ['studio', 'Design', p?.hasCode]]
    : [['plan', 'Answers', true], ['studio', 'Preview', p?.hasPlan], ['render', 'Download', p?.hasCode]];
  const at = steps.findIndex(([k]) => k === here);
  const tone = flyer ? { text: 'text-flyer', solid: 'bg-flyer', chip: 'bg-flyer-soft text-flyer', bar: 'bg-flyer' } : { text: 'text-video', solid: 'bg-video', chip: 'bg-video-soft text-video', bar: 'bg-video' };
  const [stepsOpen, setStepsOpen] = useState(false);
  useEffect(() => setStepsOpen(false), [pathname]);
  return (
    <header className="focus-bar sticky top-0 z-30 bg-white/92 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className={`h-[3px] ${tone.bar}`} aria-hidden="true" />
      <div className="flex h-14 items-center gap-1 px-2">
        <button type="button" onClick={() => navigate(flyer ? '/flyers' : '/videos')} className="m-iconbtn press" aria-label={flyer ? 'Back to my flyers' : 'Back to my videos'}>
          <Icon k="back" size={24} />
        </button>
        <b className="min-w-0 flex-1 truncate text-[16px] font-semibold tracking-[-0.01em]">{starting ? (flyer ? 'New flyer' : 'New video') : p?.title || ' '}</b>
        {!starting && (
          <button type="button" onClick={() => setStepsOpen(true)} className={`press flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold ${tone.chip}`} aria-label={`Step ${at + 1} of ${steps.length}: ${steps[at]?.[1] || ''}. Show steps`}>
            {at + 1} of {steps.length}
          </button>
        )}
      </div>
      <Sheet open={stepsOpen} onClose={() => setStepsOpen(false)} title="Steps">
        <ol className="flex flex-col gap-2">
          {steps.map(([k, label, ok], i) => {
            const cur = i === at, done = i < at;
            const inner = (
              <>
                <span className={`grid size-9 shrink-0 place-items-center rounded-full text-[14px] font-bold ${cur ? `${tone.solid} text-white` : done ? 'bg-ink text-white' : 'bg-ink/8 text-ink-mute'}`}>{done ? '✓' : i + 1}</span>
                <span className={`text-[17px] font-semibold ${cur ? '' : ok ? '' : 'text-ink-mute'}`}>{label}</span>
              </>
            );
            const cls = 'flex min-h-[56px] items-center gap-3 rounded-2xl px-3';
            return <li key={k}>{ok && !cur ? <Link to={`/p/${id}/${k}`} className={`${cls} press hover:bg-ink/5`}>{inner}</Link> : <span className={cls} aria-current={cur ? 'step' : undefined}>{inner}</span>}</li>;
          })}
        </ol>
      </Sheet>
    </header>
  );
}

// ---------------------------------------------------------------- the shell
export default function Shell({ children }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const mode = modeFor(pathname, !!user);
  useEffect(() => { rememberLib(pathname); }, [pathname]);
  const create = useCreate();
  const [me, setMe] = useState(false);
  useEffect(() => { const on = () => setMe(true); window.addEventListener('animora:me', on); return () => window.removeEventListener('animora:me', on); }, []);
  void naira;
  return (
    <div className={`app phone-frame ${mode === 'site' ? 'bg-white' : ''}`}>
      {mode === 'site' && <SiteBar onCreate={create.show} />}
            {mode === 'focus' && <FocusBar />}
      <main className={`app-main ${mode === 'app' && pathname === '/pricing' ? 'pb-28' : ''}`}>{children}</main>
      {mode === 'site' && <SiteFooter />}
      {mode === 'app' && <BottomTabs onCreate={create.show} />}
      <CreateSheet open={create.open} onClose={create.hide} />
      {mode === 'app' && <MeSheet open={me} onClose={() => setMe(false)} />}
    </div>
  );
}
