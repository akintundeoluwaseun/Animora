# Animora Mobile-First Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Animora feel like a native phone app on every screen (admin included) and make the admin numbers correct.

**Architecture:** Fix the admin stats endpoint first (backend + cards). Then add a small shared mobile design system in `web/src/ui/` and an app frame that wraps all routes in a centred phone-width column on wide screens. Then rewrite each screen on top of it, one commit per screen, guarded by a puppeteer mobile check (390x844) that fails on horizontal overflow or tap targets under 44px.

**Tech Stack:** React 19, react-router 7, Tailwind v4 (`web/src/styles.css`), Vite, Express, Postgres/PGlite, puppeteer (already a dependency).

**Spec:** `docs/superpowers/specs/2026-12-11-mobile-app-redesign-design.md`

## Global Constraints

- Phone first: design at 375–430px wide; must work from 360px; no horizontal scroll.
- Tap targets >= 44px; body text >= 16px (secondary text >= 13px); no hover-only actions.
- Respect `env(safe-area-inset-*)` and `prefers-reduced-motion` (instant/opacity-only).
- Stack unchanged: no new UI libraries. Existing API and routes unchanged, except `GET /api/admin/stats`.
- Dark "studio" theme is the default; light kept via existing `ThemeToggle`. Violet `--color-danfo`, indigo `--color-video`, orange `--color-flyer` stay.
- Wide screens (>= 1024px) show the app as a centred phone-width column (max 430px); no desktop layout in this project.
- Nothing breaks: plan -> studio -> preview -> render -> download, credits/payments, device keys, install-as-app, push. `npm test` and `npm run build` pass at every commit.
- "Today"/"this week" use the `Africa/Lagos` calendar. The local test user `local@adflash.ng` is excluded from admin counts.
- Buttons are verb-first; errors never blame the user and offer a way to retry.

## Review Focus

- Admin DB error on one query: that card shows "Couldn't load", never 0.
- Admin at midnight Lagos (23:30 UTC vs 00:30 UTC): "today" flips at Lagos midnight, not UTC.
- Device account with no projects is a Visitor, not a Creator; a user with 3 projects counts once.
- 360px wide, long business name / long Nigerian address / large numbers (₦1,250,000 -> "₦1.25M"): no overflow, text wraps or truncates.
- Soft keyboard open in the create flow: primary button stays visible and reachable.
- User with no videos/flyers yet: libraries show an actionable empty state, not a blank list.

---

### Task 1: Admin stats are correct (backend)

**Files:**
- Create: `scripts/test-admin.js`
- Modify: `server/routes/admin.js:25-62`, `package.json` (add `node scripts/test-admin.js` to the `test` script before `test-api.js`)

**Interfaces:**
- Produces `GET /api/admin/stats` JSON (all counts are numbers):
  `users: { creators: {total, today, week}, visitors: {total, today, week}, pro }`,
  `projects: { total, videos, flyers, designed, today, week }`,
  `renders: { total, done, failed, busy, today }`,
  `money: { paid, revenue, month }` (naira),
  `daily: { users, videos, flyers, renders }` (30 `{day:'YYYY-MM-DD' (Lagos date), n}` each),
  `errors: string[]` (names of sections whose query failed, e.g. `['renders']`; section values are `null` when failed),
  plus existing `at, failures, recent, styles, aspects`.
  Definitions: visitors = rows in `users` except `local@adflash.ng`; creators = those with >=1 project; `creators.today` = distinct users with a project created since Lagos midnight; `visitors.today` = users created since Lagos midnight; `week` = since Lagos midnight 6 days ago.

- [ ] **Step 1: Write the failing test** `scripts/test-admin.js`, using the throwaway-DB/env pattern of `scripts/test-api.js` plus `ADMIN_KEY: 'k'`. Seed users/projects with explicit `created_at`. Assert:
  - `ok('visitors total excludes local tester', body.users.visitors.total === 4)`; `ok('creators total counts a user with 3 projects once', body.users.creators.total === 1)`
  - A user created 23:30 UTC yesterday-Lagos-today boundary case: seed a user at `(Lagos midnight) + 10 min` and one at `(Lagos midnight) - 10 min`; `visitors.today === 1`.
  - A project at Lagos midnight - 10 min is not in `projects.today`.
  - Wrong key -> 403; no key -> 403.
  - Failure case: `DROP TABLE renders` (or rename) then `errors` includes `'renders'` and `body.renders === null`.
