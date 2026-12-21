// Ambient background decoration: a handful of small, slow-moving accent shapes that live
// behind a scene's real content and keep moving for the scene's whole length.
//
// Why this exists (named defect, not speculative polish): after the idle-motion fix, a
// layer's own text/photo has a small continuous bob during its hold — but the FRAME
// ITSELF, behind that content, was still just a flat/gradient/vignette background sitting
// completely still. A static backdrop behind a gently-bobbing headline still reads as "a
// card with animated text" rather than "a living motion-graphics frame". This is the next
// layer down: motion that belongs to the scene as a whole, independent of any one layer's
// own entrance/exit choreography.
//
// Hard constraints carried over from render.js's own rules (see its header comment and
// the idle-motion fix):
//   1. Every animation here is a plain `tl.fromTo(...)` pushed onto the SAME shared GSAP
//      timeline the rest of the renderer drives. The capture pipeline seeks that one
//      timeline frame-by-frame; anything driven by CSS keyframes/transitions or its own
//      clock would silently desync from the captured frames.
//   2. No GSAP `repeat:-1`. An infinite-repeat child tween makes its parent timeline's own
//      `duration()` return Infinity, which breaks the export pipeline's seek/record-to-
//      length logic (this exact bug was caught and fixed once already for idle motion).
//      Every repeating tween here has its repeat count computed from the real scene
//      duration, or runs once, start to finish, with no repeat at all.
//   3. Deterministic: "the same style renders identically every time" is an existing,
//      tested guarantee (test.mjs). Decoration layout must be a pure function of
//      (style, theme, sceneId) — never Math.random() — so a seeded PRNG is used instead.

/** Tiny deterministic PRNG (mulberry32-ish) seeded from a string, so the same
 *  (theme, scene) pair always draws the same decoration layout. */
function seededRng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let state = h >>> 0;
  return function next() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Returns { html, ops } for a scene's background decoration layer.
 * @param sceneId   e.g. "scene-0" — used to build unique element ids and as part of the seed
 * @param style     resolved style object (reads style.decor)
 * @param theme     the plan's theme (reads .accent/.text, falls back gracefully if absent)
 * @param t         the scene's absolute start time on the shared timeline (seconds)
 * @param dur       the scene's own duration (seconds, already pace-scaled)
 */
