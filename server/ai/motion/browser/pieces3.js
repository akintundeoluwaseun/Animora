/* Animora Motion pieces, batch 3: six more info-moment styles, all built only from real business data --
   a menu card, a receipt, a price tag, a save-the-date calendar page, a category badge, a tap-to-call button.
   Needs pieces.js + atoms.js. */
(function () {
  'use strict';
  const P = window.PIECES, X = window.PIECE_UTILS;
  const { el, esc, rgba, mix, on, inkOn } = X;
  const salt = (ctx) => ctx.salt || '';
  // a vivid 'brand' kind background is painted in the business's own accent colour, so a card or fill drawn
  // in that same colour (or in a near-transparent glass tint) would blend straight into it. On 'brand' kind,
  // switch to an opaque card and an ink-safe fill instead; on 'dark'/'light' kind, use the usual glass look.
  const cardBg = (ctx, L, ink) => L.dataset.kind === 'brand' ? (ink === '#111114' ? 'rgba(255,255,255,.94)' : 'rgba(0,0,0,.4)') : (L.dataset.kind === 'light' ? '#FFFFFF' : rgba('#FFFFFF', 0.08));
  const fillColor = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? ink : look.A;
  // the colour that reads on TOP of a fillColor() fill: off brand kind the fill is look.A, so on(look.A)
  // contrasts correctly as before; on brand kind the fill becomes ink itself, so the foreground has to be
  // ink's opposite, not ink again -- using ink here (as several of these pieces first did) draws invisible
  // ink-on-ink text and icons.
  const onFill = (ctx, L, ink, look) => L.dataset.kind === 'brand' ? (ink === '#111114' ? '#F6F5F8' : '#111114') : on(look.A);

  // 25. Menu card: a short list of priced items, like a chalkboard or a paper menu.
  P['info-menu'] = {
    family: 'info', label: 'Menu card', tags: { energy: 'calm' }, dur: 4.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const items = (d.items || []).slice(0, 4);
      const card = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.22}px;bottom:${H * 0.16}px;padding:${56 * U}px ${56 * U}px;border-radius:${44 * U}px;background:${cardBg(ctx, L, ink)};box-shadow:0 ${40 * U}px ${90 * U}px ${-30 * U}px rgba(0,0,0,.4);border:${2 * U}px solid ${rgba(ink, 0.08)};`, L);
      el('div', `font-family:${look.ui};font-weight:800;font-size:${32 * U}px;letter-spacing:.3em;text-transform:uppercase;color:${L.dataset.kind === 'brand' ? ink : look.A};margin-bottom:${34 * U}px;`, card, esc(d.kicker || 'Menu'));
      const rows = items.map((it, i) => {
        const row = el('div', `display:flex;align-items:baseline;gap:${16 * U}px;opacity:0;font-family:${look.ui};`, card);
        el('span', `font-weight:700;font-size:${44 * U}px;color:${ink};white-space:nowrap;`, row, esc(it.title || ''));
        el('span', `flex:1;border-bottom:${3 * U}px dotted ${rgba(ink, 0.25)};transform:translateY(-${10 * U}px);`, row);
        el('span', `font-weight:800;font-size:${44 * U}px;color:${L.dataset.kind === 'brand' ? ink : look.A};white-space:nowrap;`, row, esc(it.price || ''));
        row.style.marginBottom = i < items.length - 1 ? `${30 * U}px` : '0';
        return row;
      });
      ctx.tl.fromTo(card, { y: 80 * U, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, t0);
      rows.forEach((row, i) => { ctx.tl.fromTo(row, { opacity: 0, x: -24 * U }, { opacity: 1, x: 0, duration: 0.45, ease: 'power2.out' }, t0 + 0.5 + i * 0.16); ctx.sfx.push({ t: t0 + 0.5 + i * 0.16, k: 'tick', v: 0.3 }); });
      return t0 + this.dur;
    },
  };

  // 26. Receipt: an itemised paper receipt tearing into view, ending on a total and the way to order.
  P['info-receipt'] = {
    family: 'info', label: 'Receipt', tags: { energy: 'calm' }, dur: 4.2,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx;
      const items = (d.items || []).slice(0, 3);
      const paper = el('div', `position:absolute;left:${W * 0.5 - 300 * U}px;top:${H * 0.16}px;width:${600 * U}px;padding:${52 * U}px ${44 * U}px;background:#FDFBF4;color:#1A1A1A;font-family:'Courier New', monospace;box-shadow:0 ${50 * U}px ${100 * U}px ${-30 * U}px rgba(0,0,0,.55);clip-path:polygon(0 0,100% 0,100% 97%,95% 100%,90% 97%,85% 100%,80% 97%,75% 100%,70% 97%,65% 100%,60% 97%,55% 100%,50% 97%,45% 100%,40% 97%,35% 100%,30% 97%,25% 100%,20% 97%,15% 100%,10% 97%,5% 100%,0 97%);`, L);
      el('div', `text-align:center;font-weight:700;font-size:${38 * U}px;letter-spacing:.08em;text-transform:uppercase;`, paper, esc(d.name || ''));
      el('div', `text-align:center;font-size:${26 * U}px;opacity:.6;margin-top:${6 * U}px;border-bottom:${2 * U}px dashed rgba(0,0,0,.25);padding-bottom:${26 * U}px;`, paper, esc(d.category || ''));
      const rows = items.map((it) => el('div', `display:flex;justify-content:space-between;font-size:${30 * U}px;padding:${14 * U}px 0;opacity:0;`, paper, `<span>${esc(it.title || '')}</span><span>${esc(it.price || '')}</span>`));
      const total = el('div', `display:flex;justify-content:space-between;font-weight:800;font-size:${34 * U}px;margin-top:${18 * U}px;padding-top:${18 * U}px;border-top:${2 * U}px dashed rgba(0,0,0,.25);opacity:0;`, paper, `<span>TOTAL</span><span>${esc(d.total || '')}</span>`);
      el('div', `text-align:center;font-size:${26 * U}px;margin-top:${28 * U}px;font-weight:700;letter-spacing:.1em;`, paper, esc(d.cta || 'Thank you'));
      ctx.tl.fromTo(paper, { y: -140 * U, rotation: -2 }, { y: 0, rotation: 0, duration: 0.8, ease: 'bounce.out' }, t0);
      rows.forEach((row, i) => ctx.tl.fromTo(row, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t0 + 0.9 + i * 0.22));
      ctx.tl.fromTo(total, { opacity: 0 }, { opacity: 1, duration: 0.35 }, t0 + 0.9 + rows.length * 0.22 + 0.1);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.4 }, { t: t0 + 0.9 + rows.length * 0.22 + 0.1, k: 'chime', v: 0.5 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 27. Price tag: a swinging die-cut tag, an alternative to the price-burst for the same offer/price data.
  P['info-tag'] = {
    family: 'info', label: 'Price tag', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const wrap = el('div', `position:absolute;left:50%;top:${H * 0.42}px;transform-origin:50% -${60 * U}px;`, L);
      el('div', `position:absolute;left:50%;top:-${60 * U}px;width:${4 * U}px;height:${60 * U}px;background:${rgba(ink, 0.35)};transform:translateX(-50%);`, wrap);
      const tag = el('div', `position:relative;left:-${220 * U}px;width:${440 * U}px;padding:${50 * U}px ${40 * U}px;border-radius:${28 * U}px;background:${fillColor(ctx, L, ink, look)};color:${onFill(ctx, L, ink, look)};text-align:center;font-family:${look.ui};box-shadow:0 ${30 * U}px ${70 * U}px ${-20 * U}px rgba(0,0,0,.45);`, wrap);
      el('div', `position:absolute;left:50%;top:-${16 * U}px;width:${32 * U}px;height:${32 * U}px;border-radius:50%;background:${ctx.look.dark ? '#0E0D12' : '#F4F3F8'};transform:translateX(-50%);box-shadow:inset 0 0 0 ${3 * U}px ${rgba(ink, 0.2)};`, tag);
      el('div', `font-weight:700;font-size:${30 * U}px;letter-spacing:.22em;text-transform:uppercase;opacity:.85;`, tag, esc(d.label || 'Special price'));
      el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${96 * U}px;line-height:1;margin-top:${14 * U}px;`, tag, esc(d.price || ''));
      if (d.cta) el('div', `font-weight:700;font-size:${28 * U}px;margin-top:${18 * U}px;opacity:.85;`, tag, esc(d.cta));
      ctx.tl.fromTo(wrap, { rotation: -14, scale: 0.7, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.8)' }, t0);
      ctx.tl.to(wrap, { rotation: 6, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 3 }, t0 + 0.7);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.6 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 28. Save-the-date calendar page: an alternative to the digit countdown for the same "when" data.
  P['info-calendar'] = {
    family: 'info', label: 'Calendar page', tags: { energy: 'calm' }, dur: 4.0,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const page = el('div', `position:absolute;left:50%;top:${H * 0.3}px;width:${420 * U}px;margin-left:-${210 * U}px;border-radius:${36 * U}px;overflow:hidden;background:${cardBg(ctx, L, ink)};box-shadow:0 ${40 * U}px ${90 * U}px ${-30 * U}px rgba(0,0,0,.4);text-align:center;font-family:${look.ui};`, L);
      el('div', `background:${fillColor(ctx, L, ink, look)};color:${onFill(ctx, L, ink, look)};padding:${22 * U}px;font-weight:800;font-size:${32 * U}px;letter-spacing:.25em;text-transform:uppercase;`, page, esc(d.month || 'Save the date'));
      el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${180 * U}px;line-height:1;padding:${40 * U}px 0 ${10 * U}px;color:${ink};`, page, esc(d.day || ''));
      el('div', `font-weight:700;font-size:${34 * U}px;padding-bottom:${40 * U}px;color:${rgba(ink, 0.8)};`, page, esc(d.weekday || ''));
      const kick = el('div', `position:absolute;left:0;right:0;top:${H * 0.3 - 70 * U}px;text-align:center;font-family:${look.ui};font-weight:800;font-size:${40 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${L.dataset.kind === 'brand' ? ink : look.A};`, L, esc(d.kicker || 'Coming up'));
      const cap = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.3 + 330 * U}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${38 * U}px;color:${ink};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(page, { scale: 0.7, opacity: 0, rotation: -6 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.8)' }, t0);
      ctx.tl.fromTo(kick, { opacity: 0, y: -20 * U }, { opacity: 1, y: 0, duration: 0.5 }, t0 + 0.2);
      ctx.tl.fromTo(cap, { opacity: 0, y: 20 * U }, { opacity: 1, y: 0, duration: 0.5 }, t0 + 0.9);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.5 });
      return t0 + this.dur;
    },
  };

  // 29. Category badge: a bold intro card naming what kind of business this is -- useful mid-film variety
  // for a business whose name alone doesn't say what it sells.
  P['info-category'] = {
    family: 'info', label: 'Category badge', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const ring = el('div', `position:absolute;left:50%;top:${H * 0.4}px;width:${440 * U}px;height:${440 * U}px;margin:-${220 * U}px 0 0 -${220 * U}px;border-radius:50%;border:${6 * U}px solid ${rgba(fillColor(ctx, L, ink, look), 0.9)};display:grid;place-items:center;text-align:center;`, L);
      el('div', `font-family:${look.ui};font-weight:800;font-size:${30 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.6)};`, ring, esc(d.name || ''));
      const cat = el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${72 * U}px;line-height:1.05;color:${ink};padding:0 ${40 * U}px;margin-top:${10 * U}px;`, ring, esc(d.category || ''));
      void cat;
      const sub = el('div', `position:absolute;left:0;right:0;top:${H * 0.4 + 260 * U}px;text-align:center;font-family:${look.ui};font-weight:600;font-size:${36 * U}px;color:${rgba(ink, 0.75)};`, L, esc(d.sub || ''));
      ctx.tl.fromTo(ring, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.75, ease: 'back.out(2)' }, t0);
      ctx.tl.fromTo(sub, { opacity: 0, y: 20 * U }, { opacity: 1, y: 0, duration: 0.5 }, t0 + 0.8);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.55 });
      return t0 + this.dur;
    },
  };

  // 30. Tap to call: a big phone-dial button mockup -- an alternative "how to reach us" moment for when
  // a phone number is the only contact detail the owner gave (no address to show on a map).
  P['info-call'] = {
    family: 'info', label: 'Tap to call', tags: { energy: 'medium' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      el('div', `position:absolute;left:0;right:0;top:${H * 0.24}px;text-align:center;font-family:${look.ui};font-weight:800;font-size:${40 * U}px;letter-spacing:.22em;text-transform:uppercase;color:${L.dataset.kind === 'brand' ? ink : look.A};`, L, esc(d.kicker || 'Call to order'));
      const btn = el('div', `position:absolute;left:50%;top:${H * 0.4}px;width:${560 * U}px;margin-left:-${280 * U}px;padding:${44 * U}px ${50 * U}px;border-radius:${50 * U}px;background:${fillColor(ctx, L, ink, look)};color:${onFill(ctx, L, ink, look)};display:flex;align-items:center;gap:${30 * U}px;font-family:${look.ui};box-shadow:0 ${30 * U}px ${70 * U}px ${-20 * U}px rgba(0,0,0,.4);`, L);
      el('div', `width:${96 * U}px;height:${96 * U}px;border-radius:50%;background:${rgba(onFill(ctx, L, ink, look), 0.18)};display:grid;place-items:center;flex:none;`, btn, `<svg width="${46 * U}" height="${46 * U}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7 12.8 12.8 0 0 0 .7 2.8 2 2 0 0 1-.4 2.1L8 10a16 16 0 0 0 6 6l1.4-1.4a2 2 0 0 1 2.1-.4 12.8 12.8 0 0 0 2.8.7 2 2 0 0 1 1.7 2z"/></svg>`);
      const txt = el('div', '', btn);
      el('div', `font-weight:800;font-size:${50 * U}px;letter-spacing:-.01em;`, txt, esc(d.phone || ''));
      el('div', `font-weight:600;font-size:${30 * U}px;opacity:.85;margin-top:${4 * U}px;`, txt, esc(d.name || ''));
      ctx.tl.fromTo(btn, { y: 70 * U, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, t0);
      ctx.tl.to(btn, { scale: 1.04, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 3 }, t0 + 0.8);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.5 }, { t: t0 + 0.8, k: 'tick', v: 0.3 });
      return t0 + this.dur;
    },
  };

  const ICON2 = {
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z', truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    leaf: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7', check: 'M20 6 9 17l-5-5', gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  };
  const icon2 = (k, size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON2[k] || ICON2.check}"/></svg>`;
  const BADGE_ICONS = ['bolt', 'shield', 'truck', 'leaf', 'gift'];

  // 31. Badge row: each feature gets its own icon medallion, a third look for the "why us" moment
  // alongside the existing checklist and tile styles.
  P['info-badges'] = {
    family: 'info', label: 'Badge row', tags: { energy: 'medium' }, dur: 3.8,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const items = (d.items || []).slice(0, 3);
      el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${H * 0.16}px;font-family:${look.display};font-weight:${look.dw};font-size:${110 * U}px;line-height:1.02;letter-spacing:-.03em;color:${ink};`, L, esc(d.headline || ''));
      const row = el('div', `position:absolute;left:0;right:0;top:${H * 0.46}px;display:flex;justify-content:center;gap:${50 * U}px;`, L);
      const cols = items.map((txt, i) => {
        const col = el('div', `display:flex;flex-direction:column;align-items:center;gap:${22 * U}px;width:${260 * U}px;text-align:center;opacity:0;`, row);
        el('div', `width:${140 * U}px;height:${140 * U}px;border-radius:50%;background:${fillColor(ctx, L, ink, look)};display:grid;place-items:center;`, col, icon2(BADGE_ICONS[i % BADGE_ICONS.length], 64 * U, onFill(ctx, L, ink, look)));
        el('div', `font-family:${look.ui};font-weight:700;font-size:${38 * U}px;line-height:1.2;color:${ink};`, col, esc(txt));
        return col;
      });
      cols.forEach((c, i) => { ctx.tl.fromTo(c, { opacity: 0, y: 40 * U, scale: 0.7 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(2)' }, t0 + 0.3 + i * 0.18); ctx.sfx.push({ t: t0 + 0.3 + i * 0.18, k: 'pop', v: 0.4 }); });
      void W;
      return t0 + this.dur;
    },
  };

  // 32. Guarantee stamp: one of the business's own feature phrases, restyled as a circular trust stamp --
  // never a new claim, just the owner's own words in a different frame.
  P['info-guarantee'] = {
    family: 'info', label: 'Guarantee stamp', tags: { energy: 'calm' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const stamp = el('div', `position:absolute;left:50%;top:${H * 0.42}px;width:${460 * U}px;height:${460 * U}px;margin:-${230 * U}px 0 0 -${230 * U}px;border-radius:50%;border:${8 * U}px double ${fillColor(ctx, L, ink, look)};display:grid;place-items:center;text-align:center;padding:${50 * U}px;transform:rotate(-8deg);`, L);
      el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${60 * U}px;line-height:1.08;color:${ink};`, stamp, esc(d.text || ''));
      const name = el('div', `position:absolute;left:0;right:0;top:${H * 0.42 + 260 * U}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${32 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${rgba(ink, 0.7)};`, L, esc(d.name || ''));
      ctx.tl.fromTo(stamp, { scale: 2.2, opacity: 0, rotation: 10 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.6, ease: 'power3.out' }, t0);
      ctx.tl.fromTo(name, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0 + 0.6);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.7 });
      void W; void H;
      return t0 + this.dur;
    },
  };

  // 33. Hours card: only ever shown when the owner actually typed in opening hours.
  P['info-hours'] = {
    family: 'info', label: 'Hours card', tags: { energy: 'calm' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const card = el('div', `position:absolute;left:${80 * U}px;right:${80 * U}px;top:${H * 0.34}px;padding:${56 * U}px;border-radius:${44 * U}px;background:${cardBg(ctx, L, ink)};text-align:center;box-shadow:0 ${40 * U}px ${90 * U}px ${-30 * U}px rgba(0,0,0,.4);`, L);
      el('div', `width:${100 * U}px;height:${100 * U}px;border-radius:50%;background:${fillColor(ctx, L, ink, look)};margin:0 auto ${30 * U}px;display:grid;place-items:center;`, card, icon2('clock', 50 * U, onFill(ctx, L, ink, look)));
      el('div', `font-family:${look.ui};font-weight:800;font-size:${32 * U}px;letter-spacing:.2em;text-transform:uppercase;color:${L.dataset.kind === 'brand' ? ink : look.A};`, card, esc(d.kicker || "Today's hours"));
      el('div', `font-family:${look.display};font-weight:${look.dw};font-size:${62 * U}px;line-height:1.1;margin-top:${18 * U}px;color:${ink};`, card, esc(d.hours || ''));
      ctx.tl.fromTo(card, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.8)' }, t0);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.45 });
      void W;
      return t0 + this.dur;
    },
  };

  // 34. Social handle: only ever shown when the owner actually gave a handle to follow.
  P['info-social'] = {
    family: 'info', label: 'Follow us', tags: { energy: 'calm' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      el('div', `position:absolute;left:0;right:0;top:${H * 0.32}px;text-align:center;font-family:${look.ui};font-weight:700;font-size:${34 * U}px;letter-spacing:.25em;text-transform:uppercase;color:${rgba(ink, 0.75)};`, L, esc(d.kicker || 'Follow us'));
      const h = el('div', `position:absolute;left:${60 * U}px;right:${60 * U}px;top:${H * 0.4}px;text-align:center;font-family:${look.display};font-weight:${look.dw};font-size:${96 * U}px;line-height:1.05;color:${fillColor(ctx, L, ink, look)};`, L, esc(d.handle || ''));
      ctx.tl.fromTo(h, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' }, t0 + 0.2);
      ctx.sfx.push({ t: t0 + 0.2, k: 'pop', v: 0.5 });
      void W;
      return t0 + this.dur;
    },
  };

  // 35. Delivery badge: only ever shown when the owner actually described their delivery/pickup.
  P['info-delivery'] = {
    family: 'info', label: 'Delivery badge', tags: { energy: 'medium' }, dur: 3.6,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const row = el('div', `position:absolute;left:${70 * U}px;right:${70 * U}px;top:${H * 0.38}px;display:flex;align-items:center;gap:${30 * U}px;padding:${44 * U}px;border-radius:${44 * U}px;background:${cardBg(ctx, L, ink)};box-shadow:0 ${30 * U}px ${80 * U}px ${-20 * U}px rgba(0,0,0,.4);`, L);
      el('div', `width:${110 * U}px;height:${110 * U}px;border-radius:${28 * U}px;background:${fillColor(ctx, L, ink, look)};display:grid;place-items:center;flex:none;`, row, icon2('truck', 56 * U, onFill(ctx, L, ink, look)));
      el('div', `font-family:${look.ui};font-weight:700;font-size:${44 * U}px;line-height:1.2;color:${ink};`, row, esc(d.text || ''));
      ctx.tl.fromTo(row, { x: -80 * U, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, t0);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.4 });
      void W;
      return t0 + this.dur;
    },
  };

  // 36. Flash banner: only ever shown when the owner actually said what's limited or running out.
  P['info-flash'] = {
    family: 'info', label: 'Flash banner', tags: { energy: 'high' }, dur: 3.4,
    build(ctx, L, t0, d) {
      const { W, H, U, look } = ctx, ink = inkOn(ctx, L.dataset.kind);
      const band = el('div', `position:absolute;left:0;right:0;top:${H * 0.42}px;padding:${40 * U}px 0;background:${fillColor(ctx, L, ink, look)};transform:translateY(-50%) rotate(-3deg);box-shadow:0 ${20 * U}px ${50 * U}px rgba(0,0,0,.35);`, L);
      el('div', `text-align:center;font-family:${look.ui};font-weight:900;font-size:${56 * U}px;letter-spacing:.08em;text-transform:uppercase;color:${onFill(ctx, L, ink, look)};`, band, esc(d.text || ''));
      ctx.tl.fromTo(band, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.5, ease: 'power3.out' }, t0);
      ctx.tl.to(band, { x: 10 * U, duration: 0.08, repeat: 5, yoyo: true }, t0 + 0.5);
      ctx.sfx.push({ t: t0, k: 'pop', v: 0.7 });
      void W; void H;
      return t0 + this.dur;
    },
  };
})();
