# E19 — Polish: navigation, components, and a warm, consistent look

## Goal

The app works, but it looks and moves like a set of separate screens built one epic at a time. The owner wants a polished app. This epic gives it:

- **Clear navigation:** a tab bar with four places (Today, Lessons, Progress, Settings), and one header pattern for every other screen.
- **One component kit:** buttons, cards, list rows, badges, fields, dialogs and empty states that look and behave the same everywhere.
- **A warm, encouraging look:** one design-token system (colour, type, spacing, radius, elevation, motion), calm while singing and celebratory on a pass.
- **The open UI findings** from earlier epics, fixed as part of the above.

Nothing about lessons, scoring, audio or stored data changes. The same lessons, levels, steps and results are reached in fewer taps and look like one product.

## What you will review

- **Phone:** a tab bar at the bottom with Today, Lessons, Progress and Settings.
  - **Today** is short: your week ring, a big "Continue: Sol–mi" card, Today's practice, any reviews due, and Just for fun.
  - **Lessons** holds the full path. Units fold, so only the unit you're on is open.
- **Laptop:** the same four places as tabs across the top, with content in a comfortable centred column.
- **Every other screen** (a lesson, Today's practice, range setup, mic check, timing, import, competition) is a focused screen:
  - no tab bar;
  - a header with "‹ Back" on the left and the title in the middle;
  - while a lesson is running, its actions sit in a bar fixed at the bottom, so you never scroll to find them.
- **One look throughout:**
  - navy with one warm accent;
  - soft green for a hit and soft coral for a miss, never saturated red;
  - the same buttons, cards, badges and icons on every screen;
  - one type scale;
  - the pitch graph is dark in dark mode.
- **Small touches:**
  - a gentle celebration when you pass;
  - the page title in the browser tab names the screen;
  - each screen starts at the top, and Lessons remembers where you were;
  - a mistyped address shows a friendly "Not found" with a way back.

## Owner decisions (2026-12-02)

- **Navigation:** a bottom tab bar on the phone (top tabs on the laptop): Today, Lessons, Progress, Settings. Home becomes a short Today screen; the full lesson path moves to Lessons, with folding units.
- **Look:** warm and encouraging.
  - One warm accent beside the navy.
  - Softer greens and corals for hit and miss.
  - Rounded cards.
  - Gentle motion on success; calm while singing.

## Decisions made for the owner (change in `comms/E19/OWNER-NOTES.md` before the run if wanted)

- **Mic check moves under Settings** ("Your voice and microphone"). Today shows a one-line "Check your mic" prompt only until a mic check has passed.
- **Import a MIDI file moves to the end of Lessons**, as "Add a song from a MIDI file", next to My songs.
- **System font stack, no web font**, so the offline app stays small and loads instantly. Polish comes from the type scale, weights and tabular numbers.
- **Icons are a small set of inline SVGs** in the repo (`src/ui/components/Icon.tsx`). They replace the emoji (⚙ 🎤 📈 🥇). Medals stay as emoji on the leaderboard, where they are content, not chrome.
- **Switching tabs doesn't add browser history.** Back from a focused screen returns to the tab you came from.
- **The tab bar is hidden on focused screens**, so UR-22 (everything needed during a run is visible without scrolling) keeps all the space.

## Depends on

S12 (run order). It touches every screen. It builds on:
- the S07 tokens, header, primary-button rule and status badges;
- E14 Home path;
- E15 Today's practice;
- E17 Progress and week ring;
- E18 competition;
- S10–S12 note guide and lesson flow.

## Review findings this epic answers

From a full review at 1280 × 800 and 393 × 852, light and dark, with a seeded student (2026-12-01), plus open UI findings from earlier epics.

**Navigation**
- N1. Home is about 4,000 px tall on the phone: all 35 lessons in one list. The next lesson is easy to miss among 30 "Not started" rows.
- N2. Settings, Mic check and Progress are header buttons that stack in a column on the phone and push content down about 100 px (UI-E17-T1-03).
- N3. Headers differ by screen:
  - Lessons, Progress and Competition centre the title;
  - Mic check, Import and Calibrate put a large left-aligned title under the back button;
  - Range setup has no back link;
  - Today's practice has no header at all, only "Skip this part" and "Stop for today".
  - On the phone, the lesson title sits squeezed beside "‹ Lessons", and "No best yet" floats off-centre.
- N4. There is no catch-all route: an unknown address shows a blank page. The browser tab title never changes. Scroll position isn't managed between screens.
- N5. "Check the mic first" in the competition setup loses what was typed (UI-E18-T1-01).

**Look and consistency**
- L1. 19 production screens use the `.dev-page` scaffold class.
- L2. Colour:
  - about 25 raw hex colours outside the tokens, in 9 CSS files;
  - bright blue (`#2563eb`) for the beat dots, the current sequence chip and the sung key;
  - orange (`#f08a1c`) for the target key;
  - saturated red tiles for misses (UI-S07-T2-02);
  - bright green tiles in the competition.
  - None of these match the navy theme, and the same meaning doesn't always use the same colour (UR-24).
- L3. Type: about 25 different font sizes, from 8 px to 4 rem. The lesson screen stacks four centred lines of similar weight (level, help, starting note, instruction), so nothing leads the eye.
- L4. Links on Progress use the browser's default blue and underline.
- L5. Native controls are unstyled: radios, select and range slider in Settings; the key select in the competition.
- L6. The pitch graph stays white in dark mode (UI-S07-T2-03).
- L7. Empty states are inconsistent:
  - the patterns card repeats its heading (UI-E17-T1-01);
  - the empty card has no padding (UI-E17-T1-02).

**Lesson screen and results**
- R1. On the laptop, after a We do run, "Sing along again" and "Next: You do" fall below the fold, and the result graph shows twice (UI-S11-T1-01).
- R2. The piano is about 350 px wide on the laptop while the graph takes the full width. UR-01 makes the piano the main visualization.
- R3. The note guide is 45–60 px tall on the laptop, so a small and a big miss look alike (UI-S10-T2-01).
- R4. Results say "Not yet" and "✓ New best!" side by side, and "0 of 2 notes hit · pass mark 80%" mixes a count and a percentage.
- R5. The "Missed notes" list repeats what the note chips could say.
- R6. "Focus next" can say "You kept going…" when both notes were 70 cents low: the tip doesn't name the miss (UR-14).
- R7. A retry's caption still says "Less help…" while the guide is on (UI-S12-T1-01). The retry line sits low on the phone (UI-S12-T1-02).
- R8. Results buttons wrap to two rows on the phone with no clear order.

**Competition**
- C1. The sing screen's piano is one octave, about 160 px wide, inside a wide column.
- C2. The result tiles are bright green or red, unlike the lessons.

## Scope

**In:**
- the app shell and navigation;
- the design tokens;
- the component kit;
- a restyle of every production screen;
- the findings above;
- a component showcase page;
- the checks in Tests.

**Out:**
- lesson content, scoring, tolerances, audio, pitch detection;
- stored data and its format;
- new features;
- onboarding beyond Today's empty state;
- illustrations or a mascot;
- a web font;
- the `#/dev/*` tools, which may keep their scaffold look;
- `planning/ui-requirements.md` (owner-only; propose changes under "For the owner").

## Specification

### A. Design tokens (`src/styles/tokens.css`, imported by `src/index.css`)

All colour, type, spacing, radius, elevation and motion values come from tokens. No raw hex, rgb or px font sizes in component or screen CSS, except inside the token file and SVG artwork that reads tokens through `currentColor` or CSS variables.

**A1. Colour roles.** Light and dark values for each.

The exact values are the coder's, within these rules:
- body text is at least 4.5:1;
- controls and meaningful graphics are at least 3:1 against what they sit on;
- check every pair with a script, and record the ratios in the epic notes.

| Role | Use | Direction |
|------|-----|-----------|
| `--bg`, `--surface`, `--surface-2` | Page, cards, raised or inset areas | Warm off-white page (not pure white) in light. Deep blue-grey in dark. |
| `--text`, `--muted`, `--faint` | Text levels | |
| `--border`, `--border-strong` | Card edges, control edges | Keep the S07 split. |
| `--primary`, `--on-primary` | Primary actions, active tab, current step | The existing navy family. |
| `--accent`, `--on-accent`, `--accent-soft` | Warm highlight: Next badge, streaks, celebration, the sung note | One warm hue (amber or coral). Not used for errors. |
| `--hit`, `--hit-soft` | Hit, passed, on the note | A softer green. Text on `--hit-soft` passes 4.5:1. |
| `--miss`, `--miss-soft` | Miss, off the note | A soft coral, not saturated red. Distinct from `--danger`. |
| `--danger` | Destructive actions only (Reset, Delete) | |
| `--target` | The note to sing: piano key, graph bar, guide line | Same colour on every screen. |
| `--sung` | Your voice: piano key, graph line, guide dot | Same colour everywhere, distinct from `--target` for colour-blind users (check deuteranopia and protanopia). |
| `--focus` | Focus ring | |

- Remove `--theme` / `--on-theme`, or alias them to `--primary` / `--on-primary` during the move and then remove them.
- A `:root[data-theme="light"|"dark"]` override is **not** in scope. The app follows the system setting, as now.

**A2. Type scale.** Six steps, with `rem` and line heights:
- `--text-xs` (labels, captions);
- `--text-sm`;
- `--text-md` (body);
- `--text-lg` (card titles);
- `--text-xl` (screen titles);
- `--text-2xl` (hero numbers: score, percentage, current note).

Also:
- `--text-display`, for the note name during a run, readable at arm's length (UR-06).
- Weights 400, 600 and 700 only.
- `font-variant-numeric: tabular-nums` on scores, times and counters.

**A3. Spacing:** `--space-1` to `--space-8` on a 4 px base (4, 8, 12, 16, 24, 32, 48, 64). Screens use a 16 px side gutter on the phone.

**A4. Radius and elevation:** `--radius-sm` (controls), `--radius-md` (cards) and `--radius-lg` (sheets, dialogs); two shadows, `--shadow-1` and `--shadow-2`. In dark mode, elevation is a lighter surface, not a shadow.

**A5. Motion:**
- `--dur-fast` (120 ms), `--dur-med` (200 ms), `--dur-slow` (400 ms) and one easing.
- Everything collapses to no motion under `prefers-reduced-motion: reduce`.
- No motion during a run except the live guide dot, the beat indicator and the graph.

### B. Component kit (`src/ui/components/kit/`)

Each component is used wherever its pattern appears. The old ad-hoc markup it replaces is removed, keeping existing `data-testid`s on the same meaning.

| Component | Notes |
|-----------|-------|
| `Button` | Variants: primary, secondary, ghost, danger. Sizes: md (48 px) and lg (56 px, hero actions). Optional leading icon. A disabled state that still reads. The S07 rule stays: one primary per screen state. |
| `IconButton` | 44 × 44 minimum, with an accessible name. |
| `Card` | Padding from tokens, optional title row, optional "›" link behaviour as a whole-card link. |
| `ListRow` | A lesson row: title, sub-line, trailing badge or chevron. The whole row is the tap target. |
| `Badge` | Status badges: passed, in progress with level, review due, not started, unavailable, next. Icon + word, never colour alone (UR-24). Replaces the S07 badge markup. |
| `ProgressRing` | Week ring and any ring progress. Animated fill on change (reduced motion: none). |
| `ProgressBar` | Thin bar with a label. |
| `SegmentedControl` | The I do / We do / You do steps, with done ticks. |
| `Stepper` | − value +, used for the competitor count. |
| `TextField`, `Select`, `RadioGroup`, `Slider` | Styled to the tokens, with visible labels, 44 px targets and a focus ring. Native elements underneath for accessibility. |
| `Dialog` | Replaces `window.confirm` and the competition's leave confirmation: title, text, two buttons, focus trapped, Esc closes. |
| `Toast` | Short confirmations ("Progress exported"), with `aria-live`. |
| `EmptyState` | Icon, one line, an optional action. Fixes UI-E17-T1-01 and -02. |
| `ScreenHeader` | See C3. |
| `ActionBar` | A bar fixed at the bottom of focused screens for the current actions. It respects the safe area. |
| `Icon` | Inline SVGs, `currentColor`, about 14 icons: home, lessons, progress, settings, back, chevron, mic, play, stop, replay, check, cross, lock, info. |

**Showcase:** add `#/dev/ui` that renders every kit component in each state, so reviewers can check the kit in light and dark. It isn't linked from the app.

### C. App shell and navigation (`src/app/`)

**C1. Places.**

| Tab | Route | Content |
|-----|-------|---------|
| Today | `#/` | See D1. |
| Lessons | `#/lessons` | See D2. |
| Progress | `#/progress` | E17's Progress, restyled. |
| Settings | `#/settings` | See D5. |

**C2. Tab bar.**
- **Phone (below 720 px):** fixed at the bottom. Icon + label for each tab, 56 px tall plus the safe-area inset. The active tab uses `--primary` and a filled icon.
- **Laptop:** a top bar with the app name on the left and the four tabs as links. The content column is at most 720 px wide, centred, with the same gutters on every tab screen.
- Tabs use `aria-current="page"` and are a `nav` landmark.
- Switching tabs uses `replace` (no history build-up).
- Today's tab shows a small accent dot when reviews are due.

**C3. Focused screens.** Every non-tab screen:
- `#/lesson/:id`;
- `#/practice`;
- `#/range`;
- `#/mic-check`;
- `#/settings/calibrate`;
- `#/import`;
- `#/fun/competition`.

On each of them:
- No tab bar.
- One `ScreenHeader`: a back button on the left ("‹ Lessons", "‹ Today", "‹ Settings", naming where it goes), the title centred and truncated with an ellipsis, and an optional right slot.
- On the phone the title never sits beside the back button in a squeezed column: a long title moves to a second row under the bar.
- The lesson's best-accuracy line moves into the screen body.
- Back goes to the screen it came from when that is in history, otherwise to its parent tab.
- Today's practice gets a header ("Today's practice", with "Stop for today" in the right slot, confirming with a `Dialog`). Its parts show as a step line ("Part 1 of 3: Warm-up").
- Range setup gets a header with "‹ Today", or "‹ Settings" when opened from Settings.

**C4. Behaviour.**
- `document.title` is "<Screen> · Train Me To Sing" on every route.
- On a route change, scroll to the top and move focus to the screen's `h1` (visually unchanged).
- Lessons and Progress restore their scroll position when you come back to them in the same session.
- A catch-all route shows "Not found" with "Go to Today".
- Leaving a running lesson by any route still stops sound and the mic (UR-26). Keep the existing guards.
- The E18 "Check the mic first" link opens mic check and returns to the competition **with the setup kept** (N5). Store the setup in session memory (not `localStorage`), as E18 requires.

### D. Screens

**D1. Today (`#/`).** Top to bottom:
1. A greeting line and the week ring with "2 of 4 days this week" (`home-week-ring` kept).
2. **Continue** card: the recommended next lesson by name, its level badge, a one-line goal, and a large primary "Continue" (UR-20). When everything is passed, it is "Review" or "Free practice".
3. Today's practice card (the E15 contents, restyled), with its own primary only when Continue isn't shown, keeping one primary per screen. Otherwise a secondary "Start today's practice".
4. Reviews due (if any): a compact list of up to three rows.
5. Just for fun: the competition card (`home-fun-competition` kept).
6. "Check your mic" one-liner until a mic check has passed.

Also:
- **No range yet:** Today is a welcoming empty state: one sentence on what the app does, "Find my range" as the primary, and "Load a profile" as a secondary.
- The stage-by-stage path is not on Today. Keep existing Home `data-testid`s for anything that stays. Update specs that read lesson rows from Home to read them from Lessons.

**D2. Lessons (`#/lessons`).**
- Stages are sections with a progress bar and "3 of 19 passed".
- Units are collapsible:
  - the unit holding the Next lesson is open;
  - other units are closed, showing their name, "0 of 7 passed" and a mini progress bar;
  - open and closed state is kept for the session.
- Lesson rows use `ListRow` + `Badge` (UR-18, UR-19). Stage 2's "Calibrate timing first" note becomes an inline info row with a link, not a button in the middle of a sentence.
- At the end: My songs (imported lessons) and "Add a song from a MIDI file" (to `#/import`).

**D3. Lesson (`#/lesson/:id`).**

*Before the run:*
- **Intro:** a card with the goal, the tolerance line, the headphones reminder with an icon, and one primary Start in the action bar. Not a bare centred stack.
- **Steps:** a `SegmentedControl` under the header.

*During the run:*
- **One line leads.** The current instruction ("Sing along with the piano.") is the most prominent text, in `--text-lg` / 600.
- **Level, help and key** collapse into one compact chip row: "Learn · Full help · Starts on G#3". An info button explains the level.
- **Layout priority**, top to bottom: instruction, note guide (current note name at `--text-display`), piano, sequence strip, graph.
  - The piano is the main visualization (UR-01): on the laptop it uses the content width, up to 720 px, and at least 2 octaves when the range allows.
  - The graph is secondary, its height reduced to fit.
- **Note guide:** at least 90 px tall on the laptop (keeps S11), so a small and a big miss sit at visibly different heights (R3).
- **Colours:** the target key, graph bar and guide line use `--target`. The sung key, graph line and guide dot use `--sung`. The beat dots and current sequence chip use `--primary`, not raw blue.
- **Actions** (Play, Sing along, Start, Stop, Hear it again, Next, Back) live in the `ActionBar`: the primary on the right on the laptop and full width on the phone. They are always visible without scrolling at 1280 × 800 and 393 × 852 (R1, UR-11, UR-22). The duplicate result graph after We do is removed (R1).
- **Captions follow the help shown:** a Practise retry with the guide on (S12) says "Guide on for this try", not "Less help…" (R7). The retry line sits under the instruction, not near the bottom.

*Results:*
- **Verdict card first:**
  - "Passed" with a `--hit` tick, or "Not yet" with a neutral icon. Not red.
  - The score is one plain sentence: "1 of 2 notes hit. You need 2 of 2 to pass." Say it in notes when the pass mark comes from notes, otherwise in %.
  - Accuracy is a separate line: "Accuracy 33%".
  - A best appears as "Your best so far" under accuracy, not as a celebration beside "Not yet" (R4).
- **Note chips carry the reason:** "G#3 · A little low" on `--miss-soft` with ✗, and "✓ hit" on `--hit-soft`. The separate "Missed notes" list is removed when every reason is on a chip (R5, UR-12). Keep `missed-notes` as the chip group's test id.
- **Focus next:** when every scored note missed the same way (for example all low), the tip names it and says what to change. Use the E17 run-focus categories. Only fall back to "You kept going" when nothing is consistent (R6, UR-14). Left-aligned text, no centred bullets.
- **Actions** in the `ActionBar`, in a fixed order: the primary, then the secondary, then "Back to lessons" as a ghost button. On the phone they stack full-width in that order (R8).
- **Pass:**
  - a short celebration: the verdict tick draws in, and a light accent burst behind it for at most 600 ms;
  - a ring-fill on the week ring when this run made today an active day;
  - none under reduced motion.

**D4. Progress (`#/progress`).**
- Cards from the kit.
- Links become `Button` ghost or inline links in `--primary` without the browser default blue (L4).
- The trend chart gets a y-axis label (minutes and %), a legend using `--primary` and `--accent`, and readable dark-mode colours.
- Empty states use `EmptyState` (L7).

**D5. Settings (`#/settings`).** Grouped cards, in this order:
1. **Your voice and microphone:** range with "Redo range test", Mic check, Timing delay (styled slider + −10 / +10) and Calibrate timing.
2. **Profiles:** the E16 section, with a styled radio group.
3. **Your data:** Export and Import progress.
4. **Danger zone:** Reset progress (`danger` button, `Dialog` confirm).

**D6. Other focused screens.**
- Range setup, mic check, calibrate and import get the `ScreenHeader`, a card body and the action bar. No left-aligned oversized titles.
- Today's practice gets its header and step line (C3). Its warm-up glide uses the token colours.

**D7. Competition.**
- Kit components throughout: `Stepper`, `TextField`, `Select`.
- The hand-off screen uses a large `Card` with the name at `--text-2xl`.
- The sing screen's piano spans the content width, with at least the octave around the key (C1).
- The result tiles use `--hit-soft` / `--miss-soft` (C2).
- The leaderboard rows use `ListRow`, with the accuracy bar in `--accent`.

### E. Dark mode

- Every token has a dark value.
- The pitch graph, piano, guide and charts read the tokens, so they follow dark mode (L6).
- Check every screen in dark mode in Playwright screenshots.

## Tests

**Unit:**
- `contrast.test.ts`: computes the contrast of each token pair in A1 (light and dark) and fails below the stated minimums.
- `tokens.test.ts` or a lint script `npm run lint:css`:
  - fails on raw hex, `rgb(` or px `font-size` in any CSS under `src/ui/` or `src/index.css` outside `src/styles/tokens.css`;
  - the `#/dev/*` screens are exempt.
- Kit component tests:
  - `Dialog` traps focus and closes on Esc;
  - `Badge` renders an icon and a word for each status;
  - `Stepper` clamps.

**Playwright (1280 × 800 and 393 × 852, light and dark):**
- **Tabs:**
  - the tab bar is at the bottom on the phone and at the top on the laptop;
  - each tab opens its screen and sets `aria-current`;
  - switching tabs adds no history entries;
  - the tab bar is absent on every focused screen.
- **Today:**
  - Continue opens the recommended lesson in one tap (UR-20);
  - no lesson rows on Today;
  - the empty state with no range shows "Find my range".
- **Lessons:**
  - the Next lesson's unit is open and others closed;
  - toggling works;
  - an unavailable lesson says why (UR-19).
- **Focused screens:**
  - every one has a `ScreenHeader` back button that lands on the right tab;
  - the title doesn't overlap the back button at 393 px.
- **Lesson:**
  - at both sizes, during I do, We do and You do and on results, the action bar's buttons are inside the viewport without scrolling (UR-22, R1);
  - the piano is at least 600 px wide at 1280;
  - results show no separate missed-notes list when chips carry reasons;
  - a run with every note low (`sim=flat70`) gets a Focus tip naming low notes, not "You kept going".
- **Navigation behaviour:**
  - `document.title` per route;
  - focus lands on the `h1`;
  - an unknown route shows "Not found";
  - Lessons restores scroll;
  - competition setup survives a trip to mic check and back.
- **Accessibility:** add `@axe-core/playwright` (dev dependency). Run axe on every tab and focused screen at both sizes, in both schemes. Zero serious or critical violations.
- **Layout:**
  - no horizontal overflow on any route at 393 px (UR-21);
  - every interactive element is at least 44 × 44 at 393 px (UR-23), checked by script.
- **Screenshots:** save full-page screenshots of every screen (both sizes, both schemes) to `test-results/e19-screens/` for the UI reviewer. These are not pixel baselines.
- Keep existing `data-testid`s where the meaning stays. Update specs whose paths changed (Home → Lessons for lesson rows, mic check from Settings). All existing specs pass.

## For the owner (proposals only; agents don't edit `planning/ui-requirements.md`)

- UR-26 could read "Every screen has an obvious way back: the tab bar on main screens, a back button on focused screens."
- A new requirement could fix the colour meanings: target, sung, hit, miss and danger each have one colour, used everywhere.

## Review script

1. **Phone:** open the app. Today is short: week ring, a big Continue card, Today's practice, Just for fun. Tap Continue: the next lesson opens in one tap.
2. In the lesson, the instruction is the clearest line, the piano is large, and the actions sit in a bar at the bottom. Sing through I do, We do and You do without scrolling.
3. Miss on purpose. The results say "Not yet" calmly, each missed note says why on its chip, and the tip names what to change. Pass, and watch the short celebration.
4. Open the Lessons tab. Only your current unit is open. Open another unit, go into a lesson, come back: the list is where you left it.
5. Visit Progress and Settings from the tab bar. Settings is grouped. Reset asks in a proper dialog.
6. Switch the phone to dark mode: every screen, including the pitch graph, is readable.
7. **Laptop:** the same four tabs across the top, with a centred column. A lesson's piano spans the column, and the buttons are visible at 800 px high.
8. Type a wrong address after `#/`: a friendly "Not found" with "Go to Today".