- [ ] **Step 2: Run** `node scripts/test-admin.js` — Expected: FAIL (old shape: `users.creators` undefined).
- [ ] **Step 3: Implement** in `admin.js`: a `lagosStart(offsetDays = 0)` SQL fragment `(date_trunc('day', now() AT TIME ZONE 'Africa/Lagos') - interval '${offsetDays} days') AT TIME ZONE 'Africa/Lagos'`; replace the user/project/render "today/week" filters with it; change `safe()` to record the section name in `errors` and return `null` (keep the response building tolerant of `null`); `perDay` groups by `(created_at AT TIME ZONE 'Africa/Lagos')::date`; make `series()` build its day labels in Lagos time (UTC+1, no DST). Exclude `local@adflash.ng` everywhere users are counted.
- [ ] **Step 4: Run** `node scripts/test-admin.js` — Expected: all PASS.
- [ ] **Step 5: Commit** `git add scripts/test-admin.js server/routes/admin.js package.json && git commit -m "Admin: creators vs visitors, Lagos-day boundaries, visible query failures"`

### Task 2: Admin cards show the new numbers

**Files:**
- Create: `web/src/lib/format.js`, `scripts/test-format.js`
- Modify: `web/src/pages/Admin.jsx` (Card grid and `naira`), `package.json` (add test-format to `test`)

**Interfaces:**
- Consumes: Task 1 response shape.
- Produces: `compact(n: number): string` (<1000 -> "999"; 1,000–999,999 -> "1.2k"; >=1e6 -> "3.4M", one decimal, no trailing ".0") and `nairaCompact(n: number): string` ("₦1.25M" style: up to 2 decimals for M, 1 for k).

- [ ] **Step 1: Write failing test** `scripts/test-format.js`: `compact(0)==='0'`, `compact(999)==='999'`, `compact(1200)==='1.2k'`, `compact(1000)==='1k'`, `compact(3400000)==='3.4M'`, `nairaCompact(1250000)==='₦1.25M'`, `nairaCompact(5000)==='₦5k'`, `compact(null)==='0'`.
- [ ] **Step 2: Run** `node scripts/test-format.js` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement** both in `web/src/lib/format.js` (pure ES module, no imports).
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Update `Admin.jsx`**: first card "Creators" (value `users.creators.total`, sub `"{today} active today · {week} this week"`), second "Visitors" (`users.visitors.total`, sub `"{today} new today · {week} this week"`); "Made today/This week" use `projects.*`; all numbers via `compact`/`nairaCompact`; when `data.errors` includes a section, its cards render "Couldn't load" with a Retry link that calls `load(key)`.
- [ ] **Step 6: Verify** `npm run build` passes; then `npm test` passes.
- [ ] **Step 7: Commit** `git commit -am "Admin: show creators/visitors, compact numbers, per-card load errors"`

### Task 3: Design system, theme default, app frame, mobile check

**Files:**
- Create: `web/src/ui/` — `Screen.jsx`, `TopBar.jsx` (large title that collapses on scroll), `Sheet.jsx` (bottom sheet: focus trap, Escape/overlay close, drag-handle, restores focus), `Button.jsx`, `Card.jsx`, `Skeleton.jsx`, `index.js` (re-exports); `scripts/mobile-check.js`
- Modify: `web/src/styles.css` (tokens: radius up to `--radius-2xl: 1.25rem` for cards, spacing scale, dark base), `web/src/components/ThemeToggle.jsx` (`initTheme` default `'dark'` when nothing saved), `web/src/components/Shell.jsx` (wrap all modes in a `.phone-frame` column: `max-width: 430px; margin: 0 auto` at >= 1024px; remove the desktop `Rail` grid), `package.json` (add script `"test:mobile": "node scripts/mobile-check.js"`)

**Interfaces:**
- Produces components (all accept `className`): `<Screen title? sub? action? tabs={bool}>` (scroll container with safe-area padding; `tabs` reserves room for the tab bar), `<TopBar title large back? right?>`, `<Sheet open onClose title>`, `<Button variant="primary|secondary|ghost|danger" size="md|lg" loading? full?>` (min height 48px), `<Card as? tone?>`, `<Skeleton h w?>`.
- Produces `scripts/mobile-check.js`: `node scripts/mobile-check.js [baseUrl]` exports nothing; it starts the app itself on port 3998 (env as in `test-api.js` but `AUTH: 'off'`, `AI_MODE: 'offline'`), opens each route in `ROUTES` at 390x844 with touch emulation, and for each asserts: `document.documentElement.scrollWidth <= innerWidth`, every visible `a, button, input, select, [role=button]` has a bounding box >= 44px in both dimensions (or is inline text link inside a paragraph), and no `pageerror`. Exits non-zero listing failures. `ROUTES` starts as `['/', '/videos', '/flyers', '/styles', '/pricing']` and later tasks append.

