// Turns a director plan (theme + scenes of layers) into the single self-contained HTML
// document the capture pipeline expects: it loads this in a hidden iframe and drives
// animation by calling `window.__timeline.seek(t)` frame by frame, so everything here
// must be driven by ONE GSAP timeline assigned to `window.__timeline` — nothing may
// animate on its own clock (setTimeout/CSS transitions/CSS @keyframes), or it will be
// out of sync with the frames being captured.

// vmin (% of whichever of width/height is smaller), not vw: a vw value tuned for a tall
// 1080x1920 frame comes out roughly twice too large on a 1920x1080 landscape frame, since
// vw tracks width alone. vmin keeps text proportionate across every aspect ratio.
const FONT_SIZE = { xl: '9vmin', lg: '6.2vmin', md: '4.6vmin', sm: '3.6vmin' };

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function layerHtml(layer, i, sceneIdx) {
  const id = `l-${sceneIdx}-${i}`;
  // Centering is done by GSAP (xPercent/yPercent, set once below), not by a CSS
  // `transform`, because any GSAP tween on this element (x, y, scale...) replaces the
  // whole transform rather than composing with a plain CSS one.
  const posStyle = `left:${layer.position.x};top:${layer.position.y};`;
  if (layer.type === 'text') {
    const f = FONT_SIZE[layer.style.size] || FONT_SIZE.md;
    // optional chip/card look (used by some blocks for tags, CTAs, bordered offers) — a
    // plain text layer (no bg/border) renders exactly as before.
    const bg = layer.style.bg ? `background:${layer.style.bg};` : '';
    const border = layer.style.border ? `border:${layer.style.border};` : '';
    const radius = layer.style.radius != null ? `border-radius:${layer.style.radius}px;` : '';
    const padding = layer.style.bg || layer.style.border ? 'padding:0.5em 1em;' : '';
    return `<div id="${id}" class="layer text" style="${posStyle}font-size:${f};font-weight:${layer.style.weight};color:${layer.style.color};text-align:${layer.style.align};${bg}${border}${radius}${padding}">${esc(layer.text)}</div>`;
  }
  if (layer.type === 'image') {
    const w = layer.size?.w || '70%', h = layer.size?.h || '40%', r = layer.radius || 0;
    const border = layer.border ? `border:${layer.border};` : '';
    return `<div id="${id}" class="layer" style="${posStyle}width:${w};height:${h};border-radius:${r}px;overflow:hidden;${border}">
      <img src="${esc(layer.src)}" style="width:100%;height:100%;object-fit:${layer.fit || 'cover'};display:block;" />
    </div>`;
  }
  if (layer.type === 'shape') {
    const w = layer.size?.w || '10px', h = layer.size?.h || '10px';
    const radius = layer.shape === 'dot' ? '50%' : '2px';
    return `<div id="${id}" class="layer" style="${posStyle}width:${w};height:${h};border-radius:${radius};background:${layer.color};"></div>`;
  }
  return '';
}

function sceneBackgroundCss(bg) {
  if (bg.type === 'solid') return `background:${bg.color};`;
  // gradient-drift: a slow-panning diagonal gradient; the pan itself is driven by the
  // timeline below (backgroundPosition tween), not a CSS animation, so it stays in sync.
  return `background-image:linear-gradient(135deg, ${bg.from}, ${bg.to}); background-size:220% 220%; background-position:0% 50%;`;
}

/** Animation "kind" -> a GSAP `.fromTo` call description. Kept as a tiny fixed table —
 *  blocks may only use these, so the renderer never has to interpret free-form AI output. */
function fromVars(kind) {
  switch (kind) {
    case 'rise-fade': return { autoAlpha: 0, y: 26 };
    case 'fade': return { autoAlpha: 0 };
    // a plain pixel nudge, not xPercent: xPercent is reserved for the constant -50%
    // centering set once on every layer (see gsap.set below) and must never be
    // touched by an individual animation, or the layer snaps to a top-left anchor.
    case 'slide-fade': return { autoAlpha: 0, x: -140 }; // direction applied by caller via sign
    case 'pop': return { autoAlpha: 0, scale: 0.6 };
    case 'wipe-x': return { scaleX: 0 };
    default: return { autoAlpha: 0 };
  }
}

// Which (if any) sound effect plays when a layer's "in" animation kind fires. Kept as a
// tiny fixed table, same spirit as `fromVars` — the renderer never interprets free-form
// input, it only ever reaches for one of these three (synthesized, unlicensed-free)
// sounds in web/public/sfx/.
function sfxForKind(kind) {
  switch (kind) {
    case 'pop': return { k: 'pop', v: 1 };
    case 'wipe-x': return { k: 'whoosh', v: 0.75 };
    case 'slide-fade': return { k: 'whoosh', v: 0.45 };
    default: return null;
  }
}

