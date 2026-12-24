// A small stats dashboard for the team: how many people have made something, how many MP4s have
// been rendered, and how much money has come in -- all real numbers from the existing tables.
// (Animora doesn't track page visits anywhere yet, so there's no "visitors" count here; see Admin.jsx.)
import { Router } from 'express';
import { one, q } from '../db/index.js';
import { requireAuth, requireRole } from '../auth.js';

const r = Router();
const admin = Router();
admin.use(requireAuth, requireRole('admin'));

admin.get('/admin/stats', async (req, res) => {
  const [makers, mp4s, money, newUsers] = await Promise.all([
    // a "maker" is anyone who has finished a design: a rendered MP4, or a flyer/video with code ready to view
    one(`SELECT count(DISTINCT user_id)::int AS total,
           count(DISTINCT user_id) FILTER (WHERE made_at > now() - interval '1 day')::int AS today,
           count(DISTINCT user_id) FILTER (WHERE made_at > now() - interval '7 days')::int AS this_week
         FROM (
           SELECT user_id, created_at AS made_at FROM renders WHERE status='done'
           UNION ALL
           SELECT user_id, updated_at AS made_at FROM projects WHERE code_html IS NOT NULL
         ) made`),
    one("SELECT count(*)::int AS total FROM renders WHERE status='done'"),
    one("SELECT COALESCE(sum(amount),0)::float AS total FROM payments WHERE status='success'"),
    q(`SELECT to_char(d, 'YYYY-MM-DD') AS day, COALESCE(c.n, 0)::int AS count
       FROM generate_series(current_date - interval '29 days', current_date, interval '1 day') d
       LEFT JOIN (SELECT date_trunc('day', created_at) AS day, count(*) AS n FROM users GROUP BY 1) c ON c.day = d
       ORDER BY d`),
  ]);
  res.json({
    makers: { total: makers.total, today: makers.today, thisWeek: makers.this_week },
    mp4sMade: mp4s.total,
    moneyNgn: money.total,
    newUsersDaily: newUsers,   // real signups per day, last 30 days -- stands in for "new visitors" (not tracked)
  });
});

r.use(admin);
export default r;
