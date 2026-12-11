# Animora mobile-first redesign — design

Status: draft, awaiting owner approval. Date: 2026-12-11.

## Intent and why
Animora makes motion-graphics videos and flyers for small businesses. Today the app is a desktop
layout shrunk onto phones. The owner wants it to feel like a real mobile app, "not a desktop
browser in mobile view", from the admin to every click. Most users are on phones. The owner also
does not trust the admin numbers. This is project 1 of 3, in this order:
1. Mobile-first redesign of the whole app, including admin (this doc)
2. Desktop layout (later, separate)
3. Video engine and the AI that plans films (later, separate)

## Goals
- Every screen is designed at phone size first (375–430px wide) and feels native: large titles,
  bottom tab bar, bottom sheets, thumb-reach primary buttons, full-screen steps, no hover-only UI.
- One shared design system (tokens + a small set of components) so screens look like one app.
- Admin numbers are correct and honest (see "Admin numbers").
- Nothing that works today stops working: plan -> studio -> preview -> render -> download,
  credits/payments, device keys, install-as-app, push.

## Non-goals
- No desktop design in this project. On wide screens the app shows as a centred phone-width column.
- No changes to the video engine, AI planning, audio, or render pipeline.
- No native (React Native) rewrite. The existing Capacitor wrapper in `mobile/` keeps loading the web app.
- No new sign-in system.

## Anti-goals (a failure even if it "works")
- A desktop page with a bottom bar bolted on.
- Horizontal scroll, tiny tap targets (<44px), text under 14px for body copy, hover-dependent actions.
- Losing a user's in-progress project or breaking the render/download flow during the rewrite.

## Constraints
- Stack stays: React 19, react-router 7, Tailwind v4 (`web/src/styles.css` tokens), Vite. No new UI libraries.
- Existing API and data model unchanged except the admin stats endpoint.
- `npm test` and `npm run build` must pass at each step; each screen ships as its own commit.
- Works from 360px up; respects `safe-area-inset-*` and `prefers-reduced-motion`.

## Approaches considered
1. Restyle in place (patch mobile CSS onto desktop pages): fastest, but yields the same
   desktop-shrunk feel the owner is rejecting.
2. **Mobile-first rebuild on a new shared design system, screen by screen (chosen).** Most work,
   only option that produces a real app feel, keeps the web app as the single product.
3. Native rewrite: heavy, does not improve the web app people use. Rejected.

## Design decisions (owner delegated these; they are my calls and can be changed)
**Navigation.** Bottom tab bar: Videos · Flyers · Create (raised centre) · Styles · Me. Each tab
screen has a large title that collapses on scroll. Pickers, menus, "Me", confirmations open as
bottom sheets. Destructive actions name what they delete. Project screens hide the tab bar and show
a slim top bar (back, project name, step).

**Create flow (Plan).** Replace the 3-column wizard with one question per full screen: progress
line at top, question, answer controls, primary button fixed above the keyboard/safe area, back
via top-left arrow and swipe-friendly. Summary of answers is a sheet, not a side column.

**Studio / preview / render / export.** Preview first and full-width; edits ("make it faster",
"change the words") in a bottom composer; export as a bottom sheet with quality choice; render
progress is a full-screen state with clear recovery on failure.

**Look.** Dark "studio" base by default with the light theme kept (existing ThemeToggle).
Violet (`--color-danfo`) is the brand accent, indigo for videos, orange for flyers (existing
tokens). Typography: Geist, 3 sizes of title + body 16px; spacing on a 4/8 scale; elevation by
borders first, soft shadow second; radius larger on mobile cards than today's 0.4–0.85rem
(token change). Motion: short, purposeful transitions for sheets and screen changes, instant
under reduced motion.

**Screen order (each its own commit, in this order):**
1. Admin numbers fix (backend + admin cards) — small and independent
2. Design system + app frame (tokens, Screen, TopBar, LargeTitle, Sheet, TabBar, Button, Card, Skeleton)
3. Videos and Flyers libraries (Dashboard.jsx), Home
4. Create flow (NewProject, Plan)
5. Studio, Preview, Render, export/download
6. Styles, Pricing, Checkout, Auth, Landing, Me sheet
7. Admin screens (mobile layout)

## Admin numbers
Verified against the live database (Supabase project "Animora", 11 Dec 2026): 454 `users` rows,
449 are anonymous device accounts, only 57 have ever created a project, 5 created today (UTC), 13 in
7 days; payments, renders-done = 0. Findings:
- "People" counts devices that merely opened the app (a row is created on the first API call),
  one person on two devices counts twice, and cleared storage creates a new one.
- "Today" is a rolling 24h on UTC, not the calendar day in Nigeria.
- `safe()` in `server/routes/admin.js` swallows query errors and returns zeros, so failures look like data.

Decisions:
- Headline **Creators** = users with at least one project. Secondary **Visitors** = all device
  accounts. New today/week for both.
- "Today" and "this week" use Africa/Lagos calendar boundaries.
- Query failures show an explicit "couldn't load X" state, not 0.
- Excludes the local test user (`local@adflash.ng`).
- Money: before changing the display, check what unit `payments.amount` is written in
  (`server/routes/money.js`, `server/payments.js`); show naira correctly and compactly (₦1.2M).
- Compact number formatting everywhere (1.2k, 3.4M); no unbroken long digits.
- **Open:** the owner reported seeing "millions". The live database shows revenue 0, so this is
  unexplained. Need a screenshot of the dashboard to find the source (possibly a deployed build or
  a different database than the one inspected).

## What is left to the builder
- Exact component API, file layout, class names; breakpoints for the "phone column" on wide screens.
- Icon set (reuse existing `Icon` in Shell.jsx).
- Empty/loading/error states per screen, following the loaders/empty-states/errors UX rules.
- Test additions: extend `scripts/ui-walkthrough.js` to run at 390x844 and assert no horizontal
  overflow and tap targets >= 44px on key screens.

## Builder check (done by me reading as the builder)
Questions a builder would ask, and the answers:
- Does the tab bar exist already? Yes (BottomTabs in Shell.jsx); keep behaviour, restyle, add large titles.
- Do routes change? No, same routes; only screens are rewritten.
- Is the wide-screen phone column acceptable for admin too? Assumed yes until the desktop project (my call).
- Where are in-progress answers stored? Plan state is on the server project; builder must preserve it.
