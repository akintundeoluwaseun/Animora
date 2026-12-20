// Scene-to-scene transition engine (spec section 3). Kept small and fixed on purpose —
// same reasoning as fromVars()/sfxForKind() in render.js: the renderer only ever reaches
// for one of a few pre-built, pre-tested transitions. It never invents transform/clip-path
// values at generation time.
//
// Each transition returns the GSAP timeline op strings (as plain JS source lines, matching
// render.js's existing string-building approach) for:
//   enter(sceneId, atTime, dur)  - bringing this scene in, on top of whatever is behind it
//   exit(sceneId, atTime, dur)   - sending this scene out (only called for the scene BEFORE
//                                  the one entering, since scenes stack by DOM order; a
//                                  transition may leave this as a no-op if the entering
//                                  scene already fully covers it, e.g. a wipe)
// durations are seconds, already resolved by the caller.

function crossfade() {
  return {
    enter: (id, at, dur) => `tl.to('#${id}', {autoAlpha:1, duration:${dur.toFixed(3)}}, ${at.toFixed(3)});`,
    exit: (id, at, dur) => `tl.to('#${id}', {autoAlpha:0, duration:${dur.toFixed(3)}}, ${at.toFixed(3)});`,
  };
}

function wipeX() {
  return {
    // clip-path reveals left-to-right; the scene is opaque throughout (no autoAlpha
    // fade), so the wipe itself reads as a hard directional cut rather than a fade.
    enter: (id, at, dur) =>
      `tl.fromTo('#${id}', {clipPath:'inset(0% 100% 0% 0%)'}, {clipPath:'inset(0% 0% 0% 0%)', duration:${dur.toFixed(3)}, ease:'power2.inOut'}, ${at.toFixed(3)});`,
    // the incoming scene's wipe fully covers this one (later DOM order = on top), so the
    // outgoing scene needs no exit animation of its own.
    exit: () => '',
  };
}

function zoomPush() {
  return {
    enter: (id, at, dur) =>
      `tl.fromTo('#${id}', {autoAlpha:0, scale:1.08}, {autoAlpha:1, scale:1, duration:${dur.toFixed(3)}, ease:'power2.out'}, ${at.toFixed(3)});`,
    exit: (id, at, dur) =>
      `tl.to('#${id}', {autoAlpha:0, scale:0.94, duration:${dur.toFixed(3)}, ease:'power2.in'}, ${at.toFixed(3)});`,
  };
}

const TRANSITIONS = Object.freeze({
  crossfade: crossfade(),
  'wipe-x': wipeX(),
  'zoom-push': zoomPush(),
});

export function resolveTransition(kind) {
  return TRANSITIONS[kind] || TRANSITIONS.crossfade;
}

export const TRANSITION_KEYS = Object.keys(TRANSITIONS);