export function decorHtml(sceneId, style, theme, t, dur) {
  const kind = style.decor;
  if (!kind || kind === 'none') return { html: '', ops: [] };

  const rnd = seededRng(`${sceneId}:${kind}:${theme?.accent || ''}`);
  const accent = theme?.accent || '#9aa0ff';
  const soft = theme?.text || '#ffffff';
  const html = [];
  const ops = [];

  if (kind === 'orbit-dots') {
    // A handful of soft accent-colored dots, each drifting slowly along its own small
    // path — not synchronized, so the motion reads as ambient rather than mechanical.
    // Suits moody/premium styles (luxury, cinematic) where the decoration should be felt,
    // not noticed.
    const count = 4;
    for (let i = 0; i < count; i++) {
      const id = `${sceneId}-decor-${i}`;
      const size = 5 + rnd() * 9;
      const left = 8 + rnd() * 82;
      const top = 10 + rnd() * 78;
      const opacity = 0.08 + rnd() * 0.10;
      html.push(
        `<div id="${id}" class="decor" style="position:absolute;left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;` +
        `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;border-radius:50%;` +
        `background:${accent};opacity:${opacity.toFixed(2)};filter:blur(0.5px);pointer-events:none;"></div>`
      );
      const dx = (8 + rnd() * 14).toFixed(1);
      const dy = (10 + rnd() * 16).toFixed(1);
      const half = 2.6 + rnd() * 1.6; // one-way duration, seconds — slow and ambient
      const cycles = Math.max(1, Math.floor(dur / (half * 2)));
      ops.push(
        `tl.fromTo('#${id}', {x:0, y:0}, {x:${dx}, y:${dy}, duration:${half.toFixed(2)}, ` +
        `ease:'sine.inOut', yoyo:true, repeat:${cycles - 1}}, ${t.toFixed(3)});`
      );
    }
  } else if (kind === 'drift-lines') {
    // Thin accent streaks crossing the frame once, left-to-right-ish, at staggered angles
    // and start times — a cheap, energetic cue well suited to fast/upbeat styles (bold,
    // commercial). One-shot linear motion (no repeat at all), so there's no infinite-
    // duration risk to even think about here.
    const count = 3;
    for (let i = 0; i < count; i++) {
      const id = `${sceneId}-decor-${i}`;
      const top = 8 + rnd() * 84;
      const wPct = 16 + rnd() * 16;
      const rot = -22 + rnd() * 44;
      const opacity = 0.05 + rnd() * 0.07;
      const delay = rnd() * Math.max(0, dur * 0.3);
      html.push(
        `<div id="${id}" class="decor" style="position:absolute;left:-22%;top:${top.toFixed(1)}%;` +
        `width:${wPct.toFixed(1)}%;height:2px;background:${accent};opacity:${opacity.toFixed(2)};` +
        `transform:rotate(${rot.toFixed(1)}deg);pointer-events:none;"></div>`
      );
      const travel = (dur - delay).toFixed(3);
      ops.push(
        `tl.fromTo('#${id}', {x:'0%'}, {x:'170%', duration:${travel}, ease:'none'}, ${(t + delay).toFixed(3)});`
      );
    }
  } else if (kind === 'confetti') {
    // Small rotating squares, continuously spinning and drifting — for a playful/colorful
    // style. Uses only the plan's own theme colors (accent + soft), same discipline as
    // every other decor kind: this renderer never invents a color outside theme.js's
    // fixed palettes, even for something as deliberately fun as confetti.
    const count = 6;
    for (let i = 0; i < count; i++) {
      const id = `${sceneId}-decor-${i}`;
      const size = 10 + rnd() * 14;
      const left = 6 + rnd() * 86;
      const top = 8 + rnd() * 80;
      const opacity = 0.14 + rnd() * 0.14;
      const color = i % 2 === 0 ? accent : (theme?.soft || accent);
      const startRot = Math.floor(rnd() * 40) - 20;
      html.push(
        `<div id="${id}" class="decor" style="position:absolute;left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;` +
        `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;border-radius:3px;` +
        `background:${color};opacity:${opacity.toFixed(2)};transform:rotate(${startRot}deg);pointer-events:none;"></div>`
      );
      // one continuous spin across the scene's whole life (no repeat needed — a single
      // longer rotation, naturally bounded by `dur`) plus a small bob so it never looks
      // like it's spinning in place on a fixed axis.
      const endRot = startRot + (rnd() > 0.5 ? 1 : -1) * (90 + rnd() * 180);
      ops.push(
        `tl.fromTo('#${id}', {rotation:${startRot}}, {rotation:${endRot}, duration:${dur.toFixed(3)}, ease:'none'}, ${t.toFixed(3)});`
      );
      const dy = (6 + rnd() * 8).toFixed(1);
      const half = 1.6 + rnd() * 1.2;
      const cycles = Math.max(1, Math.floor(dur / (half * 2)));
      ops.push(
        `tl.fromTo('#${id}', {y:0}, {y:${dy}, duration:${half.toFixed(2)}, ease:'sine.inOut', ` +
        `yoyo:true, repeat:${cycles - 1}}, ${t.toFixed(3)});`
      );
    }
  } else if (kind === 'floating-grid') {
    // A sparse scatter of very faint dots with a small vertical drift each — quiet enough
    // to sit behind minimalist/editorial content without competing with the generous
    // negative space those styles are built around.
    const count = 5;
    for (let i = 0; i < count; i++) {
      const id = `${sceneId}-decor-${i}`;
      const size = 2.4 + rnd() * 2.2;
      const left = 6 + rnd() * 88;
      const top = 6 + rnd() * 88;
      const opacity = 0.07 + rnd() * 0.08;
      html.push(
        `<div id="${id}" class="decor" style="position:absolute;left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;` +
        `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;border-radius:50%;` +
        `background:${soft};opacity:${opacity.toFixed(2)};pointer-events:none;"></div>`
      );
      const dy = (7 + rnd() * 7).toFixed(1);
      const half = 3.2 + rnd() * 1.8;
      const cycles = Math.max(1, Math.floor(dur / (half * 2)));
      ops.push(
        `tl.fromTo('#${id}', {y:0}, {y:${dy}, duration:${half.toFixed(2)}, ease:'sine.inOut', ` +
        `yoyo:true, repeat:${cycles - 1}}, ${t.toFixed(3)});`
      );
    }
  } else if (kind === 'glow-blob') {
    // Large, soft, heavily-blurred colored shapes drifting slowly — the big bokeh-style
    // glow backgrounds seen throughout the reference motion-graphics ads supplied this
    // session. Deliberately much bigger and bolder than orbit-dots (which reads as
    // "distant specks"): this reads as actual colored light filling part of the frame,
    // the way a real bokeh/glow background does. Still built from nothing but the plan's
    // own theme colors, still a bounded yoyo drift (no infinite repeat), still seeded —
    // same discipline as every other decor kind above.
    const count = 3;
    for (let i = 0; i < count; i++) {
      const id = `${sceneId}-decor-${i}`;
      const size = 220 + rnd() * 220; // 220-440px — big enough to read as a glow, not a dot
      const left = -10 + rnd() * 90;
      const top = -10 + rnd() * 90;
      const opacity = 0.16 + rnd() * 0.14;
      const color = i % 2 === 0 ? accent : (theme?.soft || accent);
      const blur = 36 + rnd() * 28;
      html.push(
        `<div id="${id}" class="decor" style="position:absolute;left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;` +
        `width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;border-radius:50%;` +
        `background:${color};opacity:${opacity.toFixed(2)};filter:blur(${blur.toFixed(0)}px);pointer-events:none;"></div>`
      );
      // slow, large-radius drift — big soft shapes read as "floating light", not "bouncing
      // ball", so the travel distance is bigger and the half-cycle is slower than
      // orbit-dots' small specks.
      const dx = (16 + rnd() * 22).toFixed(1);
      const dy = (12 + rnd() * 20).toFixed(1);
      const half = 4.2 + rnd() * 2.4;
      const cycles = Math.max(1, Math.floor(dur / (half * 2)));
      ops.push(
        `tl.fromTo('#${id}', {x:0, y:0}, {x:${dx}, y:${dy}, duration:${half.toFixed(2)}, ` +
        `ease:'sine.inOut', yoyo:true, repeat:${cycles - 1}}, ${t.toFixed(3)});`
      );
    }
  }

  return { html: html.join('\n'), ops };
}
