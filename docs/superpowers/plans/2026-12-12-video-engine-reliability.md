# Video Engine Reliability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Not a patch. Videos that are made every time, look like the style picked, feel designed rather than templated, and can be edited like a real tool.

**Architecture:** Keep the layered generators, but wrap them in one `generateCode` contract that always returns a film and records `source` and `reason`. The style slug drives the look (`LOOKS`); business type only picks layout. `adjustDesign` learns a style change so Studio's edit paths need no AI. Diagnostics (renderer page errors, render cause, engine counts) come first so later work is measured.

**Tech Stack:** Node 22, Express 5, Postgres/PGlite, puppeteer, plain `node scripts/test-*.js` scripts, React 19 (Studio/Render copy only).

**Spec:** `docs/superpowers/specs/2026-12-12-video-engine-reliability-design.md`

## Global Constraints

- Never write to the production Supabase project; read-only.
- Do not open a PR. Push only to `claude/ecstatic-planck-b7tzo2`.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_017qWg1HgeybTfGtN4CiJ6Zh`.
- Users never see technical text: errors shown to people stay plain ("Something went wrong. Please try again later." style); real causes go to logs and admin only.
- The AI being off or out of allowance must not change what the owner sees except one calm note.
- Premium becomes default only if it renders for every starter style at 9:16, 1:1, 4:5, 16:9; otherwise Motion stays default.
- Each test is a standalone `node scripts/test-*.js` file that exits non-zero on failure, same style as `scripts/test-format.js`.

## Quality Bar (what "better" means)

Reliability is the floor. The plan is done only when these hold, checked by eye on real renders, not only by tests:

- **Five starter styles, five clearly different films.** Side by side with the same business, a stranger can tell them apart in one second (type, colour, background world, pacing, transitions).
- **Every film has a point of view:** a strong opening, one idea per scene, a clear call to action. No two scenes look alike.
- **The October "premium" feel is the target**, not just the fallback. Task 5 compares October films with today's on the same brief and keeps whichever looks better, per style.
- **Editing feels like a tool:** change style, size, colour, words, order of scenes; see it at once; undo.
- **The questions feel like a conversation with a designer** (Task 7), not a form.

## Review Focus

- AI throws or returns garbage mid-generate: a film is still delivered (Task 2).
- Starter style picked with a business that "prefers" another look (gold-luxe + a cake shop): the style's font and background still win (Task 3).
- Format change on a Premium or Flyer design: a plain sentence, never "failed" (Task 4).
- Edit with the AI off: the reply lists what works, `unchanged: true`, no error (Task 4).
- Page script crashes before `window.__timeline`: the render error names the page error, and the owner sees a plain message (Task 1).

---

### Task 1: Diagnostics — real render cause

**Files:**
- Modify: `server/engine/renderer.js` (`openPage`, ~line 140-195)
- Modify: `server/routes/renderJobs.js` (`/render-jobs/:id/fail`)
- Create: `scripts/test-render-diagnostics.js`

**Interfaces:**
- Produces: `openPage` throws `Error('window.__timeline was never defined: <first page error>')` when page errors exist; `/render-jobs/:id/fail` stores `req.body.error` (first 300 chars) in a new nullable column `renders.cause` and still shows the user `'Making the MP4 failed. Please try again.'`.

- [ ] **Step 1: Write failing test** `scripts/test-render-diagnostics.js`: write an HTML file whose script does `throw new Error('boom')` before defining `window.__timeline`; call the renderer's open path (export `openPage` or use the smallest exported entry that calls it) with `loadTimeoutMs` small; assert the thrown message matches `/__timeline was never defined: .*boom/`.
- [ ] **Step 2: Run** `node scripts/test-render-diagnostics.js`. Expected: FAIL (message has no "boom").
- [ ] **Step 3: Implement** in `openPage`: when `info.error`, append `errors[0]` (page `pageerror`/console error list already collected there) to the thrown message.
- [ ] **Step 4: Add `cause` column** via the project's migration mechanism (grep `ALTER TABLE renders` in `server/db`) and store it in `/fail`; add to the render row returned to admin only.
- [ ] **Step 5: Run** the new test plus `node scripts/test-admin.js`. Expected: PASS.
- [ ] **Step 6: Commit** `Show the real page error when a render fails`.

### Task 2: One generate contract that never fails

**Files:**
- Modify: `server/ai/index.js` (`generateCode`)
- Modify: `server/routes/projects.js` (generate handler ~line 395: persist `ai_reason`)
- Modify: `web/src/pages/Studio.jsx` (notice wording only)
- Create: `scripts/test-generate-fallback.js`

**Interfaces:**
- Produces: `generateCode(args) -> { html, source: 'gemini'|'template', reason?: 'ai-off'|'quota'|'ai-error'|'engine-error', notice?: string, problems: [] }`. It never rejects when `args.plan` is present: on any throw from the layered engines it returns `templateFromPlan` output with `reason: 'engine-error'`.
- Calm note (only when `reason` is set and AI was wanted): `"Made with Animora's built-in designer."` — replaces the "AI director couldn't finish (…)" notices at `index.js` lines ~175, 190, 201, 213.

- [ ] **Step 1: Write failing tests** in `scripts/test-generate-fallback.js`: (a) stub `generateCodeInner` path to throw (use `ANIMORA_FORCE_THROW=1` test hook in `generateCode`) and assert `generateCode({plan, style, assets: []})` resolves with `html` containing `window.__timeline` and `reason === 'engine-error'`; (b) with `config.useGemini=false`, `notice` is undefined and `reason === 'ai-off'`; (c) no returned notice contains "director" or "(".
- [ ] **Step 2: Run**; expected FAIL.
- [ ] **Step 3: Implement** the try/catch wrapper in `generateCode`; make `generateCodeInner` return `reason` where it now builds notices; swap the notice strings for the single calm one.
- [ ] **Step 4: Persist** `reason` in `projects.js` UPDATE (add `ai_reason text` column the same way as Task 1) and keep the existing `gen_message` notice.
- [ ] **Step 5: Run** `node scripts/test-generate-fallback.js && node scripts/test-api.js`. Expected PASS.
- [ ] **Step 6: Commit** `Always deliver a film; one calm note when the AI was skipped`.

### Task 3: The picked style is honoured

**Files:**
- Modify: `server/ai/motion/looks.js`, `server/ai/motion/director.js` (~lines 170-200), `server/ai/motion/compose.js` (where `rules.font` is set)
- Create: `scripts/test-style-diversity.js`

**Interfaces:**
- Consumes: `lookFor(styleKey, palette)` and `LOOKS` from `looks.js`.
- Produces: for a first film with a starter style slug `s`, the film's display font family equals `LOOKS[lookFor(s).key].font` and its background world equals `LOOKS[...].world` regardless of `brief.category`.

- [ ] **Step 1: Write failing test**: for each of `naija-bold, gold-luxe, fresh-market, neon-nights, clean-pro` and for two businesses ("Kemi Cakes", "Dike Auto Parts"), generate offline with `generateCode` and read `ADFLASH_DATA`/`--font` from the HTML; assert at least 4 distinct fonts across the 5 styles, `gold-luxe` uses a serif and `neon-nights` uses Orbitron, and the same style gives the same font for both businesses.
- [ ] **Step 2: Run**; expected FAIL (probe showed gold-luxe→DM Sans, neon-nights→Inter).
- [ ] **Step 3: Find the override**: grep where `rules.font` / `font` is chosen in `compose.js` and `director.js` (`font = rules.font`); make the look's font win, with business type only choosing layout. Keep the "Regenerate moves on" behaviour unchanged.
- [ ] **Step 4: Run** `node scripts/test-style-diversity.js`, `node scripts/test-beats.js`, `node scripts/test-prompt.js`. Expected PASS.
- [ ] **Step 5: Commit** `Honour the picked style's font and background`.

