// The voice-over of a Motion film says what each scene shows, inside that scene's time.
import { motionVoiceScenes, spokenFor } from '../server/ai/motion/script.js';
import { motionHtml } from '../server/ai/motion/page.js';
let bad = 0; const ok = (n, c) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${n}`); if (!c) bad++; };
const html = motionHtml({ W: 1080, H: 1920, brand: 'Kemi Cakes', font: 'Inter', beats: [
  { type: 'words', lines: ['Free delivery', 'in Ado!'], dur: 2.5 },
  { type: 'icon', mode: 'welcome', prefix: 'Say hello to', dur: 2.5 },
  { type: 'words', lines: ['Birthday cake ₦15,000, wedding cake, cupcakes by the dozen, and much more besides'], dur: 2 },
  { type: 'end', tagline: 'We bake birthday cakes', contact: '0806 123 4567', dur: 3.5 },
] });
const sc = motionVoiceScenes(html);
ok('one voice line per scene', sc?.length === 4);
ok('scene 1 says what it shows', /Free delivery in Ado!/.test(sc[0].voiceover));
ok('welcome scene names the brand', /Say hello to Kemi Cakes/.test(sc[1].voiceover));
ok('timed to the scenes', sc[1].start === 2.5 && sc[1].end === 5);
ok('a long line is cut to fit its scene', sc[2].voiceover.split(/\s+/).length <= Math.floor(1.65 * 3.0));
ok('closing scene gives the contact', /Call 0806 123 4567/.test(sc[3].voiceover));
ok('not a Motion film -> null', motionVoiceScenes('<html></html>') === null);
ok('empty beat says nothing', spokenFor({ type: 'phone' }, 'X') === '');
process.exit(bad ? 1 : 0);