export function renderToHtml(plan, {
  gsapSrc = '/vendor/gsap/gsap.min.js', width = 1080, height = 1920,
  music = true, musicUrl = '/music/ambient-bed.wav',
} = {}) {
  const scenesCss = [];
  const scenesHtml = [];
  const timelineOps = [];
  const sfxEvents = [];
  let t = 0; // seconds, cumulative

  plan.scenes.forEach((scene, si) => {
    const dur = scene.durationMs / 1000;
    const sceneId = `scene-${si}`;
    scenesCss.push(`#${sceneId}{position:absolute;inset:0;opacity:${si === 0 ? 1 : 0};${sceneBackgroundCss(scene.background)}}`);
    const layersHtml = scene.layers.map((layer, li) => layerHtml(layer, li, si)).join('\n');
    scenesHtml.push(`<div id="${sceneId}" class="scene">${layersHtml}</div>`);

    // scene-level crossfade (skip fading in scene 0, it's visible from the start)
    if (si > 0) timelineOps.push(`tl.to('#${sceneId}', {autoAlpha:1, duration:0.3}, ${t.toFixed(3)});`);
    const fadeOutAt = t + dur - 0.3;
    timelineOps.push(`tl.to('#${sceneId}', {autoAlpha:0, duration:0.3}, ${fadeOutAt.toFixed(3)});`);
    // background drift over the scene's hold
    if (scene.background.type === 'gradient-drift') {
      timelineOps.push(`tl.to('#${sceneId}', {backgroundPosition:'100% 50%', duration:${dur.toFixed(3)}, ease:'none'}, ${t.toFixed(3)});`);
    }

    // a soft open cue, and a closing cue over the last scene — on top of (not instead of)
    // whatever that scene's own layers already trigger below.
    if (si === 0) sfxEvents.push({ k: 'chime', t: 0.04, v: 0.8 });
    if (si === plan.scenes.length - 1) sfxEvents.push({ k: 'chime', t: t + 0.1, v: 0.7 });

    scene.layers.forEach((layer, li) => {
      const id = `l-${si}-${li}`;
      const inAt = t + layer.anim.in.atMs / 1000;
      const inDur = layer.anim.in.durationMs / 1000;
      const from = fromVars(layer.anim.in.kind);
      if (layer.anim.in.kind === 'slide-fade' && layer.anim.in.from === 'right') from.x = 140;
      const ease = layer.anim.in.kind === 'pop' ? 'back.out(1.8)' : 'power2.out';
      // "to" always restates every animatable prop at its rest value — xPercent/yPercent
      // are deliberately absent here (and from every `from` above): they're owned by the
      // one-time gsap.set() below and must stay untouched by every later tween.
      timelineOps.push(`tl.fromTo('#${id}', ${JSON.stringify(from)}, {autoAlpha:1, y:0, x:0, scale:1, scaleX:1, duration:${inDur.toFixed(3)}, ease:'${ease}'}, ${inAt.toFixed(3)});`);
      if (layer.anim.out) {
        const outAt = t + (layer.anim.hold?.untilMs ? layer.anim.hold.untilMs / 1000 : (dur - 0.3));
        const outDur = layer.anim.out.durationMs / 1000;
        timelineOps.push(`tl.to('#${id}', {autoAlpha:0, duration:${outDur.toFixed(3)}}, ${outAt.toFixed(3)});`);
      }
      const sfx = sfxForKind(layer.anim.in.kind);
      if (sfx) sfxEvents.push({ k: sfx.k, t: inAt, v: sfx.v });
    });

    t += dur;
  });

  const totalDuration = t;

  return `<!DOCTYPE html><html><head><meta charset="utf-8" />
<script src="${gsapSrc}"></script>
<style>
  html,body{margin:0;padding:0;background:#000;overflow:hidden;}
  #stage{position:relative;width:${width}px;height:${height}px;font-family:'Inter','Helvetica Neue',Arial,sans-serif;}
  .scene{will-change:opacity,background-position;}
  .layer{position:absolute;white-space:pre-wrap;word-break:break-word;}
  .layer.text{max-width:88%;line-height:1.15;}
  ${scenesCss.join('\n  ')}
</style></head>
<body>
<div id="stage">
${scenesHtml.join('\n')}
</div>
<script>
  // sound effects are precomputed here (not pushed live during playback) because the
  // export pipeline reads window.__sfx once, right after this document loads, before any
  // frame is captured — see web/src/lib/exportVideo.js.
  window.__sfx = ${JSON.stringify(sfxEvents)};
  window.ADFLASH_DATA = { ${music ? `music: { url: ${JSON.stringify(musicUrl)} }` : ''} };
  // every layer is centered on its x/y position via xPercent/yPercent, set ONCE here and
  // never touched again — all later tweens animate x/y/scale, which GSAP composes with
  // this, instead of replacing it.
  gsap.set('.layer', { xPercent: -50, yPercent: -50 });
  var tl = gsap.timeline({ paused: true });
  ${timelineOps.join('\n  ')}
  tl.duration(${totalDuration.toFixed(3)});
  window.__timeline = tl;
</script>
</body></html>`;
}
