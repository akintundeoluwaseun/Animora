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
});

const ORDER = Object.keys(STYLES);
export const DEFAULT_STYLE = 'commercial';

export function resolveStyle(key) {
  if (key && STYLES[key]) return STYLES[key];
  return STYLES[DEFAULT_STYLE];
}

export { ORDER as STYLE_KEYS };
