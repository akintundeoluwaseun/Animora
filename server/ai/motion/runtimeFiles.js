// The film's own CSS and JS, read from disk on the server. The phone build swaps this file for one that has them bundled in.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'browser');
export const readRuntime = () => ({ css: readFileSync(path.join(dir, 'motion.css'), 'utf8'), js: readFileSync(path.join(dir, 'motion.js'), 'utf8') });
