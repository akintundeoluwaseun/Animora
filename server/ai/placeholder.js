// People answer "anything", "random", "you decide". Those are instructions to the director, not content:
// they must never be shown on screen, never become a name or a headline.
const PLACEHOLDER = /\b(any ?thing|some ?thing (nice|good|cool|random)|random|whatever|you decide|you choose|up to you|your choice|surprise me|no idea|not sure|don'?t know|do not know|don'?t care|do not care|just do|do something|any idea|idk|n\/?a)\b/i;
const GENERIC_NAME = /^(birthday|video|ad|advert|advertisement|promo|promotion|business|company|brand|something|it|none|nothing|test|name|my business|my brother|my sister|my friend)$/i;

export const isPlaceholder = (t) => !!t && PLACEHOLDER.test(String(t));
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