### Task 4: Edits that work without the AI

**Files:**
- Modify: `server/ai/adjust.js` (`adjustDesign`, `currentLook`), `server/ai/index.js` (`editCode` offline messages), `web/src/pages/Studio.jsx` (look sheet error handling + edit-box hint)
- Create: `scripts/test-adjust-style.js`

**Interfaces:**
- Produces: `adjustDesign({html, plan, assets, changes: { style?: string, aspect?: string, ... }})`: `changes.style` is a starter style slug; it maps through `lookFor`/`THEMES` to a theme, re-composes with `templateFromPlan` as the existing `theme` branch does, and keeps shots, words, timing and music. Premium and flyer designs return a plain `Error` message ("This design changes size only by Regenerate…") that the route shows as a sentence, never a generic failure; `adjust` never throws "Nothing to change." to the UI — the route returns `{ unchanged: true, summary }` with 200.

- [ ] **Step 1: Write failing tests**: (a) `adjustDesign` with `{style:'naija-bold'}` → `{style:'gold-luxe'}` yields HTML whose font differs and whose words/beats are identical; (b) `{aspect:'1:1'}` on a 9:16 motion film changes `W,H`; (c) an unchanged request resolves with `unchanged: true`; (d) Premium film + aspect change resolves with `unchanged: true` and a plain summary (no stack text).
- [ ] **Step 2: Run**; expected FAIL.
- [ ] **Step 3: Implement** the `style` branch and the non-throwing wrapper in the `/adjust` route (`server/routes/projects.js`, grep `adjustDesign`). Undo keeps working via existing `code_versions`.
- [ ] **Step 4: Studio**: edit box placeholder/hint lists "Works anytime: colours, size, pace, style. Needs AI: new scenes and words." Show `summary` for `unchanged` responses as a note, not an error.
- [ ] **Step 5: Run** `node scripts/test-adjust-style.js && node scripts/test-format.js && node scripts/test-api.js && node scripts/mobile-check.js`. Expected PASS.
- [ ] **Step 6: Commit** `Style and size changes work without the AI and never fail`.

