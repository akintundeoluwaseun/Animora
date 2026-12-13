// The words used to ASK for a video must never become its content; what the owner described must.
import assert from 'node:assert/strict';
import { parseBriefRules, cleanBrief, briefToPlanRules, stripAsk } from '../server/ai/brief.js';
const texts = (p) => p.scenes.flatMap((s) => s.on_screen_text).join(' | ');
const run = (p) => { const b = cleanBrief({ ...parseBriefRules(p), mode: 'paste' }); return { b, plan: briefToPlanRules(b, { assets: [] }) }; };

let r = run('Use this prompt to make a video: we sell cupcakes and wedding cakes in Lekki, call 08035550101');
assert.ok(!/prompt|make a video|\bwe\b/i.test(texts(r.plan)), 'instruction echoed: ' + texts(r.plan));
assert.ok(!r.b.name, 'a description is not a name (the questions ask for it): ' + r.b.name);
assert.ok((r.b.features || []).join(' ').match(/cupcakes/i), 'what they sell is kept as selling points');

r = run('make a video for Techwave Repairs, a laptop repair business. Is your laptop crashing again? Visit 12 Allen Avenue, Ikeja or call 0803 555 0101');
assert.equal(r.b.name, 'Techwave Repairs');
assert.equal(r.b.headline, 'Is your laptop crashing again?');
assert.match(r.b.contact, /12 Allen Avenue, Ikeja(?!\s*or)/);
assert.ok(!/ or\b/.test(r.b.contact), r.b.contact);
assert.ok(!/make a video/i.test(texts(r.plan)));

r = run('A music app called Music mart. It helps people listen and make good music.');
assert.equal(r.b.name, 'Music mart'); assert.equal(r.b.category, 'Music app');
assert.ok(!/\.[a-z]/.test(texts(r.plan)) && !/\.com/i.test(texts(r.plan)), texts(r.plan));

assert.equal(parseBriefRules('Create a 30 second ad for Mama Tee Kitchen').duration, 30);
assert.ok(!/create/i.test(stripAsk('Can you please create a video about Mama Tee Kitchen')));
// category intelligence: phone/app screens only for apps; no ghost numerals; closing never headlines a description
import { composeMotion } from '../server/ai/motion/compose.js';
import { autoStyleSlug } from '../server/ai/brief.js';
import fs from 'node:fs';
const beatsFor = (brief) => { const b = cleanBrief(brief); const pl = briefToPlanRules({ ...b, aspect: '9:16', duration: 20 }, { assets: [] }); const out = []; for (let i = 0; i < 12; i++) out.push(...composeMotion(pl, { brief: b, assets: [], salt: 's' + i }).beats); return out; };
const lap = beatsFor({ kind: 'business', name: 'Techwave Repairs', category: 'Laptop repair business', headline: 'Is your laptop crashing again?', contact: '0803 555 0101' });
assert.ok(!lap.some((x) => ['phone', 'toggles'].includes(x.type)), 'a laptop repair shop got phone/app screens');
const perf = beatsFor({ kind: 'business', name: 'Maison Oud', category: 'Luxury perfume', headline: 'The scent of distinction', features: ['Hand-blended oud', 'Limited edition'] });
assert.ok(!perf.some((x) => ['phone', 'toggles', 'search', 'notif'].includes(x.type)), 'a perfume brand got app screens');
const app = beatsFor({ kind: 'business', name: 'Music mart', category: 'Music app', headline: 'Listen and make good music', features: ['Playlists', 'Offline mode'] });
assert.ok(app.some((x) => ['phone', 'toggles', 'notif'].includes(x.type)), 'an app lost its phone screens');
for (const n of ['Mama Put Kitchen', 'Chop Life', 'Buka Hut', 'Suya Spot']) assert.notEqual(autoStyleSlug({ kind: 'business', name: n, category: 'Restaurant' }), 'mono-editorial', 'restaurant got the pale editorial look');
const motionSrc = fs.readFileSync(new URL('../server/ai/motion/browser/motion.js', import.meta.url), 'utf8');
assert.ok(!/padStart\(2, '0'\);\s*\n\s*tl\.fromTo\(num, \{ y: N\(40\) \}/.test(motionSrc), 'ghost numeral is back');
assert.ok(lap.filter((x) => x.type === 'end').every((x) => x.generic || !x.tagline || x.layout !== 'poster'), 'closing headlines a description');
// a name and a category cannot fill 20 s: shorter film, owner told; a real brief keeps its length
{
  const thin = briefToPlanRules({ ...cleanBrief({ kind: 'business', name: 'Luxury perfume', category: 'Beauty & salon' }), aspect: '16:9', duration: 20 }, { assets: [] });
  assert.ok(thin.duration_seconds < 20 && /instead of 20/.test(thin.duration_note || ''), 'thin brief was held for 20 s');
  const full = briefToPlanRules({ ...cleanBrief({ kind: 'business', name: 'Maison Oud', category: 'Perfume', headline: 'The scent of distinction', features: ['Hand-blended oud', 'Limited edition'] }), aspect: '16:9', duration: 20 }, { assets: [] });
  assert.equal(full.duration_seconds, 20);
}
// a product description that merely LISTS birthdays and tributes is not a memorial; hyphenated sub-domains stay whole
{
  const P = 'Animora is a video maker that turns a few typed words into a finished video ad.\nIs making a video ad too hard or too expensive for your small business?\nAnimora writes the scenes, picks the look and animates it for you.\nMake ads for your business, flyers, birthday videos and tributes.\nStart now at animora-ivory.vercel.app';
  const b = cleanBrief({ ...parseBriefRules(P), mode: 'paste' });
  assert.equal(b.kind, 'business'); assert.equal(b.name, 'Animora'); assert.equal(b.contact, 'animora-ivory.vercel.app');
  assert.equal(parseBriefRules('Burial service for the late Chief Adeyemi, Saturday 10am').kind, 'personal');
}
console.log('prompt-reading ok');
