// Bundles the Motion director for the phone: the same code the server runs, with the three server-only parts swapped:
//   files   -> the film's CSS/JS compiled in
//   Gemini  -> a call through the app's own fetcher (the key stays on the server)
//   db/etc  -> empty stubs
// Output: web/src/engine/motion-device.gen.js (git-ignored; made by `npm run build:engine`).
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (p) => path.join(root, p);
const stub = (name, src) => ({ name, setup(b) {
  b.onResolve({ filter: /.*/ }, (a) => (path.resolve(a.resolveDir, a.path) === src ? { path: src, namespace: name } : null));
  b.onLoad({ filter: /.*/, namespace: name }, () => ({ contents: stubs[name], loader: 'js' }));
} });
const stubs = {
  renderer: 'export const CANVAS = { "9:16": { width: 1080, height: 1920 }, "16:9": { width: 1920, height: 1080 }, "1:1": { width: 1080, height: 1080 }, "4:5": { width: 1080, height: 1350 }, A4: { width: 1240, height: 1754 } }; export const inspectAnimation = async () => ({});',
  gemini: 'export async function geminiGenerate(opts) { const f = globalThis.__animoraAi; if (!f) throw new Error("The AI is not connected."); return f(opts); } export const geminiResting = async () => false;',
  runtimeFiles: `export const readRuntime = () => ({ css: ${JSON.stringify(readFileSync(at('server/ai/motion/browser/motion.css'), 'utf8'))}, js: ${JSON.stringify(readFileSync(at('server/ai/motion/browser/motion.js'), 'utf8'))} });`,
};
const swap = (rel, key) => ({ name: key, setup(b) { b.onResolve({ filter: /\.js$/ }, (a) => (path.resolve(a.resolveDir, a.path) === at(rel) ? { path: at(rel), namespace: key } : null)); b.onLoad({ filter: /.*/, namespace: key }, () => ({ contents: stubs[key], loader: 'js' })); } });

mkdirSync(at('web/src/engine'), { recursive: true });
const entry = `export { directMotion } from ${JSON.stringify(at('server/ai/motion/director.js'))};
export { isMotion, readMotion } from ${JSON.stringify(at('server/ai/motion/page.js'))};
export { motionVoiceScenes } from ${JSON.stringify(at('server/ai/motion/script.js'))};
export { isThinBrief, isPlaceholder, busyError } from ${JSON.stringify(at('server/ai/placeholder.js'))};
export { qaPlan, qaHtml } from ${JSON.stringify(at('server/ai/standard.js'))};`;
const r = await build({
  stdin: { contents: entry, resolveDir: root, loader: 'js' },
  bundle: true, platform: 'browser', format: 'esm', minify: true, write: false, logLevel: 'warning', target: 'es2022',
  plugins: [swap('server/engine/renderer.js', 'renderer'), swap('server/engine/gemini.js', 'gemini'), swap('server/ai/motion/runtimeFiles.js', 'runtimeFiles')],
  banner: { js: 'var process = globalThis.process || { env: {} };' },
});
const out = at('web/src/engine/motion-device.gen.js');
writeFileSync(out, r.outputFiles[0].text);
console.log(`device engine: ${(r.outputFiles[0].text.length / 1024).toFixed(0)} KB -> web/src/engine/motion-device.gen.js`);
