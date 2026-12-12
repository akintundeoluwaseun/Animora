// "Anything" and "random" are instructions, not content: never on screen. A brief with nothing concrete needs the AI; without it Animora says so.
process.env.AI_MODE = 'offline';
const { cleanBrief, parseBriefRules, briefToPlanRules } = await import('../server/ai/brief.js');
const { generateCode } = await import('../server/ai/index.js');
const { isThinBrief, isPlaceholder } = await import('../server/ai/placeholder.js');
const { readMotion } = await import('../server/ai/motion/page.js');
let bad = 0; const ok = (n, c) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${n}`); if (!c) bad++; };
const mk = (p, extra = {}) => cleanBrief({ ...parseBriefRules(p), pasteText: p, ...extra });
const screen = async (b) => {
  const plan = briefToPlanRules(b, { assets: [], limits: { minSeconds: 15, maxSeconds: 60 } });
  const out = await generateCode({ plan, style: { slug: 'owambe-party', palette: {} }, assets: [], brief: b });
  return JSON.stringify(readMotion(out.html)?.beats || out.html.slice(0, 20000));
};
ok('placeholder phrases are recognised', ['just do anything random', 'you decide', 'surprise me', 'idk'].every(isPlaceholder));
ok('real text is not a placeholder', !isPlaceholder('Free delivery in Ado'));
const b1 = mk('Make a video for my brother birthday. You should just do anything. Just do anything random.');
ok('placeholder is not a name', !b1.name);
let t = await screen(b1);
ok('birthday: nothing random on screen', !/anything|random|undefined|someone special/i.test(t));
ok('birthday: no website, call or visit line', !/visit|call us|\.com|order now|website/i.test(t));
ok('birthday: greets without a made-up name', /Happy Birthday!/.test(t));
const b2 = mk('just do anything random');
ok('empty brief is thin', isThinBrief(b2));
let msg = ''; try { await screen(b2); } catch (e) { msg = e.message; }
ok('without the AI a thin brief gets a plain "busy" message, not a poor film', /busy/i.test(msg) && !/\(|undefined/.test(msg));
const b3 = mk('A 20 second ad for Kemi Cakes. Birthday cake ₦15,000. Call 08061234567.');
ok('a real brief is not thin', !isThinBrief(b3));
process.exit(bad ? 1 : 0);
