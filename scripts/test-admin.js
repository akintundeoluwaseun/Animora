// Admin stats: creators vs visitors, Lagos-calendar "today", and honest failures. Throwaway database.
//   node scripts/test-admin.js
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const dataDir = await mkdtemp(path.join(tmpdir(), 'animora-admin-test-'));
const PORT = 3997;
Object.assign(process.env, {
  DATA_DIR: dataDir, PORT: String(PORT), PUBLIC_BASE_URL: `http://localhost:${PORT}`, AI_MODE: 'offline', AUTH: 'on',
  PAYMENT_PROVIDER: 'sandbox', DATABASE_URL: '', SUPABASE_URL: '', SEED_DEMO_HISTORY: 'false', RUN_WORKER: 'false', ADMIN_KEY: 'test-key',
});

const { createApp } = await import('../server/index.js');
const { q, closeDb } = await import('../server/db/index.js');
const app = await createApp();
const server = app.listen(PORT);

let failures = 0;
const ok = (name, cond, detail = '') => { if (!cond) failures++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };
const get = async (key) => {
  const res = await fetch(`http://localhost:${PORT}/api/admin/stats`, { headers: key ? { 'x-admin-key': key } : {} });
  return { status: res.status, body: await res.json().catch(() => ({})) };
};

// Lagos is UTC+1 all year. Its midnight, as a Date:
const DAY = 864e5, HOUR = 36e5;
const lagosMidnight = new Date(Math.floor((Date.now() + HOUR) / DAY) * DAY - HOUR);
const at = (offsetMs) => new Date(lagosMidnight.getTime() + offsetMs).toISOString();
const MIN = 6e4;

await q('DELETE FROM users');
const mk = async (email, createdAt) => (await q(`INSERT INTO users (name, email, password_hash, role, plan, created_at) VALUES ('t', $1, 'none', 'creator', 'pro', $2) RETURNING id`, [email, createdAt]))[0].id;
const proj = (uid, createdAt) => q(`INSERT INTO projects (user_id, title, created_at, code_html) VALUES ($1, 'x', $2, '<html></html>')`, [uid, createdAt]);

await mk('local@adflash.ng', at(10 * MIN));                       // the local tester: never counted
const creator = await mk('a@x.test', at(-10 * DAY));              // made 3 projects: one today, one just before Lagos midnight, one 5 days ago
await proj(creator, at(10 * MIN)); await proj(creator, at(-10 * MIN)); await proj(creator, at(-5 * DAY));
await mk('v1@x.test', at(10 * MIN));                              // opened the app today, made nothing
await mk('v2@x.test', at(-10 * MIN));                             // opened the app just before Lagos midnight
await mk('v3@x.test', at(-20 * DAY));

ok('no key is refused', (await get()).status === 403);
ok('wrong key is refused', (await get('nope')).status === 403);

const { status, body } = await get('test-key');
ok('stats load', status === 200);
ok('visitors total excludes the local tester', body.users?.visitors?.total === 4, JSON.stringify(body.users));
ok('a user with 3 projects is one creator', body.users?.creators?.total === 1);
ok('visitors today = since Lagos midnight', body.users?.visitors?.today === 1);
ok('visitors this week', body.users?.visitors?.week === 2);
ok('creators active today = distinct users who made a project today', body.users?.creators?.today === 1);
ok('project before Lagos midnight is not today', body.projects?.today === 1, JSON.stringify(body.projects));
ok('projects this week', body.projects?.week === 3);
ok('no errors when everything loads', Array.isArray(body.errors) && body.errors.length === 0);
const todayLabel = new Date(lagosMidnight.getTime() + HOUR).toISOString().slice(0, 10);
ok('daily series ends on the Lagos date', body.daily?.users?.at(-1)?.day === todayLabel, body.daily?.users?.at(-1)?.day);

await q('ALTER TABLE renders RENAME TO renders_gone');
const broken = (await get('test-key')).body;
await q('ALTER TABLE renders_gone RENAME TO renders');
ok('a failing section is named in errors', broken.errors?.includes('renders'), JSON.stringify(broken.errors));
ok('a failing section is null, not 0', broken.renders === null);
ok('other sections still load', broken.users?.visitors?.total === 4);

// The storage report (the "Database space" card) must load, not crash
const st = await fetch(`http://localhost:${PORT}/api/admin/storage`, { headers: { 'x-admin-key': 'test-key' } });
ok('storage report loads', st.status === 200, `status ${st.status}`);

server.close(); await closeDb();
console.log(failures ? `\n${failures} FAILED` : '\nAll admin tests passed');
process.exit(failures ? 1 : 0);
