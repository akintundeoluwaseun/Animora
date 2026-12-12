// A film is always delivered, even when every engine fails; the note people see is calm.
process.env.AI_MODE = 'offline';
const { generateCode, CALM_NOTE } = await import('../server/ai/index.js');
let bad = 0; const ok = (n, c) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${n}`); if (!c) bad++; };
const plan = { aspect_ratio: '9:16', duration_seconds: 15, business: { name: 'Kemi Cakes', category: 'bakery' }, scenes: [{ id: 1, start: 0, end: 15, headline: 'Fresh cakes', voiceover: 'Fresh cakes daily.' }], style: {} };
const style = { slug: 'naija-bold', palette: {} };
process.env.ANIMORA_FORCE_THROW = '1';
const out = await generateCode({ plan, style, assets: [], brief: { name: 'Kemi Cakes' } });
ok('delivered although every engine failed', /window\.__timeline/.test(out.html));
ok('reason says engine-error', out.reason === 'engine-error');
ok('calm note', out.notice === CALM_NOTE && !/director|\(/.test(out.notice));
delete process.env.ANIMORA_FORCE_THROW;
const normal = await generateCode({ plan, style, assets: [], brief: { name: 'Kemi Cakes' } });
ok('normal film still made', /window\.(__timeline|MOTION)/.test(normal.html) && normal.html.length > 5000);
ok('offline: no scary note', !normal.notice || normal.notice === CALM_NOTE);
process.exit(bad ? 1 : 0);
