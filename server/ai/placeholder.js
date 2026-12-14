// People answer "anything", "random", "you decide". Those are instructions to the director, not content:
// they must never be shown on screen, never become a name or a headline.
const PLACEHOLDER = /\b(any ?thing|some ?thing (nice|good|cool|random)|random|whatever|you decide|you choose|up to you|your choice|surprise me|no idea|not sure|don'?t know|do not know|don'?t care|do not care|just do|do something|any idea|idk|n\/?a)\b/i;
const GENERIC_NAME = /^(birthday|video|ad|advert|advertisement|promo|promotion|business|company|brand|something|it|none|nothing|test|name|my business|my brother|my sister|my friend|shop|store|my shop|my store|the shop|the store|my company|my brand|company name|business name)$/i;

// "Make a cool video", "create an amazing ad for me", "I want a nice flyer": a request to the app, never words for the screen.
const ASK_LEAD = /^(please|pls|hey|hi|hello|ok|okay|so|then|now|can you|could you|would you|will you|i want|i need|i would like|i'd like|i wanna|we want|we need|let's|lets|just|kindly|go ahead and|try to)\b[\s,]*/i;
const ASK_VERB = /^(make|create|generate|design|produce|build|do|give|show|write|prepare|cook up|come up with|put together|edit|render)\b/i;
const MEDIA = /\b(videos?|ads?|adverts?|advertisements?|flyers?|promos?|reels?|clips?|films?|animations?|posters?|post|content|video ad)\b|\bfor me\b|\bme an?\b/i;
const FILLER = new Set(('a an the some any one that this these those it its it\'s my our your their me us you i we to of for with in on at by and or but is are be very really so too more most just also please pls look looks feel feels like as into out up about from then now ' +
  'make create generate design produce build do give show write prepare come put together edit render want need would like wanna can could will let lets let\'s ' +
  'video videos ad ads advert adverts advertisement advertisements flyer flyers promo promos reel reels clip clips film films animation animations poster posters post content stuff thing things something anything ' +
  'cool nice amazing awesome great good best beautiful premium perfect stunning professional creative fun short quick simple modern classy sleek lovely epic fire dope sweet lit crazy bold luxury luxurious attractive eye-catching catchy fancy wonderful fantastic incredible better high quality high-quality top ' +
  'business company brand shop store product products service services').split(/\s+/));
/** A request to the app made of verbs, "video/ad" words and mood adjectives, with nothing concrete left (no name, place, product or fact). */
export function isInstruction(t) {
  let x = String(t || '').toLowerCase().replace(/[^a-z0-9'\s-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!x || x.length > 160) return false;
  const lead = ASK_LEAD.test(x); x = x.replace(ASK_LEAD, '').replace(ASK_LEAD, '');
  if (!(lead || ASK_VERB.test(x)) || !MEDIA.test(` ${x} `)) return false;
  return !x.split(' ').some((w) => w && !FILLER.has(w) && !/^\d+$/.test(w));
}
/** Words that must never be on screen: a request to the app, a placeholder, or a code word that leaked out. */
export const isJunkText = (t) => /^(undefined|null|nan|\[object object\])$/i.test(String(t ?? '').trim()) || /\b(undefined|\[object object\])\b/i.test(String(t ?? ''));
export const isPlaceholder = (t) => !!t && (PLACEHOLDER.test(String(t)) || isInstruction(t));
export const isGenericName = (t) => !!t && GENERIC_NAME.test(String(t).trim());
/** A value worth showing, or '' (placeholders and bare generic words are dropped). */
export const realText = (t) => (t && !isPlaceholder(t) ? t : '');
export const realName = (t) => (t && !isPlaceholder(t) && !isGenericName(t) ? t : '');
export const realList = (a) => (Array.isArray(a) ? a.filter((x) => x && !isPlaceholder(x)) : a);

export const BUSY_MESSAGE = "Animora's AI is busy right now, so it can't come up with this one. Please try again in a few minutes, or tell me a little more about the video.";
export const busyError = () => Object.assign(new Error(BUSY_MESSAGE), { busy: true });
const words = (t) => String(t || '').split(/\s+/).filter((w) => w.length > 2).length;
/** Nothing concrete to build from (the owner said "anything" and little else): only the AI can invent something worth watching. */
export function isThinBrief(b = {}) {
  if (b.kind === 'personal' && b.category) return false;   // an occasion is enough for a personal film
  const has = !!(b.name || (b.headlines || []).length || (b.products || []).length || (b.features || []).length || b.personalMessage || (b.memories || []).length || b.offer || (b.phrases || []).length || b.when);
  if (has) return false;
  const pasted = String(b.pasteText || '').split(/[.!?\n]+/).filter((x) => x && !isPlaceholder(x)).join(' ');
  return words(pasted) < 4;
}

/** Sentences of what the owner typed that are requests to the app ("make it premium", "I want a video…"), not facts about the business. */
export function requestSentences(text) {
  return String(text || '').split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter((x) => x && (isPlaceholder(x) || ASK_VERB.test(x.replace(ASK_LEAD, '').replace(ASK_LEAD, ''))));
}

/** A category that is only a menu label ("Business", "Business / product / service", "Announcement", "Food & drinks"): never words for the screen. */
export const isGenericCategory = (t) => !!t && /^(?:business(?:\s*\/\s*product\s*\/\s*service)?|product|service|company|brand|shop|store|other|announcement|events?(?:\s+or\s+wedding)?|birthday|wedding|graduation|church(?:\s+or\s+ministry|\s+event)?|burial or memorial|fundraiser(?:\s+or\s+donation)?|food & drinks|fashion & clothing|beauty & salon|tech & software|finance & payments|health & fitness|real estate|events & parties|school & training)$/i.test(String(t).trim());
