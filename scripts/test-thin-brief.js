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
// a request to the app is never words for the screen
const ASKS = ['make a cool video', 'Make me a cool video for my shop', 'create an amazing ad', 'Can you make a nice flyer for me please', 'Please generate a video', 'I want a premium video ad'];
ok('requests to the app are recognised as instructions', ASKS.every(isPlaceholder));
ok('real copy is never mistaken for a request', ['Make it a birthday to remember', 'Create your dream kitchen', 'Fresh cakes made to order', 'Do more with less', 'Kemi Cakes'].every((x) => !isPlaceholder(x)));
for (const a of ASKS.slice(0, 3)) {
  const bb = mk(a);
  ok(`"${a}" is a thin brief`, isThinBrief(bb) && !bb.name);
  let m = ''; try { await screen(bb); } catch (e) { m = e.message; }
  ok(`"${a}" says busy instead of putting the request in the video`, /busy/i.test(m));
}
const mixed = mk('I want a video for my cake shop Kemi Cakes in Lagos. Make a cool video. Free delivery this weekend.', { name: 'Kemi Cakes', headline: 'Free delivery this weekend' });
const tm = await screen(mixed);
ok('a real brief with a request inside never shows the request', !/make a cool video|I want a video|undefined/i.test(tm) && /Free delivery/.test(tm));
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
