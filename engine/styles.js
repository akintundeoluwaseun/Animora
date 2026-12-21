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
    // ambient background decoration (see decor.js) — moody, slow-drifting accent dots.
    // Sparse on purpose: luxury already carries glass/metallic/lightSweep/grain, so decor
    // here should be felt, not competed with.
    decor: 'orbit-dots',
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
    decor: 'floating-grid', // a sparse, quiet scatter — minimalist still means minimal
    // no kenBurns here, deliberately: minimalist's whole point is restraint, and photos
    // get the same small idle bob as every other layer instead of a camera move.
    drawOnUnderline: true, // a hand-drawn stroke reads as a single, deliberate mark —
                            // exactly minimalist's "one considered gesture" aesthetic,
                            // where a bar sliding open would read as a generic UI wipe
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
    decor: 'glow-blob', // big, bold, blurred color glows — the bokeh-style backgrounds in
                         // the reference motion-graphics ads; upgraded from drift-lines,
                         // which read as too faint/thin for how loud this style wants to be
    kenBurns: true, // continuous push-in on product shots reads as energy, not just luxury
    // Found by watching the reference motion-graphics ads supplied this session: a flat
    // solid CTA button and a plain text headline both read noticeably flatter than what
    // those references do. glossyCta gives buttons a real lit-from-above gradient instead
    // of flat color; glowHalo puts a soft colored glow behind the headline/cta. Bold is
    // exactly the style where that extra vividness is wanted, not restraint.
    glossyCta: true,
    glowHalo: true,
    wordEmphasis: true, // last word of the word-stagger headline lands in the accent color
                         // — the kinetic-typography color-pop seen across the reference ads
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
    decor: 'drift-lines', // brisk retail energy, same reasoning as bold
    kenBurns: true, // same reasoning as bold — a static product shot in a "clean commercial"
                     // ad still benefits from a slow, continuous push-in
    glossyCta: true, // a "clean commercial" CTA button should look like a real, tappable
                      // button — glossy, not flat
    glowHalo: false, // kept restrained here — glow is for the louder styles (bold/playful/
                      // tech); commercial stays "clean"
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
    sceneTransition: 'blur-dissolve', // a real film dissolve (blur resolving into focus
                                       // while it fades), not just a plain opacity
                                       // crossfade — the spec names "dissolve" by name,
                                       // and this is the version that actually looks like one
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
    decor: 'orbit-dots', // same moody ambient drift as luxury, quieter theme palette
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
    sceneTransition: 'diagonal-wipe', // a sharper, more fashion-magazine-like cut than a
                                       // plain horizontal wipe — the angle itself reads as
                                       // more editorial/designed, not just "a transition"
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
    // no `decor` key at all, deliberately: this style's entire identity is trusting
    // negative space (see the `background:'flat'` comment above) — scattering ambient
    // decoration behind that would undercut the one thing editorial is going for.
    drawOnUnderline: true, // a single drawn stroke fits editorial's "one considered mark"
                            // restraint far better than a bar sliding open — same reasoning
                            // as minimalist, below
  },
  playful: {
    key: 'playful',
    label: 'Playful & colourful',
    ease: 'back.out(2.4)', // a real bounce-overshoot, bigger than bold's — the spec names
                            // "playful/colourful" as its own style, not just a louder bold
    popEase: 'back.out(2.8)',
    tracking: '0em',
    weightBoost: 100,
    radius: 2.2, // the roundest corners of any style — bubbly, app-icon-like
    background: 'gradient',
    sceneTransition: 'zoom-push', // a bouncy push suits the energy; bold shares it too —
                                   // the two styles differ in ease/pace/decor, not the cut
    paceMultiplier: 0.88,
    introPop: true,
    kineticHeadline: true, // word-by-word landing reads as fun/energetic, same as bold
    decor: 'confetti', // small rotating colored squares — the one decor kind that's
                        // explicitly playful rather than ambient/moody
    glass: false,
    metallicText: false,
    lightSweep: false,
    kenBurns: false, // the bounce and confetti already carry the energy; a camera move on
                      // top would be one motion cue too many
    filmGrain: false,
    charReveal: false,
    glossyCta: true, // a bubbly playful button should look poppy/glossy, not flat
    glowHalo: true,  // a soft colorful glow is exactly the "fun" look this style wants
    wordEmphasis: true, // same color-pop reasoning as bold
  },
  tech: {
    key: 'tech',
    label: 'Futuristic technology',
    ease: 'power4.out', // the snappiest, most precise ease of any style — reads as
                         // digital/mechanical rather than organic
    popEase: 'power4.out',
    tracking: '0.06em', // a technical, slightly spaced-out label feel (think HUD readouts)
    weightBoost: 50,
    radius: 0, // sharp — a rounded corner reads as "soft app", not "device/interface"
    background: 'gradient', // a screen-glow gradient rather than a flat panel
    sceneTransition: 'crossfade', // the one transition every other shipped style had
                                   // moved off of — paired with the fastest pace below,
                                   // a plain crossfade reads as a quick digital cut, not
                                   // a slow cinematic dissolve
    paceMultiplier: 0.78, // the fastest pace of any style — nothing lingers
    introPop: true,
    kineticHeadline: false,
    decor: 'glow-blob', // soft neon-glow color blobs read as a HUD/screen glow backdrop —
                         // stronger and more "futuristic interface" than the thin drift-
                         // lines streaks this used before
    glass: true,       // frosted panels read as HUD/interface glass, exactly the association
                        // this style wants
    metallicText: false, // flat, sharp text — a soft gradient fill would read as jewelry,
                          // not a device
    lightSweep: true,  // a sweeping highlight reads as a glossy screen/holographic surface
    kenBurns: true,    // a continuous slow push on a product shot is the standard tech-ad move
    filmGrain: false,  // film grain fights a clean digital look
    charReveal: false,
    glossyCta: true,   // a glossy button reads as a real interface element, reinforcing
                        // the HUD/glass association
    glowHalo: true,    // a neon-ish glow around the headline/cta is a strong, recognizable
                        // "tech/futuristic" cue
  },
  retro: {
    key: 'retro',
    label: 'Retro & nostalgic',
    ease: 'power1.inOut', // gentle, slightly lazy motion — nothing snaps hard
    popEase: 'power1.out',
    tracking: '0.03em',
    weightBoost: 0,
    radius: 1.6, // soft, rounded — closer to an old TV/badge shape than a sharp app card
    background: 'gradient', // a warm faded-poster gradient rather than a flat panel
    sceneTransition: 'crossfade', // a plain dissolve reads as an old film cut, not a
                                   // modern wipe/push
    paceMultiplier: 1.1, // unhurried, like an old TV commercial
    introPop: false,
    kineticHeadline: false,
    decor: 'floating-grid', // a few quiet drifting specks read as dust/light grain, not
                             // a modern UI accent
    glass: false, // glass/frosted panels are a modern-interface cue — wrong era entirely
    metallicText: false,
    lightSweep: false,
    kenBurns: true, // a slow push on a product photo is as old as the technique itself
    filmGrain: true, // the single most important retro cue — a visible film-grain texture
    charReveal: false,
    glossyCta: false, // a glossy gradient button is a modern-app cue; retro wants a flat,
                       // slightly worn badge-color button instead
    glowHalo: false,
    wordEmphasis: false,
    drawOnUnderline: false,
  },
  streetwear: {
    key: 'streetwear',
    label: 'Streetwear & urban',
    ease: 'power4.out', // hard, snappy — no soft easing anywhere
    popEase: 'back.out(3)', // a harder overshoot than bold's — more "slammed down" than
                             // "bounced in"
    tracking: '0.08em', // wide tracking on bold caps is a streetwear-graphic staple
    weightBoost: 100,
    radius: 0, // sharp corners — stickers/stencils/spray-paint, not rounded app chips
    background: 'gradient',
    sceneTransition: 'zoom-push', // hard, punchy scene changes
    paceMultiplier: 0.82, // fast — hype-reel pacing
    introPop: true,
    kineticHeadline: true, // word-stagger kinetic type is a core hype-edit technique
    decor: 'drift-lines', // sharp streaks read as spray/motion-blur energy; grittier than
                           // glow-blob's soft bokeh, which would feel too polished here
    glass: false, // frosted glass reads as premium-app, the opposite of gritty streetwear
    metallicText: false,
    lightSweep: false,
    kenBurns: false, // streetwear cuts hard between shots rather than drifting the camera
    filmGrain: true, // a gritty grain texture, not a glossy digital finish
    charReveal: false,
    glossyCta: false, // a glossy button reads as polished/corporate — this style wants a
                       // flat, stickered block-color button instead
    glowHalo: false,
    wordEmphasis: true, // one word in the accent color is the classic hype-caption trick
    drawOnUnderline: false,
  },
  nature: {
    key: 'nature',
    label: 'Nature & wellness',
    ease: 'sine.inOut', // the gentlest, most organic easing curve available — nothing
                         // about this style should feel mechanical or snappy
    popEase: 'sine.out',
    tracking: '0.02em',
    weightBoost: -50, // a lighter weight reads calmer than a heavy, shouty headline
    radius: 2.0, // soft, rounded — organic rather than geometric
    background: 'gradient', // a soft, airy gradient rather than a flat panel or vignette
    sceneTransition: 'crossfade', // a slow, gentle dissolve
    paceMultiplier: 1.22, // the slowest pace of any style — calm, unhurried
    introPop: false,
    kineticHeadline: false,
    decor: 'floating-grid', // a few quiet, slow-drifting specks — restrained, not busy
    glass: false,
    metallicText: false,
    lightSweep: false,
    kenBurns: true, // a slow, gentle drift on a product/scenery shot suits the calm pacing
    filmGrain: false, // grain reads as gritty/vintage, working against "clean and calm"
    charReveal: false,
    glossyCta: false, // a glossy, highlight-lit button reads as tech/retail; wellness
                       // brands favor a flat, matte button instead
    glowHalo: false,  // restraint, same reasoning as minimalist/editorial
    wordEmphasis: false,
    drawOnUnderline: false,
  },
  gaming: {
    key: 'gaming',
    label: 'Gaming & esports',
    ease: 'power4.out', // the snappiest, most aggressive easing of any style
    popEase: 'back.out(3.2)', // the hardest overshoot of any style — pure hype-reel energy
    tracking: '0.07em',
    weightBoost: 100,
    radius: 0.2, // almost sharp — HUD panels, not soft app cards
    background: 'gradient',
    sceneTransition: 'zoom-push',
    paceMultiplier: 0.76, // the fastest pace of any style — relentless energy
    introPop: true,
    kineticHeadline: true,
    decor: 'glow-blob', // big neon bokeh glows — the esports-poster look
    glass: true, // HUD-panel glass fits the gaming-interface association
    metallicText: false,
    lightSweep: true, // a sweeping highlight reads as a glossy screen/holographic HUD
    kenBurns: true,
    filmGrain: false, // grain fights the clean, high-contrast digital look
    charReveal: false,
    glossyCta: true, // a glossy, glowing button reads as a real in-game/HUD control
    glowHalo: true, // neon glow halos are the single most recognizable esports-poster cue
    wordEmphasis: true, // one word popped in the accent color is a staple of esports titles
    drawOnUnderline: false,
  },
});

const ORDER = Object.keys(STYLES);
export const DEFAULT_STYLE = 'commercial';

export function resolveStyle(key) {
  if (key && STYLES[key]) return STYLES[key];
  return STYLES[DEFAULT_STYLE];
}

export { ORDER as STYLE_KEYS };
