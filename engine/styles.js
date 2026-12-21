// The "visual style" system: section 2 of the motion-design spec. A style is a
// creative direction, not a color — colors still come from theme.js (per-business
// seeded palette), layered independently so a style works with any of the 4 palettes.
//
// Rollout (per spec section 16): ship these 4 first, add the rest later.
// Each style fixes, as real render-affecting values (not decoration):
//   ease            - the GSAP easing family used for every layer entrance
//   popEase         - a distinct ease for "pop" entrances specifically
//   tracking        - letter-spacing (em) applied to text layers
//   weightBoost     - added to a block's base font-weight (still clamped 400-900)
//   radius          - multiplier applied to every block-authored corner radius
//   background      - 'flat' | 'gradient' | 'vignette' — overrides a block's own
//                      background treatment, so the same block looks different per style
//   sceneTransition - which transition (engine/transitions.js) connects this style's scenes
//   paceMultiplier  - scales every scene's authored duration (slower/faster overall pacing)
//   introPop        - whether "pop"-kind entrances get extra overshoot (bold/playful) or
//                      none (luxury/minimalist, which prefer restraint)

export const STYLES = Object.freeze({
  luxury: {
    key: 'luxury',
    label: 'Luxury & premium',
    ease: 'power2.out',
    popEase: 'power2.out', // no bouncy overshoot — restraint reads as premium
    tracking: '0.04em',
    weightBoost: -100, // lighter weight feels more editorial/expensive
    radius: 0.4, // sharper corners
    background: 'vignette',
    sceneTransition: 'iris-circle', // a slow, deliberate spotlight-like reveal
    paceMultiplier: 1.18, // slower holds — luxury ads don't rush
    introPop: false,
    kineticHeadline: false,
    // premium-specific visual treatments (added after real user feedback that the plain
    // flat-color/flat-text renderer read as cheap, not premium — see render.js for each):
    glass: true,          // frosted/translucent panels for bg'd text instead of flat color
    metallicText: true,   // headline text gets a soft gradient fill, not flat color
    lightSweep: true,     // a slow diagonal highlight drifts across each scene once
    kenBurns: true,       // photos get a continuous slow zoom instead of sitting static
    filmGrain: true,      // a static noise texture — also dithers away gradient banding
                           // seen on smooth backgrounds under some renderers (see render.js)
    // charReveal (real SplitText char-by-char headline reveal): attempted, but a real
    // rendered-frame check caught it rendering as a garbled, mispositioned glyph instead
    // of legible text — exactly the kind of regression the spec's QA loop exists to
    // catch before shipping. Left OFF (reverting to the plain rise-fade headline that was
    // already verified correct) until root-caused; see render.js's char-reveal branch,
    // which stays in place, just unreachable while this flag is false.
    charReveal: false,
  },
  minimalist: {
    key: 'minimalist',
    label: 'Modern minimalist',
    ease: 'power1.inOut',
    popEase: 'power1.out',
    tracking: '0em',
    weightBoost: -50,
    radius: 0, // flat, no rounding
    background: 'flat',
    sceneTransition: 'wipe-x',
    paceMultiplier: 1.0,
    introPop: false,
    kineticHeadline: false,
  },
  bold: {
    key: 'bold',
    label: 'Bold & energetic',
    ease: 'back.out(1.6)',
    popEase: 'back.out(2.2)',
    tracking: '-0.01em',
    weightBoost: 150,
    radius: 1.6, // heavier rounding
    background: 'gradient',
    sceneTransition: 'zoom-push',
    paceMultiplier: 0.82, // faster cuts
    introPop: true,
    // "kinetic typography" (spec section 4) — word-by-word reveal for headline text —
    // only on the one style that calls for that energy. Every other style keeps its
    // block-authored entrance (rise-fade, pop, ...) untouched, per the spec's own rule:
    // "Do not animate every word independently unless the selected style specifically
    // requires kinetic typography."
    kineticHeadline: true,
  },
  commercial: {
    key: 'commercial',
    label: 'Clean commercial advertising',
    ease: 'power3.out',
    popEase: 'back.out(1.8)',
    tracking: '0em',
    weightBoost: 0,
    radius: 1.0,
    background: 'gradient',
    sceneTransition: 'slide-push', // a brisk, upbeat retail cut — the whole frame slides
    paceMultiplier: 1.0,
    introPop: true,
    kineticHeadline: false,
  },
  cinematic: {
    key: 'cinematic',
    label: 'Cinematic',
    ease: 'power2.inOut',
    popEase: 'power2.out', // restraint again — cinematic drama comes from pacing/vignette/
                            // grain, not bounce
    tracking: '0.02em',
    weightBoost: -50,
    radius: 0.2, // near-sharp, but not as severe as luxury's full 0.4 — widescreen-drama
                 // corners read slightly softer than jewelry-ad corners
    background: 'vignette',
    sceneTransition: 'crossfade', // the classic "cinematic dissolve" the spec names by name
    paceMultiplier: 1.3, // the slowest-paced style on purpose — holds breathe, no rush
    introPop: false,
    kineticHeadline: false,
    glass: false,          // cinematic reads through contrast and grain, not frosted glass
    metallicText: false,   // stark, desaturated text — a gradient sheen would read as
                            // "jewelry ad", not "film"
    lightSweep: false,     // a sweeping highlight fights a moody, underlit frame
    kenBurns: true,        // the one move every film trailer makes on a still product shot
    filmGrain: true,       // doing real work here, not just decoration: a visible 35mm-ish
                            // grain is cinematic's whole visual signature
    charReveal: false,
  },
  editorial: {
    key: 'editorial',
    label: 'Editorial fashion',
    ease: 'power1.out',
    popEase: 'power1.out',
    tracking: '0.12em', // the widest tracking of any style — the spec names "editorial
                         // fashion" and the single most recognizable cue of fashion-
                         // magazine typography is very wide letter-spacing on short words
    weightBoost: -150,   // the lightest weight of any style — thin, confident, not loud
    radius: 0,           // flat corners — sharp, like a printed page, not a rounded app UI
    background: 'flat',  // a flat, confident color block, not a gradient or a vignette —
                          // editorial design trusts negative space, it doesn't fill it
    sceneTransition: 'wipe-x', // a crisp page-turn-like cut
    paceMultiplier: 0.95,
    introPop: false,
    kineticHeadline: false,
    glass: false,
    metallicText: false,
    lightSweep: false,
    kenBurns: false,     // editorial photography holds still — the shot itself is the
                          // statement, not a camera move
    filmGrain: false,
    charReveal: false,
  },
});

const ORDER = Object.keys(STYLES);
export const DEFAULT_STYLE = 'commercial';

export function resolveStyle(key) {
  if (key && STYLES[key]) return STYLES[key];
  return STYLES[DEFAULT_STYLE];
}

export { ORDER as STYLE_KEYS };
