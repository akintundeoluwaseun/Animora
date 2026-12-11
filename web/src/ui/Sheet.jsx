import { useEffect, useRef, useState } from 'react';

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Bottom sheet. Closes on Escape or a tap outside; traps Tab inside; gives focus back to what opened it. */
export default function Sheet({ open, onClose, title, children, className = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(open);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (open) { setShown(true); setLeaving(false); return undefined; }
    if (!shown) return undefined;
    setLeaving(true);
    const t = setTimeout(() => { setShown(false); setLeaving(false); }, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
    return () => clearTimeout(t);
  }, [open, shown]);
  useEffect(() => {
    if (!open) return undefined;
    const back = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose?.(); return; }
      if (e.key !== 'Tab' || !ref.current) return;
      const items = [...ref.current.querySelectorAll(FOCUSABLE)];
      if (!items.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; back?.focus?.(); };
  }, [open, onClose]);
  if (!shown) return null;
  return (
    <div className="m-sheet-wrap">
      <div className="m-sheet-dim" onClick={onClose} aria-hidden="true" />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} data-leaving={leaving || undefined} className={`m-sheet ${className}`}>
        <div className="m-sheet-grab" aria-hidden="true" />
        {title && <h2>{title}</h2>}
        {children}
      </div>
    </div>
  );
}
