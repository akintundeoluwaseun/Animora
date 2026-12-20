// The director's whole job: pick which blocks make up this video, in what order, with
// which theme — and fill each block's slots STRICTLY from the brief. It never invents an
// image, never writes a caption for a photo the user captioned themselves, and never
// copies the style note into a content slot. The only "creative writing" it does is
// filling in real copy for a content field the user left blank.

import { BY_CATEGORY } from './blocks/index.js';
import { pickTheme } from './theme.js';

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

/** @returns {{ theme: object, scenes: object[] }} an ordered, fully-slotted plan. Every
 *  scene is self-contained (it already has its real text/image values baked in), so
 *  nothing downstream needs to re-look-up "which asset was that again". */
export function direct(brief) {
  const theme = pickTheme(brief.style.colorSeed || brief.business.name);
  const copy = fallbackCopy(brief);
  const scenes = [];

  const intro = BY_CATEGORY.intro[0];
  scenes.push(intro.build({ headline: copy.headline }, theme));

  const showcase = BY_CATEGORY.showcase[0];
  for (const asset of brief.assets) {
    // image and caption both come off the SAME asset object — this is the one place
    // that matters most, since it's exactly the bug that prompted this rebuild.
    scenes.push(showcase.build({ image: asset.image, caption: asset.caption, assetId: asset.id }, theme));
  }

  const outro = BY_CATEGORY.outro[0];
  scenes.push(outro.build({ offer: copy.offer, cta: copy.cta }, theme));

  return { theme, scenes };
}
