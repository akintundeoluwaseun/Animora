# Video engine: reliable, on-style, editable (design)

Status: approved by the owner on 2026-12-12 ("Ok" to the plan below). Owner could not say exactly when the best "first version" was made; treat it as the October premium engine until shown otherwise.

## Intent
A small-business owner picks a style, answers the questions, and gets a video that looks like that style, never dies on a blank "failed", and can be edited (format, style, colours, pace) without errors. Today: 30 of 66 recent videos fell back to the plain template after an "AI is having issues" popup, 29 projects never generated, the picked style is overridden by the business type, every video looks alike, edits fail, and two renders died with `window.__timeline was never defined` with the real page error hidden.

## Goals
1. **Never fail.** If the AI cannot finish, the built-in designer still delivers a video in the picked style. The "AI is having issues" popup becomes a quiet note ("Made with the built-in designer. Press Regenerate to try the AI again"). A render failure names its real cause in the logs and shows a plain reason plus Try again.
2. **Style is honoured.** The chosen style sets fonts, colours, background world and pacing. Business type only influences layout and content. Regenerate keeps the style and changes the arrangement.
3. **Better looks, less sameness.** Bring back the October "premium" engine as the default when it renders reliably (tested), Motion as fallback. Different structure per video, same style language.
4. **Edits work.** Changing style or format never needs the AI and never ends in "failed". Text edits use the AI when available and say plainly what they can do when it is not.

## Non-goals
Desktop layout. New styles. Payments. Replacing Gemini. Rewriting the planner/quiz questions (a separate pass).

## Anti-goals
No change that makes a video fail more often. No silent engine switch the owner cannot see in the admin. No changes to the render job protocol (`exportJob.js`, GitHub workflow inputs).

## Constraints
Free Gemini allowance is small: fewer AI calls per video, not more. Offline mode must keep working (tests run offline). Tests currently failing before this work: `test-birthday` (/proud of you/), `test-qa`.

## Approaches considered
- **A. Stabilise Motion only** (fix fallbacks, honour style). Lowest risk, but does not bring back the look the owner liked.
- **B. Premium as default again, Motion fallback, plus the reliability layer.** Brings back the look; needs premium proven reliable first. Chosen.
- **C. One new unified engine.** Cleanest long term; too large and risky now.

## Design (order of work)
1. **Diagnostics first:** the renderer throws page errors with `window.__timeline was never defined`; render job stores a short cause; admin shows engine used (`premium|motion|template`) and fallback reason counts.
2. **Fallback layer:** one `generate` wrapper tries engines in order and records `source` and `reason`; the user sees one calm note only when the AI was skipped.
3. **Style honoured:** style slug drives look (`LOOKS`); business only picks layout; test that every starter style yields its own font and background world.
4. **Premium default:** enable when its output passes the render test for all starter styles and aspects (9:16, 1:1, 4:5, 16:9); otherwise stay on Motion and say which blocked it.
5. **Edits:** `adjust` accepts a style change and a format change without the AI; edit box lists what works offline; failures return a reason, not "failed".
6. **Tests:** style-diversity test, fallback test (AI throws, video still made), adjust-style test, renderer error-message test. Fix `test-birthday` and `test-qa` or record why not.

## Left to the builder
Exact UI wording of the quiet note; which premium recipes are enabled; thresholds for the diversity test.