- [ ] **Step 1: Write `scripts/mobile-check.js`** per Interfaces, run `npm run build && npm run test:mobile` — Expected: FAIL on current pages (records baseline; do not fix yet).
- [ ] **Step 2: Implement tokens + components** (props above). One short story each is not required; correctness is checked by Step 4.
- [ ] **Step 3: Wrap `Shell` in `.phone-frame`; set dark default.**
- [ ] **Step 4: Add a throwaway route `/__ui` (dev only, behind `import.meta.env.DEV`)** rendering every component; add it to `ROUTES` guarded by dev; run `npm run dev:web` + check passes for `/__ui`. Remove nothing else yet.
- [ ] **Step 5: Verify** `npm run build` and `npm test` pass.
- [ ] **Step 6: Commit** `git add -A && git commit -m "Mobile design system, dark default, phone-width frame, mobile check"`

### Task 4: Bottom tab bar and Me sheet

**Files:** Modify `web/src/components/Shell.jsx` (`BottomTabs`, `MeSheet`, `AppTopBar`; delete `Rail`, `Studio`, `RAIL_LINKS` if unused).
**Interfaces:** Consumes `Sheet`, `TopBar`, `Button` (Task 3). Produces the tab bar: Videos · Flyers · Create (raised) · Styles · Me; Create opens `CreateSheet` (existing) restyled as `Sheet`; project routes (`/p/*`, `/new/*`) hide the tab bar and show `FocusBar` rebuilt on `TopBar` (back arrow, project name, step chip "2 of 3").

- [ ] **Step 1:** Extend `mobile-check.js` with an assertion helper `tabBarVisible(route)` and expectations: visible on `/videos /flyers /styles /pricing`, absent on `/new/video`. Run — Expected: FAIL for new assertions.
- [ ] **Step 2:** Rebuild the components per Interfaces (labels visible under icons, active tab uses its tone, 56px bar plus safe-area).
- [ ] **Step 3:** Run `npm run test:mobile` for those routes — Expected: PASS. Then `npm run build`.
- [ ] **Step 4: Commit** `git commit -am "Mobile navigation: tab bar, Me sheet, project top bar"`

### Task 5: Home, Videos and Flyers libraries

**Files:** Modify `web/src/pages/Home.jsx`, `web/src/pages/Dashboard.jsx` (391 lines; split the tile and its menu into `web/src/pages/dashboard/ProjectTile.jsx` while rewriting).
**Interfaces:** Consumes `Screen`, `TopBar`, `Card`, `Sheet`, `Skeleton`. Produces: single-column project cards with large thumbnail, title, status chip; tile menu (Generate, Generate & download, Rename, Delete) as a `Sheet`; delete asks "Delete '{name}'?" with a danger button; loading = skeleton cards (only after 100ms); empty state per kind with one primary button ("Make your first video" / "Make your first flyer"); pull-friendly spacing, no hover reveals.

- [ ] **Step 1:** Add `/videos` and `/flyers` empty-state and long-title cases to `mobile-check.js` (seed a project titled with 120 characters via the API). Run — Expected: FAIL.
- [ ] **Step 2:** Rebuild screens per Interfaces; keep existing API calls and polling (`usePolling`) unchanged.
- [ ] **Step 3:** Run `npm run test:mobile` and `npm test` — Expected: PASS.
- [ ] **Step 4: Commit** `git commit -am "Mobile libraries and home"`

### Task 6: Create flow (one question per screen)

**Files:** Modify `web/src/pages/NewProject.jsx`, `web/src/pages/Plan.jsx` (941 lines; extract into `web/src/pages/plan/` — `Question.jsx`, `AnswerSummarySheet.jsx`, `questions.js` — keeping all question logic, validation and server calls intact).
**Interfaces:** Consumes `Screen`, `TopBar`, `Button`, `Sheet`. Produces: full-screen question with progress line, controls, and a primary button fixed above the safe area/keyboard (use `visualViewport` to stay above the keyboard); back arrow returns to the previous answer without losing it; "Your answers" is a `Sheet` listing answered items, each tappable to edit; remove `.wiz-grid`, rail and side column markup and CSS.

- [ ] **Step 1:** Add `mobile-check.js` scenario: open `/new/video`, answer first two questions, assert the primary button's bottom edge is within the viewport and >= 44px tall; emulate keyboard by shrinking viewport height to 500 and re-assert. Run — Expected: FAIL.
- [ ] **Step 2:** Implement per Interfaces. Preserve resume-from-saved-project behaviour (opening `/p/:id/plan` for an existing project lands on the first unanswered question).
- [ ] **Step 3:** Run `npm run test:mobile`, `npm test`, `npm run build` — Expected: PASS.
- [ ] **Step 4: Commit** `git commit -am "Mobile create flow: one question per screen"`

