import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib.jsx';

const Back = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>;

/**
 * Sticky bar with an optional large title underneath it. The small title fades in once the large one scrolls away.
 * back: true (history back) | string (route) | false. right: node shown at the end (keep each item >= 44px).
 */
export default function TopBar({ title, sub, back = false, right = null, large = true }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const initial = String(user?.name || 'A').trim().charAt(0).toUpperCase();
  const me = (
    <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('animora:me'))} className="m-iconbtn" aria-label="Me: account, credits and more"><span className="m-avatar">{initial}</span></button>
  );
  const mark = useRef(null);
  const [solid, setSolid] = useState(!large);
  useEffect(() => {
    if (!large || !mark.current || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: '-56px 0px 0px 0px' });
    io.observe(mark.current);
    return () => io.disconnect();
  }, [large]);
  const goBack = () => (typeof back === 'string' ? navigate(back) : window.history.length > 1 ? navigate(-1) : navigate('/videos'));
  return (
    <>
      <header className="m-bar" data-solid={solid || undefined}>
        {back ? <button type="button" onClick={goBack} className="m-iconbtn" aria-label="Back"><Back /></button> : <Link to="/" className="m-brand" aria-label="Animora home"><img src="/animora-mark.png" alt="" width="28" height="28" className="size-7" />Animora</Link>}
        {(back || large) && <p className="m-bar-title">{title}</p>}
        <div className="ml-auto flex items-center gap-1">{right}{!back && me}</div>
      </header>
      {large && (
        <div className="m-large" ref={mark}>
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
        </div>
      )}
    </>
  );
}
