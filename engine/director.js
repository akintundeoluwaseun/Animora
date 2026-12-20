// The director's whole job: pick which blocks make up this video, in what order, with
// which theme — and fill each block's slots STRICTLY from the brief. It never invents an
// image, never writes a caption for a photo the user captioned themselves, and never
// copies the style note into a content slot. The only "creative writing" it does is
// filling in real copy for a content field the user left blank.

import { BY_CATEGORY } from './blocks/index.js';
import { pickTheme } from './theme.js';
import { seededPick } from './pick.js';
import { resolveStyle } from './styles.js';

/** Plain, honest copy for fields the user left blank — never the style note, never a
 *  placeholder that could be mistaken for real content. */
function fallbackCopy(brief) {
  const name = brief.business.name;
  return {
    headline: brief.message.headline || name,
    offer: brief.message.offer || `${name} — quality you can trust`,
    cta: brief.message.cta || 'Message us to order',
  };
}

/** @returns {{ theme: object, style: string, scenes: object[] }} an ordered, fully-slotted
 *  plan. Every scene is self-contained (it already has its real text/image values baked
 *  in), so nothing downstream needs to re-look-up "which asset was that again". */
export function direct(brief) {
  const theme = pickTheme(brief.style.colorSeed || brief.business.name);
  // visualStyle is a creative-direction choice, not content — resolved here (not left to
  // the renderer) so the plan itself fully records what was decided and why, same as the
  // theme and block choices below.
  const style = resolveStyle(brief.style.visualStyle).key;
  const copy = fallbackCopy(brief);
  // every pick below is keyed off the brief's own data (business name, asset id) — never
  // off style.vibe, and never off randomness — so the same brief always renders the same
  // way, but a different business, or a different photo within the same video, lands on a
  // different block. This is what stops every video looking like the same template.
  const seedBase = brief.style.colorSeed || brief.business.name;
  const scenes = [];

  const tag = brief.business.category || 'Available now';
  const intro = seededPick(`${seedBase}:intro`, BY_CATEGORY.intro);
  // intro-offer-first needs to tell "a real offer was given" apart from "nothing was
  // given, so copy.offer is just the honest fallback" — so it gets the RAW (possibly
  // empty) message.offer, never the already-backfilled copy.offer.
  scenes.push(intro.build({ headline: copy.headline, tag, offer: brief.message.offer }, theme));

  brief.assets.forEach((asset, i) => {
    const showcase = seededPick(`${seedBase}:showcase:${asset.id || i}`, BY_CATEGORY.showcase);
    // image and caption both come off the SAME asset object — this is the one place
    // that matters most, since it's exactly the bug that prompted this rebuild.
    scenes.push(showcase.build({ image: asset.image, caption: asset.caption, assetId: asset.id }, theme));
  });

  // only inserted when the user actually typed feature/benefit lines — never invented.
  if (brief.message.features.length) {
    const features = seededPick(`${seedBase}:features`, BY_CATEGORY.features);
    scenes.push(features.build({ items: brief.message.features }, theme));
  }

  // a short, dedicated commercial beat (spec's block taxonomy: opening/showcase/
  // information/commercial/closing) — distinct from the outro's offer+cta recap right
  // after it. Two designs to pick between (cta-only, or a count-up on the offer's own
  // number when it has one) need different slots, so both are passed — each block only
  // reads the one(s) its own slots declare.
  const commercial = seededPick(`${seedBase}:commercial`, BY_CATEGORY.commercial);
  scenes.push(commercial.build({ cta: copy.cta, tag: brief.business.category || '', offer: copy.offer }, theme));

  const outro = seededPick(`${seedBase}:outro`, BY_CATEGORY.outro);
  scenes.push(outro.build({ offer: copy.offer, cta: copy.cta, tag: brief.business.category || '' }, theme));

  return { theme, style, scenes };
}
