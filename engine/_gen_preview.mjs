import { normalizeBrief } from './schema.js';
import { direct } from './director.js';
import { renderToHtml } from './render.js';
import { writeFileSync, readFileSync } from 'node:fs';

const img1 = readFileSync('/tmp/a1.b64', 'utf8');
const img2 = readFileSync('/tmp/a2.b64', 'utf8');
const img3 = readFileSync('/tmp/a3.b64', 'utf8');

const brief = normalizeBrief({
  business: { name: 'Lagos Multi Motors', category: 'retail' },
  message: { headline: '', offer: '', cta: '' },
  style: { vibe: 'professional, trustworthy', colorSeed: 'lagos-multi-motors' },
  assets: [
    { id: 'a1', image: img1, caption: 'Charter flights available' },
    { id: 'a2', image: img2, caption: 'Brand new Toyota Camry' },
    { id: 'a3', image: img3, caption: 'Mountain bikes in stock' },
  ],
});

const plan = direct(brief);
const html = renderToHtml(plan, { gsapSrc: './gsap.min.js', width: 1080, height: 1920 });
const withAutoplay = html.replace('window.__timeline = tl;', 'window.__timeline = tl;\n  tl.play();');
writeFileSync('/tmp/preview.html', withAutoplay);
console.log('wrote /tmp/preview.html, total duration', plan.scenes.reduce((a, s) => a + s.durationMs, 0) / 1000, 's');
