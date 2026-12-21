// Exercises the exact two bugs that prompted this rebuild:
//   1. "make a random video" / "I want it to look cool" ending up as on-screen text
//   2. an aeroplane photo ending up under a car caption (or any other cross-wiring)
// A real video (correct) must pass QA. A deliberately broken one must be caught.

import { normalizeBrief, BriefError } from './schema.js';
import { direct } from './director.js';
import { qaPlan } from './qa.js';

let failures = 0;
const check = (label, cond) => { console.log(`${cond ? 'PASS' : 'FAIL'} - ${label}`); if (!cond) failures++; };

// --- Case 1: a vehicle dealer selling cars, bicycles and an aeroplane, styled "random video" ---
const dealerBrief = normalizeBrief({
  business: { name: 'Lagos Multi Motors', category: 'retail' },
  message: { headline: '', offer: '', cta: '' }, // left blank on purpose
  style: { vibe: 'random video, make it look cool', colorSeed: 'lagos-multi-motors' },
  assets: [
    { id: 'a1', image: 'aeroplane.jpg', caption: 'Charter flights available' },
    { id: 'a2', image: 'car.jpg', caption: 'Brand new Toyota Camry' },
    { id: 'a3', image: 'bicycle.jpg', caption: 'Mountain bikes in stock' },
  ],
});

const plan = direct(dealerBrief);
const result = qaPlan(plan, dealerBrief);
check('real brief passes QA with no issues', result.ok);

// Several showcase layouts exist now (product-showcase, -frame, -split) and the director
// picks between them per photo — so match by category, not by one specific blockId.
const showcases = plan.scenes.filter((s) => s.layers.some((l) => l.role === 'photo'));
check('one showcase scene per photo', showcases.length === 3);

// the actual bug: does the aeroplane photo still carry ITS OWN caption, never car's or bicycle's?
const aeroplaneScene = showcases.find((s) => s.layers.some((l) => l.src === 'aeroplane.jpg'));
const aeroplaneCaption = aeroplaneScene.layers.find((l) => l.role === 'caption').text;
check('aeroplane photo keeps its own caption (not car\'s or bicycle\'s)', aeroplaneCaption === 'Charter flights available');

const headline = plan.scenes[0].layers.find((l) => l.role === 'headline').text;
check('style note "random video, make it look cool" did NOT leak into the headline', headline !== dealerBrief.style.vibe && headline === 'Lagos Multi Motors');

const offer = plan.scenes.find((s) => s.layers.some((l) => l.role === 'offer')).layers.find((l) => l.role === 'offer').text;
check('blank offer field got real fallback copy, not the style note', offer !== dealerBrief.style.vibe && offer.length > 0);

// --- Case 2: deliberately corrupt the plan the way the old bug did, and confirm QA catches it ---
const corrupted = direct(dealerBrief);
const carScene = corrupted.scenes.find((s) => s.layers.some((l) => l.src === 'car.jpg'));
const aeroScene = corrupted.scenes.find((s) => s.layers.some((l) => l.src === 'aeroplane.jpg'));
// swap captions between two scenes, same as the old array-index bug would
const carCaption = carScene.layers.find((l) => l.role === 'caption');
const aeroCaption = aeroScene.layers.find((l) => l.role === 'caption');
[carCaption.text, aeroCaption.text] = [aeroCaption.text, carCaption.text];

const badResult = qaPlan(corrupted, dealerBrief);
check('QA catches a mismatched photo/caption instead of shipping it', !badResult.ok && badResult.issues.some((i) => i.includes("doesn't match that photo's own caption")));

// --- Case 3: schema itself refuses a style note disguised as content ---
let threw = false;
try {
  normalizeBrief({
    business: { name: 'Test Biz', category: 'retail' },
    message: { headline: 'make it look cool', offer: '', cta: '' },
    style: { vibe: 'make it look cool', colorSeed: 'x' },
    assets: [],
  });
} catch (e) { threw = e instanceof BriefError; }
check('schema rejects a content field that is just the style note repeated', threw);

