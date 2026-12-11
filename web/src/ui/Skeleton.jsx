import { useEffect, useState } from 'react';

/** Placeholder block. Shows only after `delay` ms so quick loads never flash a skeleton. */
export default function Skeleton({ h = 16, w = '100%', delay = 100, className = '' }) {
  const [on, setOn] = useState(delay === 0);
  useEffect(() => { if (on) return undefined; const t = setTimeout(() => setOn(true), delay); return () => clearTimeout(t); }, [on, delay]);
  return <div className={`m-skel ${className}`} style={{ height: h, width: w, visibility: on ? 'visible' : 'hidden' }} aria-hidden="true" />;
}
