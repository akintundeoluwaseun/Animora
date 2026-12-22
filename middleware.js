// Routing Middleware (runs on every request, before the normal site/API): while the site is
// being rebuilt, show every visitor a simple "under development" page instead of the real app.
// The owner can still get in: visiting the site once with ?dev=<TOKEN> sets a cookie that lets
// this browser straight through from then on. Remove the whole file (or just the early return)
// to put the site back up.
import { next } from '@vercel/functions';

export const config = { matcher: '/:path*' };

const TOKEN = 'cOfGxeYpjqe_';
const COOKIE = 'af_dev';

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Animora — coming back soon</title>
<style>
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body {
    display: flex; align-items: center; justify-content: center; text-align: center;
    background: radial-gradient(120% 90% at 50% 30%, #241433 0%, #0B0B10 60%);
    color: #F2F1F5; font-family: -apple-system, 'Inter', system-ui, sans-serif; padding: 24px;
  }
  .card { max-width: 440px; }
  .mark { font-weight: 800; font-size: 15px; letter-spacing: .3em; text-transform: uppercase; color: #B98CFF; margin-bottom: 22px; }
  h1 { font-size: 26px; font-weight: 800; margin: 0 0 12px; line-height: 1.25; }
  p { color: #B4B2C0; font-size: 15px; line-height: 1.6; margin: 0; }
</style>
</head>
<body>
  <div class="card">
    <div class="mark">ANIMORA</div>
    <h1>We're making things better.</h1>
    <p>This site is under development right now. Please check back next week.</p>
  </div>
</body>
</html>`;

export default function middleware(request) {
  const url = new URL(request.url);
  const cookieHeader = request.headers.get('cookie') || '';
  const hasCookie = cookieHeader.split(';').some((p) => p.trim() === `${COOKIE}=${TOKEN}`);
  const dev = url.searchParams.get('dev');

  if (dev === TOKEN || hasCookie) {
    return next({
      headers: dev === TOKEN
        ? { 'set-cookie': `${COOKIE}=${TOKEN}; Path=/; Max-Age=15552000; HttpOnly; SameSite=Lax` }
        : {},
    });
  }

  return new Response(PAGE, {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}