// --- Case 4: across a reasonable sample of different businesses, more than one intro
// design actually gets used — not the same template every time with new words in it. (Any
// two individual names can coincidentally hash to the same design — that's fine, it's the
// spread across many that matters.) ---
const sampleNames = ['Zenith Bakery', 'Coastal Fish Co', 'BlueWave Logistics', 'Ada Fashion House', 'Metro Phone Repairs', 'Sunrise Dairy', 'Prime Auto Parts', 'Lekki Furniture Co'];
const introDesigns = new Set(sampleNames.map((name) => direct(normalizeBrief({
  business: { name, category: 'general' }, message: {}, style: { colorSeed: name }, assets: [],
})).scenes[0].blockId));
check('intro design varies across different businesses (not one template for everyone)', introDesigns.size > 1);

// the same brief, rendered twice, must look identical both times (no hidden randomness) —
// variety comes from the brief's own data, never from chance.
const replan = direct(dealerBrief);
check('the same brief renders the exact same design every time', plan.scenes.every((s, i) => s.blockId === replan.scenes[i].blockId));

// --- Case 5: a features scene only appears when the user actually typed feature lines,
// never invented, and still can't be leaked-into by the style note. ---
const noFeatures = direct(normalizeBrief({
  business: { name: 'Test Biz', category: 'retail' }, message: {}, style: {}, assets: [],
}));
check('no features scene when the user gave none', !noFeatures.scenes.some((s) => s.blockId === 'features-list'));

const withFeatures = direct(normalizeBrief({
  business: { name: 'Test Biz', category: 'retail' },
  message: { features: ['Free delivery in Lagos', 'Warranty included', 'Same-day pickup'] },
  style: { vibe: 'make it pop' },
  assets: [],
}));
const featureScene = withFeatures.scenes.find((s) => s.blockId === 'features-list');
check('features scene appears with the user\'s own lines, in order', !!featureScene &&
  featureScene.layers.filter((l) => l.type === 'text').map((l) => l.text).join('|') ===
  'Free delivery in Lagos|Warranty included|Same-day pickup');
const featureQa = qaPlan(withFeatures, normalizeBrief({
  business: { name: 'Test Biz', category: 'retail' },
  message: { features: ['Free delivery in Lagos', 'Warranty included', 'Same-day pickup'] },
  style: { vibe: 'make it pop' },
  assets: [],
}));
check('features scene passes QA', featureQa.ok);

// --- Case 6: text sizing/positions must hold up across aspect ratios, not just the tall
// 9:16 shape every block was first eyeballed in. A long business name wrapping to 2-3
// lines must not be pushed into whatever sits below it (this exact overlap was found by
// screenshotting intro-badge at 1:1 and 16:9). ---
import { renderToHtml } from './render.js';
const longNameBrief = normalizeBrief({
  business: { name: 'Lagos Multi Motors', category: 'retail' }, message: {},
  style: { colorSeed: 'lagos-multi-motors' }, assets: [],
});
const longPlan = direct(longNameBrief);
const html1x1 = renderToHtml(longPlan, { width: 1080, height: 1080 });
// font sizes must be in vmin (scales with the smaller dimension), not vw (scales with
// width alone) — vw is what caused text to roughly double in size on wide/short frames.
check('scene text sizing uses vmin, not vw (correct across aspect ratios)', /font-size:[\d.]+vmin/.test(html1x1) && !/font-size:[\d.]+vw/.test(html1x1));

// --- Case 7: the visual style system (spec section 2) actually changes the render, not
// just a label — each style must produce a genuinely different timeline/markup, the same
// style must always produce the same result, and an unknown/missing style must fall back
// quietly rather than throwing. ---
import { STYLE_KEYS, DEFAULT_STYLE, resolveStyle } from './styles.js';

const styleBrief = normalizeBrief({
  business: { name: 'Zenith Bakery', category: 'retail' }, message: {},
  style: { colorSeed: 'zenith-bakery' }, assets: [],
});
const stylePlan = direct(styleBrief);
const htmlByStyle = Object.fromEntries(STYLE_KEYS.map((k) => [k, renderToHtml(stylePlan, { width: 1080, height: 1920, style: k })]));
const distinctHtml = new Set(Object.values(htmlByStyle)).size;
check('every visual style renders genuinely different output (not just a color swap)', distinctHtml === STYLE_KEYS.length);