### Task 7: Studio, preview, render and export

**Files:** Modify `web/src/pages/Studio.jsx` (429), `web/src/pages/Render.jsx` (336), `web/src/components/Preview.jsx`, `ExportScreen.jsx`, `DownloadVideo.jsx`, `FlyerDownload.jsx`, `SoundPanel.jsx`, `VoicePanel.jsx`.
**Interfaces:** Consumes `Screen`, `Sheet`, `Button`. Produces: preview full-width at top at the project's aspect ratio; edit box in a bottom composer (keyboard-aware like Task 6); Sound/Voice/Size/Export open as `Sheet`s; Render screen is a full-screen progress state with percentage, "Keep this open or leave — we'll notify you" copy, and on failure a "Try again" button plus plain-words reason; keep full-screen preview starting inside the tap handler (existing browser requirement).

- [ ] **Step 1:** Add `/p/:id/studio` and `/p/:id/render` to `mobile-check.js` using a project created via API (offline AI mode). Run — Expected: FAIL.
- [ ] **Step 2:** Rebuild per Interfaces without changing any server calls or the export job protocol (`web/src/lib/exportJob.js`).
- [ ] **Step 3:** Run `npm run test:mobile`, `npm test`; run `npm run test:ui` adjusted to a 390x844 viewport for the click-through (update selectors only as needed) — Expected: PASS.
- [ ] **Step 4: Commit** `git commit -am "Mobile studio, preview, render and export"`

### Task 8: Styles, Pricing, Checkout, Auth, Landing

**Files:** Modify `web/src/pages/Styles.jsx`, `Pricing.jsx`, `Checkout.jsx`, `Auth.jsx`, `Landing.jsx`, `web/src/components/BuyCredits.jsx`, `InstallApp.jsx`.
**Interfaces:** Consumes the design system. Produces single-column layouts, plan/pack choices as large selectable cards, sticky bottom pay button on Checkout, styles as a 2-column visual grid with tap-to-preview in a `Sheet`.

- [ ] **Step 1:** Add `/styles /pricing /checkout /` (and `/login` redirect) to `ROUTES`; run — Expected: FAIL where overflowing.
- [ ] **Step 2:** Rebuild per Interfaces.
- [ ] **Step 3:** Run `npm run test:mobile`, `npm test`, `npm run build` — Expected: PASS.
- [ ] **Step 4: Commit** `git commit -am "Mobile styles, pricing, checkout, auth, landing"`

### Task 9: Admin screens, mobile layout

**Files:** Modify `web/src/pages/Admin.jsx` (split `Cards`, `Bars`, `Storage`, `LatestList` into `web/src/pages/admin/`).
**Interfaces:** Consumes the design system and the Task 1/2 data. Produces: key entry screen; dashboard with a 2-column stat grid (Creators, Visitors, MP4s, Money) then horizontally-snapping 30-day charts, lists as stacked cards (no tables), refresh button in the top bar, Lock in a menu `Sheet`.

- [ ] **Step 1:** Add `/admin` (with `ADMIN_KEY` set in `mobile-check.js` env and key typed in) to `ROUTES`; run — Expected: FAIL.
- [ ] **Step 2:** Rebuild per Interfaces.
- [ ] **Step 3:** Run `npm run test:mobile` and `npm test` — Expected: PASS.
- [ ] **Step 4: Commit** `git commit -am "Mobile admin screens"`

### Task 10: Clean-up and final pass

**Files:** Modify `web/src/styles.css` (delete CSS for removed desktop-only classes: `.wiz-grid`, `.wiz-rail`, `.wiz-side`, rail styles), remove the `/__ui` dev route.
- [ ] **Step 1:** `grep -rn "wiz-rail\|wiz-side\|wiz-grid\|Rail\b" web/src` — Expected: no results.
- [ ] **Step 2:** Run `npm run build && npm test && npm run test:mobile` — Expected: all PASS; commit `git commit -am "Remove desktop-only layout leftovers"`.
- [ ] **Step 3:** Take 390x844 screenshots of every route in `ROUTES` (via `mobile-check.js --shots scripts/tmp/mobile`) for the owner to review.

---
## Self-review notes
- Spec coverage: admin definitions/Lagos/errors/compact numbers (Tasks 1–2); nav, create flow, studio/export, look, screen order (3–9); wide-screen column (3). Money-unit check from the spec is resolved: `payments.amount` is written in naira (`config.pricing.proPriceNgn`), so no unit conversion is needed; the "millions" report remains unexplained and awaits the owner's screenshot.
- Names are consistent across tasks: `Screen/TopBar/Sheet/Button/Card/Skeleton`, `compact/nairaCompact`, `mobile-check.js ROUTES`.