### Task 5: Premium default, only behind a render test

**Files:**
- Modify: `server/ai/index.js` (engine default), `server/ai/premium/index.js` only if a recipe fails
- Create: `scripts/test-premium-render.js`

**Interfaces:**
- Consumes: `premiumFilm({plan, brief, assets, salt, previous})`, `renderer.js` render entry used by `scripts/test-engine.js`.
- Produces: `PREMIUM_DEFAULT` boolean (const in `index.js`), `true` only when `test-premium-render.js` passes.

- [ ] **Step 1: Write the test**: for each starter style × aspect (9:16, 1:1, 4:5, 16:9) build a `premiumFilm`, render frames 0 and mid at low res with the renderer, assert no page errors and non-blank frame (pixel variance above a threshold).
- [ ] **Step 2: Run**; record which combinations fail.
- [ ] **Step 3: If all pass** set premium as default engine when `brief.videoEngine` is unset; **if any fail** leave Motion default and write the failing combinations into the spec's "Premium status" note. Do not ship a partially-working default.
- [ ] **Step 4: Run** `node scripts/test-engine.js && node scripts/test-premium-render.js`. Expected PASS.
- [ ] **Step 5: Commit** `Premium engine default only where it renders` (or `Record why Premium stays off`).

### Task 6: Admin sees engine and fallback reasons; fix the two red tests

**Files:**
- Modify: `server/routes/admin.js` (stats: counts of `ai_source`/`ai_reason`, last render causes), `web/src/pages/admin/parts.jsx` or `Admin.jsx` (one stat row)
- Modify: `scripts/test-birthday.js` (line ~118 `/proud of you/`), `scripts/test-qa.js`
- Modify: `scripts/test-admin.js`

**Interfaces:**
- Produces: `/api/admin/stats` gains `engine: { gemini, template, byReason: { [reason]: number } }` and `renderCauses: [{ cause, n }]` (top 5).

- [ ] **Step 1: Write failing assertions** in `test-admin.js` for the two new fields.
- [ ] **Step 2: Implement** the queries (guard with the existing `safe` helper) and the admin row.
- [ ] **Step 3: Diagnose** `test-birthday` and `test-qa` with systematic-debugging: fix the code if the behaviour regressed, or update the test and note why if the copy intentionally changed.
- [ ] **Step 4: Run the full** `npm test` and `node scripts/mobile-check.js`. Expected: all PASS.
- [ ] **Step 5: Commit** `Admin shows engine and render causes; repair birthday and QA tests`, push.

### Task 7: The questions (guided planning) rebuilt

**Files:** `server/ai/brief.js`, `web/src/pages/Plan.jsx`, `web/src/pages/NewProject.jsx`, `scripts/test-brief-flow.js` (new)

**Interfaces:** Produces a brief with `{ name, category, offer, contact, style, aspect, duration }` after at most 5 short questions; every question has tappable answers plus free text; every answer has a sensible default so "skip" always works.

- [ ] **Step 1: Review** the current flow end to end on a phone (`mobile-check.js --shots`) and list what is bad: question count, repeated asks, dead ends, wording. Write the list into the spec under "Quiz findings" before changing anything.
- [ ] **Step 2: Write failing tests** in `scripts/test-brief-flow.js`: a vague first message ("I sell shoes") reaches a plan in at most 5 turns; "skip" and "you decide" are always accepted; no turn repeats a question already answered; offline (no AI) the same flow works.
- [ ] **Step 3: Implement** to the Findings list; keep one question per screen with large answer chips.
- [ ] **Step 4: Run** the new test, `test-birthday.js`, `mobile-check.js`. Expected PASS.
- [ ] **Step 5: Commit** `Rebuild the guided questions`.

### Task 8: Side-by-side quality review

**Files:** `scripts/tmp/gallery.mjs` (scratch, not committed), spec note

- [ ] **Step 1:** Render one brief in each of the five starter styles at 9:16 with the Motion and Premium engines; export a contact sheet of frames.
- [ ] **Step 2:** Judge against the Quality Bar; for any style that fails, fix its `LOOKS` entry or recipe and repeat. Send the owner the contact sheet.
- [ ] **Step 3: Commit** the fixes.

## Self-review notes

Spec order is kept (diagnostics → wrapper → style → premium → adjust → tests); Task 4 comes before Task 5 because edits matter to the owner more than the engine swap, and Task 5 may end with "Premium stays off" by design.
