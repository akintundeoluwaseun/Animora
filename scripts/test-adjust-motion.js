// Size and look changes on a Motion film keep its scenes and never fail.
process.env.AI_MODE = 'offline';
const { generateCode } = await import('../server/ai/index.js');
const { adjustDesign, currentLook, aspectOf } = await import('../server/ai/adjust.js');
const { readMotion } = await import('../server/ai/motion/page.js');
const { briefToPlanRules } = await import('../server/ai/brief.js');
let bad = 0; const ok = (n, c) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${n}`); if (!c) bad++; };
const brief = { kind: 'business', category: 'Bakery', name: 'Kemi Cakes', goal: 'Promote cakes', products: ['Birthday cake ₦15,000'], contact: '08061234567', duration: 20, aspect: '9:16' };
const plan = briefToPlanRules(brief, { assets: [], limits: { minSeconds: 15, maxSeconds: 60 } });
const { html } = await generateCode({ plan, style: { slug: 'naija-bold', palette: {} }, assets: [], brief });
const m0 = readMotion(html);
const sq = adjustDesign({ html, plan, assets: [], changes: { aspect: '1:1' } });
ok('size change keeps it a Motion film at 1080x1080', readMotion(sq.html)?.W === 1080 && readMotion(sq.html)?.H === 1080);
ok('size change keeps the scenes', JSON.stringify(readMotion(sq.html).beats) === JSON.stringify(m0.beats));
ok('aspectOf reads the new size', aspectOf(sq.html) === '1:1');
const lux = adjustDesign({ html, plan, assets: [], changes: { theme: 'luxe' } });
ok('style change switches font and world', readMotion(lux.html).look.key === 'gold-luxe' && readMotion(lux.html).look.display === 'Playfair Display');
ok('style change keeps the words', JSON.stringify(readMotion(lux.html).beats) === JSON.stringify(m0.beats));
ok('look panel reports the current style', currentLook(lux.html).theme === 'luxe');
let msg = ''; try { adjustDesign({ html, plan, assets: [], changes: { aspect: '9:16' } }); } catch (e) { msg = e.message; }
ok('asking for what it already is says so', /^Nothing to change/.test(msg));
process.exit(bad ? 1 : 0);