check('the same style renders identically every time', renderToHtml(stylePlan, { style: 'luxury' }) === renderToHtml(stylePlan, { style: 'luxury' }));

check('missing visualStyle in the brief falls back to the default, not an error', (() => {
  const brief = normalizeBrief({ business: { name: 'No Style Biz' }, message: {}, style: {}, assets: [] });
  return brief.style.visualStyle === DEFAULT_STYLE;
})());

check('an unrecognized visualStyle value falls back to the default, not an error', (() => {
  const brief = normalizeBrief({ business: { name: 'Bad Style Biz' }, message: {}, style: { visualStyle: 'cyberpunk-xyz' }, assets: [] });
  return brief.style.visualStyle === DEFAULT_STYLE;
})());

check('luxury style never uses bouncy "back" easing (restraint reads as premium)', !/back\.out/.test(htmlByStyle.luxury));
check('bold style uses pronounced overshoot easing', /back\.out\(2\.2\)|back\.out\(1\.6\)/.test(htmlByStyle.bold));
check('minimalist style flattens backgrounds (no gradient-drift)', !/linear-gradient/.test(htmlByStyle.minimalist));
// luxury's vignette overlay must NOT carry class="layer" — every .layer gets a one-time
// GSAP xPercent:-50/yPercent:-50 transform for per-layer centering, and a full-bleed
// inset:0 div that inherits it renders as an offset rectangular band instead of a
// centered radial vignette (found by screenshotting the luxury style and seeing exactly
// that artifact).
check('luxury vignette overlay is excluded from the per-layer centering transform', /class="vignette-overlay"/.test(htmlByStyle.luxury) && !/class="layer"[^>]*radial-gradient/.test(htmlByStyle.luxury));

// --- Case 8: two new blocks (intro-offer-first, outro-ribbon) extend the library toward
// the spec's 10-12 target. The one genuinely new behavior they introduce — a rotated
// layer (outro-ribbon's corner badge) — gets its own direct check, since this is new
// renderer plumbing (the `rotate` property), not just new copy in an existing layout. ---
import introOfferFirst from './blocks/intro-offer-first.js';
import outroRibbon from './blocks/outro-ribbon.js';
import commercialCountUp from './blocks/commercial-count-up.js';
import { THEMES } from './theme.js';

const demoTheme = THEMES.cobalt;

check('intro-offer-first leads with the real offer when one was given, not the business name', (() => {
  const scene = introOfferFirst.build({ headline: 'Zenith Bakery', tag: 'retail', offer: '20% off this weekend' }, demoTheme);
  return scene.layers[0].text === '20% off this weekend' && scene.layers[1].text === 'Zenith Bakery';
})());
check('intro-offer-first falls back to the headline (never invents an offer) when none was given', (() => {
  const scene = introOfferFirst.build({ headline: 'Zenith Bakery', tag: 'retail', offer: '' }, demoTheme);
  return scene.layers[0].text === 'Zenith Bakery' && scene.layers.every((l) => l.text !== 'undefined');
})());

check('outro-ribbon omits its badge layer entirely when no category tag is given (no empty container)', (() => {
  const scene = outroRibbon.build({ offer: 'Quality you can trust', cta: 'Message us', tag: '' }, demoTheme);
  return !scene.layers.some((l) => l.role === 'badge');
})());
check('outro-ribbon badge layer actually rotates via a GSAP-composable property, not a raw CSS transform', (() => {
  const scene = outroRibbon.build({ offer: 'Quality you can trust', cta: 'Message us', tag: 'retail' }, demoTheme);
  const badge = scene.layers.find((l) => l.role === 'badge');
  if (!badge || badge.rotate !== -14) return false;
  const html = renderToHtml({ theme: demoTheme, style: 'commercial', scenes: [scene] });
  // the rotation must appear as a GSAP `rotation` tween value, and the badge element
  // itself must still be class="layer" (so it still gets the shared xPercent/yPercent
  // centering) — proving the two compose rather than one clobbering the other.
  return /"rotation":-14/.test(html) && /class="layer text"/.test(html);
})());

