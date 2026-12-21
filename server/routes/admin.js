// Owner dashboard: one private page with the numbers that matter.
//   GET /api/admin/stats     needs the header  x-admin-key: <ADMIN_KEY>
// It is switched off until ADMIN_KEY is set in the environment (Vercel > Settings > Environment Variables).
import { Router } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';
import { q, one } from '../db/index.js';
import { clearOldVideos } from './renderJobs.js';

const r = Router();

const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
function adminOnly(req, res, next) {
  if (!config.adminKey) return res.status(404).json({ error: 'The admin dashboard is off. Set ADMIN_KEY to turn it on.' });
  const key = req.get('x-admin-key') || '';
  if (!key || !same(key, config.adminKey)) return res.status(403).json({ error: 'Wrong admin key.' });
  next();
}

const days = (rows, field = 'n') => Object.fromEntries(rows.map((x) => [String(x.d).slice(0, 10), Number(x[field])]));
// Nigeria is UTC+1 all year (no daylight saving), so the Lagos calendar day is the UTC day shifted by one hour.
const LAGOS = 'Africa/Lagos';
const series = (map, n = 30) => Array.from({ length: n }, (_, i) => { const d = new Date(Date.now() + 36e5 - (n - 1 - i) * 864e5).toISOString().slice(0, 10); return { day: d, n: map[d] || 0 }; });
const num = (v) => Number(v || 0);
const safe = async (fn, fallback) => { try { return await fn(); } catch (e) { console.warn('[admin]', e.message); return fallback; } };   // storage report only: a failure shows as empty, the main stats name what failed
/** SQL for "Lagos midnight, <offset> days ago" as a timestamptz. */
const lagosStart = (offset = 0) => `((date_trunc('day', now() AT TIME ZONE '${LAGOS}') - interval '${Number(offset)} days') AT TIME ZONE '${LAGOS}')`;
const TESTER = `'local@adflash.ng'`;

r.get('/admin/stats', adminOnly, async (req, res) => {
  const errors = [];
  // A query that fails is reported by name (and its section is null) instead of quietly counting as zero.
  const section = async (name, fn) => { try { return await fn(); } catch (e) { console.warn('[admin]', name, e.message); errors.push(name); return null; } };
  const real = `u.email <> ${TESTER}`;
  const [users, projects, renders, pay, uDay, vDay, fDay, rDay, failures, recent, styles, aspects] = await Promise.all([
    section('users', async () => {
      const v = await one(`SELECT count(*)::int AS total,
          count(*) FILTER (WHERE u.created_at >= ${lagosStart(0)})::int AS today,
          count(*) FILTER (WHERE u.created_at >= ${lagosStart(6)})::int AS week,
          count(*) FILTER (WHERE u.plan = 'pro')::int AS pro FROM users u WHERE ${real}`);
      const c = await one(`SELECT count(*)::int AS total FROM users u WHERE ${real} AND EXISTS (SELECT 1 FROM projects p WHERE p.user_id = u.id AND p.code_html IS NOT NULL)`);
      const a = await one(`SELECT count(DISTINCT p.user_id) FILTER (WHERE p.code_html IS NOT NULL AND p.created_at >= ${lagosStart(0)})::int AS today,
          count(DISTINCT p.user_id) FILTER (WHERE p.code_html IS NOT NULL AND p.created_at >= ${lagosStart(6)})::int AS week
          FROM projects p JOIN users u ON u.id = p.user_id WHERE ${real}`);
      return { creators: { total: num(c.total), today: num(a.today), week: num(a.week) }, visitors: { total: num(v.total), today: num(v.today), week: num(v.week) }, pro: num(v.pro) };
    }),
    section('projects', async () => {
      const x = await one(`SELECT count(*)::int AS total,
          count(*) FILTER (WHERE p.kind = 'video')::int AS videos,
          count(*) FILTER (WHERE p.kind = 'flyer')::int AS flyers,
          count(*) FILTER (WHERE p.code_html IS NOT NULL)::int AS designed,
          count(*) FILTER (WHERE p.code_html IS NOT NULL AND p.created_at >= ${lagosStart(0)})::int AS today,
          count(*) FILTER (WHERE p.code_html IS NOT NULL AND p.created_at >= ${lagosStart(6)})::int AS week,
          count(*) FILTER (WHERE p.code_html IS NULL AND p.created_at >= ${lagosStart(6)})::int AS started
          FROM projects p JOIN users u ON u.id = p.user_id WHERE ${real}`);
      return { total: num(x.total), videos: num(x.videos), flyers: num(x.flyers), designed: num(x.designed), today: num(x.today), week: num(x.week), started: num(x.started) };
    }),
    section('renders', async () => {
      const x = await one(`SELECT count(*)::int AS total,
          count(*) FILTER (WHERE status = 'done')::int AS done,
          count(*) FILTER (WHERE status = 'failed')::int AS failed,
          count(*) FILTER (WHERE status IN ('queued','rendering'))::int AS busy,
          count(*) FILTER (WHERE created_at >= ${lagosStart(0)})::int AS today FROM renders`);
      return { total: num(x.total), done: num(x.done), failed: num(x.failed), busy: num(x.busy), today: num(x.today) };
    }),
    section('money', async () => {
      const x = await one(`SELECT count(*) FILTER (WHERE status = 'success')::int AS paid,
          COALESCE(sum(amount) FILTER (WHERE status = 'success'), 0) AS revenue,
          COALESCE(sum(amount) FILTER (WHERE status = 'success' AND paid_at > now() - interval '30 days'), 0) AS month FROM payments`);
      return { paid: num(x.paid), revenue: num(x.revenue), month: num(x.month) };
    }),
    ...[['users', 'users', "AND email <> 'local@adflash.ng'"], ['videos', 'projects', "AND kind='video'"], ['flyers', 'projects', "AND kind='flyer'"], ['renders', 'renders', "AND status='done'"]].map(([name, table, where]) =>
      section(`daily ${name}`, async () => days(await q(`SELECT (created_at AT TIME ZONE '${LAGOS}')::date AS d, count(*)::int AS n FROM ${table} WHERE created_at >= ${lagosStart(29)} ${where} GROUP BY 1`)))),
    section('failures', () => q(`SELECT left(COALESCE(cause, error, 'unknown'), 120) AS msg, count(*)::int AS n FROM renders WHERE status = 'failed' AND created_at > now() - interval '30 days' GROUP BY 1 ORDER BY 2 DESC LIMIT 6`)),
    section('recent', () => q(`SELECT p.title, p.kind, p.aspect_ratio, p.status, p.created_at, p.duration_seconds FROM projects p
        WHERE p.code_html IS NOT NULL ORDER BY p.created_at DESC LIMIT 12`)),
    section('styles', () => q(`SELECT COALESCE(s.name, 'Auto') AS name, count(*)::int AS n FROM projects p LEFT JOIN styles s ON s.id = p.style_id WHERE p.code_html IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 6`)),
    section('aspects', () => q(`SELECT aspect_ratio AS name, count(*)::int AS n FROM projects WHERE code_html IS NOT NULL GROUP BY 1 ORDER BY 2 DESC`)),
  ]);
  res.json({
    at: new Date().toISOString(),
    users, projects, renders, money: pay,
    daily: { users: series(uDay || {}), videos: series(vDay || {}), flyers: series(fDay || {}), renders: series(rDay || {}) },
    failures: failures || [], recent: recent || [], styles: styles || [], aspects: aspects || [],
    errors,
  });
});

