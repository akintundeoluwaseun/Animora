// When a film's page crashes before it defines its timeline, the render error names the page's own complaint.
import { writeFile, mkdtemp } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import path from 'node:path';
const { snapshotFrames } = await import('../server/engine/renderer.js');
let bad = 0; const ok = (n, c) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${n}`); if (!c) bad++; };
let msg = '';
try { await snapshotFrames('<!DOCTYPE html><html><body><div id="stage"></div><script>throw new Error("boom in the page")</script></body></html>', [0.5], { aspectRatio: '9:16', scale: 0.2 }); }
catch (e) { msg = e.message; }
ok('error says the timeline was never defined', /__timeline was never defined/.test(msg));
ok('error carries the page\'s own complaint', /boom in the page/.test(msg));
process.exit(bad ? 1 : 0);
