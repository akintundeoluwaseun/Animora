// A request to the app ("make a cool video") is never a name, a headline or words on the screen, whoever wrote the line:
// the rules reader, the AI reader, or the AI director. A name is only ever something the owner stated.
process.env.GEMINI_API_KEY = 'stub'; process.env.AI_MODE = 'gemini';
let script = [];
globalThis.fetch = async (url, init) => {
  if (!String(url).includes('generativelanguage')) throw new Error('unexpected fetch ' + url);
  if (/\/models\?/.test(String(url))) return { ok: true, json: async () => ({ models: [{ name: 'models/gemini-3-flash', supportedGenerationMethods: ['generateContent'] }] }) };
  const next = script.shift();
  if (next instanceof Error) return { ok: false, status: 500, text: async () => next.message };
  return { ok: true, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: next }] } }] }) };
};
const { parseBriefRules, cleanBrief } = await import('../server/ai/brief.js');
const { directMotion } = await import('../server/ai/motion/director.js');
const { readMotion } = await import('../server/ai/motion/page.js');
const { forget } = await import('../server/ai/motion/memory.js');
let bad = 0; const ok = (n, c) => { if (!c) { bad++; console.log('FAIL', n); } };

// 1. names: only what was stated ('' = the questions will ask)
const NAMES = [
  ['make a cool video', ''], ['make a video for my business', ''], ['I need an ad', ''], ['create a promo video for my restaurant', ''], ['make something nice for my salon', ''],
  ['a video for my cake shop in Lagos', ''], ['video ad for my phone repair business', ''], ['make a short video about my brand', ''], ['make an advert for my church event', ''],
  ['a wedding invitation video', ''], ['make a video for my boutique, make it premium', ''], ['I sell shoes in Abuja, make a video for me', ''], ['promote my new app', ''],
  ['create a fundraising video', ''], ['make me a nice video for instagram', ''], ['can you make a good video about my products', ''], ['generate an ad for my pharmacy', ''],
  ['do a video for my school', ''], ['video for my barbing salon please make it look cool', ''], ['I want a video that will make people buy my food', ''],
  ['make it look like a big brand ad', ''], ['ad for my gym, we open at 6am', ''], ['a video to promote my youtube channel', ''], ['make a video about my laptop repair shop', ''],
  ['promo for my fashion brand', ''], ['Create an eye catching video for my event on Saturday', ''], ['make a video for my business on whatsapp status', ''],
  ['Kemi Cakes, we bake birthday and wedding cakes in Ado', 'Kemi Cakes'], ['my business is called Tola Hair, we braid and style hair', 'Tola Hair'],
  ['A music app called Music mart. It helps people listen.', 'Music mart'], ['make a video for Techwave Repairs, a laptop repair business', 'Techwave Repairs'],
  ['Make a video announcing that Greenfield School resumes on Monday', 'Greenfield School'], ['Write me an ad for my church programme "Night of Glory" this Sunday', 'Night of Glory'],
  ['make a promo for Mama Put Kitchen please', 'Mama Put Kitchen'], ['advert for Zara Beauty Studio, make it elegant', 'Zara Beauty Studio'], ['the shop is called Bolu Gadgets', 'Bolu Gadgets'],
];
for (const [t, want] of NAMES) {
  const b = cleanBrief({ ...parseBriefRules(t), pasteText: t });
  ok(`name for "${t}" should be "${want}" but was "${b.name || ''}"`, (b.name || '') === want);
}

// 2. an AI director that echoes the owner's request is caught; the real lines stay
const plan = { aspect_ratio: '9:16', duration_seconds: 15, business: { name: 'Kemi Cakes', category: 'Bakery' }, scenes: [] };
const prompt = 'I want a video for my cake shop Kemi Cakes in Lagos. Make a cool video. Make it look premium. Free delivery this weekend.';
const brief = cleanBrief({ ...parseBriefRules(prompt), pasteText: prompt, name: 'Kemi Cakes', headline: 'Free delivery this weekend', extra: 'Start by zooming into the logo' });
const echo = JSON.stringify({ concept: 'Warm bakery', font: 'Inter', beats: [
  { type: 'words', dur: 3, bg: 'dark', out: 'push', lines: ['Make a cool video'] },
  { type: 'words', dur: 3, bg: 'dark', out: 'push', lines: ['Free delivery', 'this weekend'] },
  { type: 'words', dur: 3, bg: 'light', out: 'push', lines: ['Make it look premium'] },
  { type: 'words', dur: 3, bg: 'dark', out: 'rise', lines: ['Start by zooming into the logo'] },
  { type: 'words', dur: 3, bg: 'light', out: 'rise', lines: ['Baked fresh', 'every morning'] },
  { type: 'end', dur: 3, bg: 'brand', out: 'push', tagline: 'Kemi Cakes' }] });
forget(); script = [echo, echo, echo];
const r = await directMotion({ plan, brief, assets: [], useAi: true });
const shown = JSON.stringify(readMotion(r.html).beats);
ok(`the director's film came from the AI (${r.source})`, r.source === 'gemini');
ok('the owner\'s request never reaches the screen', !/make a cool video|make it look premium|zooming into the logo/i.test(shown));
ok('their real facts and the AI\'s own lines stay', /Free delivery/.test(shown) && /Baked fresh/.test(shown));

// 5. a business that SELLS birthday cakes is a business, not a birthday greeting; every way to reach them is kept; no menu label or place becomes a headline
{
  const t = 'Kemi Cakes, we bake birthday and wedding cakes in Lekki, Lagos. Order on WhatsApp 0803 123 4567 or @kemicakes. 12 Allen Avenue, Ikeja. Fresh every day.';
  const b = cleanBrief({ ...parseBriefRules(t) });
  let bad2 = 0; const ok2 = (n, c) => { if (!c) { bad2++; console.log('FAIL', n); } };
  ok2('a cake shop is a business, not a personal birthday', b.kind === 'business' && !/^birthday$/i.test(b.category || ''));
  ok2('the offers keep their noun (Birthday cakes, Wedding cakes)', (b.features || []).includes('Birthday cakes') && (b.features || []).includes('Wedding cakes'));
  ok2('phone, handle and address are all kept', /0803 123 4567/.test(b.contact) && /@kemicakes\b/.test(b.contact) && /12 Allen Avenue/.test(b.contact));
  const { briefToPlanRules } = await import('../server/ai/brief.js');
  const plan = briefToPlanRules(b);
  const screen = plan.scenes.flatMap((s) => s.on_screen_text || []).join(' | ');
  ok2('"Business" (a menu label) is not on screen', !/\bBusiness\b/.test(screen));
  bad += bad2;
}
if (bad) { console.log(`${bad} request check(s) failed`); process.exit(1); }
console.log('Request checks passed (names only when stated; requests never on screen)');