// --- Case 9: kinetic typography (spec section 4) — word-by-word headline reveals, but
// ONLY for the one style that calls for it, and only on headline text, per the spec's own
// restriction ("do not animate every word independently unless the selected style
// specifically requires kinetic typography"). ---
check('bold style splits the headline into per-word spans', /class="word"/.test(htmlByStyle.bold));
// kineticHeadline (word-stagger) is now a deliberate choice for more than one style
// (bold, and playful for the same "fun/energetic" reasoning) — checked generically
// against each style's own config instead of a hardcoded single exception, so this
// doesn't need hand-editing every time a style's kineticHeadline flag changes.
check('word-stagger appears only for styles that actually opt into kineticHeadline',
  STYLE_KEYS.every((k) => resolveStyle(k).kineticHeadline === /class="word"/.test(htmlByStyle[k])));
check('bold style does NOT split non-headline text (e.g. the outro offer) into words', (() => {
  const outroScene = outroRibbon.build({ offer: 'Quality you can trust', cta: 'Message us', tag: '' }, demoTheme);
  const html = renderToHtml({ theme: demoTheme, scenes: [outroScene] }, { style: 'bold' });
  return !/class="word"/.test(html);
})());
check('word-stagger reveal still fully covers the real text (same words, none dropped)', (() => {
  const scene = { ...stylePlan.scenes[0] };
  const headline = scene.layers.find((l) => l.role === 'headline');
  if (!headline) return true; // this scene's intro design has no headline layer — not this test's concern
  const words = headline.text.split(/\s+/).filter(Boolean);
  const html = htmlByStyle.bold;
  return words.every((w) => html.includes(`>${w}</span>`) || html.includes(`>${w}<`));
})());

// --- Case 10: crossfade/zoom-push transitions must actually overlap (incoming fading in
// WHILE outgoing fades out), not run one after the other. Found by doing exactly what the
// spec requires (section 14: "inspect rendered frames at... transition midpoints") — a
// screenshot at the true midpoint of a crossfade showed the frame dip almost to pure
// black, because the outgoing scene's exit was scheduled to finish fading out before the
// incoming scene's enter even started. ---
const transCheckScene0 = { blockId: 'x', durationMs: 1000, background: { type: 'solid', color: demoTheme.bg }, layers: [] };
const transCheckScene1 = { blockId: 'y', durationMs: 1000, background: { type: 'solid', color: demoTheme.bg }, layers: [] };
const transCheckHtml = renderToHtml({ theme: demoTheme, scenes: [transCheckScene0, transCheckScene1] }, { style: 'commercial' });
// checked generically across every style/transition that actually has a real exit
// animation (wipe-x and iris-circle are no-ops by design — the incoming reveal already
// fully covers the outgoing scene, see transitions.js) — not hardcoded to one transition,
// so this can't quietly stop testing the fix just because a style's default transition
// changes later.
function firstTransitionLineTime(html, sceneId) {
  // scene-transition lines only — excludes the (unrelated) backgroundPosition drift tween
  // that can also target the same scene id, which matches the same loose shape otherwise.
  const re = new RegExp(`tl\\.(?:to|fromTo)\\('#${sceneId}',[^;]*?, ([\\d.]+)\\);`, 'g');
  for (const m of html.matchAll(re)) {
    if (!m[0].includes('backgroundPosition')) return m[1];
  }
  return null;
}
for (const styleKey of STYLE_KEYS) {
  const style = resolveStyle(styleKey);
  // flash-cut is exempt: its whole point is a non-overlapping handoff at the dead center
  // of the window (exit owns the first half, enter owns the second), with the brightness
  // flash itself masking the seam instead of a crossfade-style overlap — "dip to black" is
  // what this check guards against, and flash-cut dips to WHITE by design. Covered by its
  // own dedicated checks in Case 21 instead.
  if (style.sceneTransition === 'flash-cut') continue;
  const html = renderToHtml({ theme: demoTheme, scenes: [transCheckScene0, transCheckScene1] }, { style: styleKey });
  const enterTime = firstTransitionLineTime(html, 'scene-1');
  const exitTime = firstTransitionLineTime(html, 'scene-0');
  if (!exitTime) continue; // this style's transition has no exit op (wipe/iris) — nothing to overlap-check
  check(`${styleKey} style's transition: enter and exit run over the exact same window (true overlap, no dip to black)`, enterTime !== null && enterTime === exitTime);
}