// What is using the database space, and a button to give it back.
async function storageReport() {
  const total = await safe(() => one('SELECT pg_database_size(current_database())::bigint AS b'), {});
  const tables = await safe(() => q(`SELECT relname AS name, pg_total_relation_size(c.oid)::bigint AS bytes FROM pg_class c
      JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' ORDER BY 2 DESC LIMIT 12`), []);
  const files = await safe(() => q(`SELECT CASE WHEN key LIKE 'renders/%.mp4%' THEN 'MP4 videos' WHEN key LIKE 'renders/%' OR key LIKE 'thumbs/%' THEN 'Covers'
      WHEN key LIKE 'uploads/%' THEN 'Pictures and music people uploaded' WHEN key LIKE 'voice/%' THEN 'Narration'
      WHEN key LIKE 'styles/%' THEN 'Style previews' ELSE 'Other' END AS name, count(*)::int AS n, COALESCE(sum(octet_length(data)), 0)::bigint AS bytes
      FROM files GROUP BY 1 ORDER BY 3 DESC`), []);
  return { total: num(total.b), tables: tables.map((x) => ({ name: x.name, bytes: num(x.bytes) })), files: files.map((x) => ({ name: x.name, n: x.n, bytes: num(x.bytes) })) };
}

r.get('/admin/storage', adminOnly, async (req, res) => res.json(await storageReport()));

// Delete expired MP4s and leftovers now, then hand the freed space back (VACUUM FULL rewrites the tables, which takes a moment).
r.post('/admin/storage/clean', adminOnly, async (req, res) => {
  const before = await storageReport();
  await clearOldVideos({ force: true }).catch((e) => console.warn('[admin] clean:', e.message));
  for (const t of ['files', 'renders']) await q(`VACUUM FULL ${t}`).catch((e) => console.warn('[admin] vacuum', t, e.message));
  res.json({ before: before.total, ...(await storageReport()) });
});

export default r;
