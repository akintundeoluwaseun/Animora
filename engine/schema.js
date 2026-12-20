// The shape every video is built from. Two rules this file exists to enforce:
//
// 1. Content and style never mix. `message` is things that may appear as text in the
//    video. `style` is a mood/vibe note that only ever touches color/pacing/music —
//    it must never be copied into a slot as if it were a caption.
// 2. A photo and its caption are ONE unit from the moment they're uploaded. They are
//    never tracked as two separate lists matched by position, so they can never drift
//    out of sync with each other.

import { STYLE_KEYS, DEFAULT_STYLE } from './styles.js';

/** @typedef {{ id: string, image: string, caption: string }} AssetPair */

/**
 * @typedef {object} Brief
 * @property {{ name: string, category: string }} business
 * @property {{ headline: string, offer: string, cta: string, features: string[] }} message
 * @property {{ vibe: string, colorSeed: string, visualStyle: string }} style
 * @property {AssetPair[]} assets
 */

const MAX_ASSETS = 6;

/** Turns whatever raw input came in (form fields, API body) into a clean, validated Brief.
 *  Throws with a plain-language reason when something required is missing — callers should
 *  show that reason to the user rather than silently guessing. */
export function normalizeBrief(raw = {}) {
  const business = {
    name: String(raw?.business?.name || '').trim(),
    category: String(raw?.business?.category || 'general').trim().toLowerCase(),
  };
  if (!business.name) throw new BriefError('business.name is required');

  // message fields are optional on input — the director fills in real copy for
  // whatever is left blank. What they must NOT be is the style note in disguise.
  const MAX_FEATURES = 3;
  const rawFeatures = Array.isArray(raw?.message?.features) ? raw.message.features : [];
  const features = rawFeatures.map((f) => String(f || '').trim()).filter(Boolean).slice(0, MAX_FEATURES);

  const message = {
    headline: String(raw?.message?.headline || '').trim(),
    offer: String(raw?.message?.offer || '').trim(),
    cta: String(raw?.message?.cta || '').trim(),
    features,
  };

  const requestedStyle = String(raw?.style?.visualStyle || '').trim();
  const style = {
    vibe: String(raw?.style?.vibe || '').trim(),
    colorSeed: String(raw?.style?.colorSeed || '').trim(),
    // an unrecognized or missing value falls back quietly to the default rather than
    // throwing — visualStyle is a creative choice, not required content.
    visualStyle: STYLE_KEYS.includes(requestedStyle) ? requestedStyle : DEFAULT_STYLE,
  };

  // Guard against the exact bug that prompted this: a style note like "make it look
  // cool" or "random video" ending up verbatim in a content field.
  for (const [field, value] of Object.entries(message)) {
    if (Array.isArray(value)) {
      value.forEach((v, i) => {
        if (style.vibe && v && v.toLowerCase() === style.vibe.toLowerCase()) {
          throw new BriefError(`message.${field}[${i}] is just the style note repeated back — that's not content`);
        }
      });
      continue;
    }
    if (style.vibe && value && value.toLowerCase() === style.vibe.toLowerCase()) {
      throw new BriefError(`message.${field} is just the style note repeated back — that's not content`);
    }
  }

  const rawAssets = Array.isArray(raw?.assets) ? raw.assets : [];
  if (rawAssets.length > MAX_ASSETS) {
    throw new BriefError(`at most ${MAX_ASSETS} photos are supported per video`);
  }
  const assets = rawAssets.map((a, i) => {
    const image = String(a?.image || '').trim();
    const caption = String(a?.caption || '').trim();
    if (!image) throw new BriefError(`assets[${i}] is missing its photo`);
    // id binds image+caption together for life: every later stage reads BOTH off this
    // one object, never off "the image at index i" and "the caption at index i".
    return Object.freeze({ id: a?.id || `asset-${i}`, image, caption });
  });

  return Object.freeze({ business, message, style, assets });
}

export class BriefError extends Error {}