// --- Case 11: the new "commercial" category block (spec's block taxonomy lists opening/
// showcase/information/commercial/closing — this was the one category with no block at
// all until now). It should always appear (cta always has real content via fallbackCopy,
// same convention every other block already follows), sit right before the outro, and
// never just repeat the outro's own offer text (it's cta-only, on purpose, so the two
// scenes aren't saying the same thing back to back). ---
const commercialScene = plan.scenes.find((s) => s.blockId === 'commercial-cta-strong');
check('a commercial beat is always included (real cta content, via fallback when blank)', !!commercialScene &&
  commercialScene.layers.some((l) => l.role === 'cta' && l.text.length > 0));
const outroSceneIdx = plan.scenes.findIndex((s) => /^outro-/.test(s.blockId));
const commercialIdx = plan.scenes.indexOf(commercialScene);
check('the commercial beat sits immediately before the outro', commercialIdx >= 0 && outroSceneIdx === commercialIdx + 1);
check('the commercial beat never carries an offer layer (cta-only, not an outro repeat)', !commercialScene.layers.some((l) => l.role === 'offer'));

// --- Case 12: commercial-count-up — the engine's second typography animation mode
// (spec section 4: counters). Reads the real number straight out of the real offer text,
// never invents one, and degrades gracefully (plain static reveal) when the offer has no
// number in it at all. ---
const numericScene = commercialCountUp.build({ offer: '10% off this week' }, demoTheme);
const numericLayer = numericScene.layers[0];
check('a numeric offer produces a count-up layer with the real value read out of the real text', !!numericLayer.countUp && numericLayer.countUp.value === 10);
check('the count-up prefix+value+suffix reconstructs the exact original offer text', numericLayer.countUp &&
  `${numericLayer.countUp.prefix}${numericLayer.countUp.value}${numericLayer.countUp.suffix}` === '10% off this week');

const wordyScene = commercialCountUp.build({ offer: 'Quality you can trust' }, demoTheme);
const wordyLayer = wordyScene.layers[0];
check('an offer with no number falls back to a plain static reveal (never a broken counter)', !wordyLayer.countUp && wordyLayer.anim.in.kind === 'rise-fade');

const countUpHtml = renderToHtml({ theme: demoTheme, scenes: [numericScene] }, { style: 'commercial' });
check('count-up layer starts rendered at its "0" frame, not the final value', countUpHtml.includes('>0% off this week<'));
check('the generated script drives the real target value via a GSAP tween, not a hardcoded jump to it', /v:10,duration:/.test(countUpHtml));

// --- Case 13: luxury's "charReveal" headline treatment (real GSAP SplitText) — the
// restrained counterpart to bold's word-stagger. Must only engage for luxury, must never
// touch non-headline text, and the SplitText <script> tag must only be shipped when a
// render actually uses it (so a bold/commercial/minimalist video never pays for a plugin
// it has no use for). ---
// charReveal itself is implemented (applyKineticHeadline + the char-reveal branch in
// render.js) but currently OFF for every shipped style (see styles.js) — a real
// rendered-frame check caught it producing a garbled, mispositioned glyph instead of
// legible text. This locks in the revert: no shipped style may reach that code path (and
// therefore no shipped render pays for the SplitText plugin) until it's root-caused.
const introSceneForSplitTest = direct(dealerBrief).scenes[0];
for (const key of STYLE_KEYS) {
  const html = renderToHtml({ theme: demoTheme, scenes: [introSceneForSplitTest] }, { style: key });
  check(`${key} style does not use the still-broken char-reveal headline`, !/SplitText/.test(html));
}

// --- Case 14: idle motion during holds — the direct fix for "it's a text slideshow, not
// motion graphics" (explicit user feedback after actually watching the exported videos).
// A layer that enters, sits completely frozen, then exits reads as a slideshow with
// transitions; something should keep moving through the hold in every style. ---
for (const key of STYLE_KEYS) {
  const html = renderToHtml(stylePlan, { width: 1080, height: 1920, style: key });
  check(`${key} style keeps something moving during holds (yoyo idle motion present)`, /yoyo":true/.test(html) || /yoyo:true/.test(html));
  // the one real way to get this wrong: an infinite-repeat tween inside a GSAP timeline
  // makes that timeline's own duration Infinity, which would break the export pipeline's
  // seek/record-to-duration logic. Idle motion must always use a bounded repeat count.
  check(`${key} style's idle motion never uses an infinite GSAP repeat (repeat:-1)`, !/repeat":-1/.test(html) && !/repeat:-1/.test(html));
}

// --- Case 15: background decoration (decor.js) — a scene's backdrop should keep moving
// independently of its content, not just sit as a flat/gradient/vignette behind
// text that itself only bobs. ---
for (const key of STYLE_KEYS) {
  const style = resolveStyle(key);
  const html = renderToHtml(stylePlan, { width: 1080, height: 1920, style: key });
  if (style.decor) {
    check(`${key} style (decor:${style.decor}) renders its decoration elements`, /class="decor"/.test(html));
    check(`${key} style's decoration never uses an infinite GSAP repeat`, !/repeat:-1\b/.test(html));
  } else {
    check(`${key} style deliberately has no decor key and renders none`, !/class="decor"/.test(html));
  }
}
// determinism must hold for decor too (it's seeded, not Math.random) — re-check on a
// style that actually has decor, not just the pre-existing luxury-only check above.
check('decor layout is deterministic for the same plan+style (seeded, not random)',
  renderToHtml(stylePlan, { style: 'bold' }) === renderToHtml(stylePlan, { style: 'bold' }));

// --- Case 16: the two new transitions (diagonal-wipe, blur-dissolve) are real, distinct
// implementations — not just aliases of the transitions they're modeled on. ---
import { TRANSITION_KEYS } from './transitions.js';
check('transition registry now includes diagonal-wipe and blur-dissolve', TRANSITION_KEYS.includes('diagonal-wipe') && TRANSITION_KEYS.includes('blur-dissolve'));
const diagWipeHtml = renderToHtml({ theme: demoTheme, scenes: [transCheckScene0, transCheckScene1] }, { style: 'editorial' });
check('editorial now uses diagonal-wipe, not plain wipe-x', /polygon\(/.test(diagWipeHtml) && !/clipPath:'inset\(/.test(diagWipeHtml));
const blurDissolveHtml = renderToHtml({ theme: demoTheme, scenes: [transCheckScene0, transCheckScene1] }, { style: 'cinematic' });
check('cinematic now uses blur-dissolve (a real blur->focus axis), not a plain crossfade', /filter:'blur\(/.test(blurDissolveHtml));

// --- Case 17: glossy CTA buttons and glow halos — found by actually watching reference
// motion-graphics ads (user-supplied) and comparing against our own flat-color output. ---
for (const key of STYLE_KEYS) {
  const style = resolveStyle(key);
  const html = renderToHtml(stylePlan, { width: 1080, height: 1920, style: key });
  if (style.glossyCta) {
    check(`${key} style's CTA uses a real gradient fill, not a flat color`, /class="layer text"[^>]*background:linear-gradient\(180deg/.test(html));
  }
  if (style.glowHalo) {
    check(`${key} style applies a glow halo behind headline/cta`, /box-shadow:[^;"]*#[0-9a-fA-F]{6}55/.test(html));
  }
}

// --- Case 18: word-level color emphasis — the last word of a kinetic-typography headline
// should land in the theme's accent color, and ONLY for styles that opt in. ---
for (const key of STYLE_KEYS) {
  const style = resolveStyle(key);
  const html = renderToHtml(stylePlan, { width: 1080, height: 1920, style: key });
  const hasEmphasis = /class="word" style="display:inline-block;color:/.test(html);
  check(`${key} style's word emphasis matches its wordEmphasis config flag`, !!style.wordEmphasis === hasEmphasis);
}

// --- Case 19: glow-blob decor — big, bold, blurred bokeh-style glows for the louder
// styles (bold, tech); same discipline as every other decor kind (deterministic, never
// infinite). ---
for (const key of ['bold', 'tech']) {
  const style = resolveStyle(key);
  const html = renderToHtml(stylePlan, { width: 1080, height: 1920, style: key });
  check(`${key} style (decor:glow-blob) renders large blurred glow shapes`, style.decor === 'glow-blob' && /filter:blur\(/.test(html) && /class="decor"/.test(html));
  check(`${key} style's glow-blob decor never uses an infinite GSAP repeat`, !/repeat":-1/.test(html) && !/repeat:-1/.test(html));
}
check(
  'glow-blob decor is deterministic for the same plan+style',
  renderToHtml(stylePlan, { style: 'bold' }) === renderToHtml(stylePlan, { style: 'bold' })
);

// --- Case 20: draw-on underline (DrawSVGPlugin) — the vendored-but-previously-unused
// plugin now has a real use: a stroke-draw reveal for a restrained style's underline.
// Uses intro-reveal directly (not the shared stylePlan fixture above) because it's the
// one block that actually has a role:'underline' shape:'bar' layer — whether the shared
// fixture's seeded block-pick happens to include that block is not something this test
// should depend on. ---
import introReveal from './blocks/intro-reveal.js';
const underlineScene = introReveal.build({ headline: 'Zenith Bakery' }, demoTheme);
const underlinePlan = { theme: demoTheme, scenes: [underlineScene] };
for (const key of ['minimalist', 'editorial']) {
  const style = resolveStyle(key);
  const html = renderToHtml(underlinePlan, { width: 1080, height: 1920, style: key });
  check(`${key} style's underline renders as an SVG line (draw-on), not a plain div bar`, style.drawOnUnderline && /<line id="[^"]*-line"/.test(html));
  check(`${key} style loads and registers DrawSVGPlugin`, /DrawSVGPlugin\.min\.js/.test(html) && /registerPlugin\([^)]*DrawSVGPlugin/.test(html));
}
// a style that doesn't opt in must get the old plain-div underline and must NOT pay for
// the DrawSVGPlugin script tag it never uses.
{
  const html = renderToHtml(underlinePlan, { width: 1080, height: 1920, style: 'bold' });
  check("bold style (no drawOnUnderline) keeps the plain div underline, no DrawSVGPlugin script", !/<line id="[^"]*-line"/.test(html) && !/DrawSVGPlugin\.min\.js/.test(html));
}

// --- Case 21: six new scene transitions (wipe-y, slide-push-y, iris-square, corner-wipe,
// flash-cut, plus blur-dissolve already covered above) — each a real, distinct geometry/
// mechanic, not an alias of an existing one. Checked directly against resolveTransition's
// output strings (the same thing render.js actually splices into the timeline), same
// level as the registry check in Case 16, rather than requiring a style to be wired to
// each one first — `crossfade` itself shipped the same way originally (implemented and
// registered before any style picked it by default).
import { resolveTransition, OPAQUE_THROUGHOUT_TRANSITIONS } from './transitions.js';
check('transition registry now includes all 6 newly added transitions', [
  'wipe-y', 'slide-push-y', 'iris-square', 'corner-wipe', 'flash-cut',
].every((k) => TRANSITION_KEYS.includes(k)));

{
  const t = resolveTransition('wipe-y');
  const enter = t.enter('s', 1, 0.5);
  check('wipe-y reveals top-to-bottom via a vertical inset (distinct axis from wipe-x)',
    /inset\(100% 0% 0% 0%\)/.test(enter) && /inset\(0% 0% 0% 0%\)/.test(enter));
  check('wipe-y has no exit op (incoming covers the outgoing scene fully, same as wipe-x)', t.exit('s', 1, 0.5) === '');
}
{
  const t = resolveTransition('slide-push-y');
  const enter = t.enter('s', 1, 0.5);
  const exit = t.exit('s', 1, 0.5);
  check('slide-push-y pushes the incoming scene up from yPercent:100 to 0',
    /yPercent:100/.test(enter) && /yPercent:0,/.test(enter));
  check('slide-push-y pushes the outgoing scene out to yPercent:-100 (locked-step edge-to-edge)',
    /yPercent:-100/.test(exit));
}
{
  const t = resolveTransition('iris-square');
  const enter = t.enter('s', 1, 0.5);
  check('iris-square expands a hard-edged inset box from fully closed to past the frame edges',
    /inset\(50% 50% 50% 50%\)/.test(enter) && /inset\(-25% -25% -25% -25%\)/.test(enter));
}
{
  const t = resolveTransition('corner-wipe');
  const enter = t.enter('s', 1, 0.5);
  check('corner-wipe grows a triangle from a single corner to a full-frame polygon (distinct anchor from diagonal-wipe)',
    /polygon\(0% 0%, 4% 0%, 0% 4%\)/.test(enter) && /polygon\(0% 0%, 100% 0%, 100% 100%, 0% 100%\)/.test(enter));
}
{
  const t = resolveTransition('flash-cut');
  const enter = t.enter('s', 1, 0.5);
  const exit = t.exit('s', 1, 0.5);
  check('flash-cut masks the cut with an invert() flash (color mechanic), not geometry or blur',
    /invert\(1\)/.test(enter) && /invert\(0\)/.test(enter) && /invert\(1\)/.test(exit));
  check('flash-cut snaps the incoming scene opaque (already inverted) under cover of the flash, and hides the outgoing scene after it',
    /tl\.set\('#s', \{autoAlpha:1, filter:'invert\(1\)'\}/.test(enter) && /tl\.set\('#s', \{autoAlpha:0\}/.test(exit));
}
check('OPAQUE_THROUGHOUT_TRANSITIONS lists every clip-path/transform-reveal transition, old and new',
  ['wipe-x', 'wipe-y', 'iris-circle', 'iris-square', 'slide-push', 'slide-push-y', 'diagonal-wipe', 'corner-wipe']
    .every((k) => OPAQUE_THROUGHOUT_TRANSITIONS.includes(k)));
check('flash-cut and blur-dissolve are correctly NOT in OPAQUE_THROUGHOUT_TRANSITIONS (they fade via autoAlpha/filter)',
  !OPAQUE_THROUGHOUT_TRANSITIONS.includes('flash-cut') && !OPAQUE_THROUGHOUT_TRANSITIONS.includes('blur-dissolve'));

// --- Case 22: mask-reveal — a new headline entrance mode (spec section 4) distinct from
// every other one here: the text is fully formed and present from the start, and a solid
// panel wipes away (shrinking via scaleX, not fading) to reveal it, rather than the text
// itself building up word-by-word/char-by-char/rise-fade. ---
{
  const styleKey = 'corporate';
  const style = resolveStyle(styleKey);
  const html = renderToHtml(stylePlan, { width: 1080, height: 1920, style: styleKey });
  check('corporate style opts into maskReveal', style.maskReveal === true);
  check('corporate headline renders a nested mask panel, not word/char spans', /id="[^"]*-mask" style="position:absolute;inset:0;/.test(html) && !/class="word"/.test(html));
  check('corporate headline mask wipes via scaleX 1->0 (a shrink, not a fade)', /\{scaleX:1\}, \{scaleX:0, duration:/.test(html));
  check('corporate headline is NOT a plain rise-fade/pop (mask-reveal actually replaced it)', !/fromTo\('#l-\d+-\d+', \{autoAlpha:0, y:/.test(html.match(/id="l-0-0"[\s\S]{0,400}/)?.[0] || ''));
}
{
  // a style that doesn't opt in must keep its normal headline entrance — no mask panel,
  // no stray scaleX wipe, same discipline as the drawOnUnderline/glossyCta opt-in checks.
  const html = renderToHtml(stylePlan, { width: 1080, height: 1920, style: 'bold' });
  check('bold style (no maskReveal) has no mask panel at all', !/class="mask-block"|-mask" style="position:absolute;inset:0;background:/.test(html));
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
