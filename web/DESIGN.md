# pt-sap Web UI Design

## Context and goals

The Web UI must make a dense auto-battler readable without hiding rules. The
visual direction is a **dark card table with light physical cards**: the table
recedes into the background and every piece of game data sits on a paper card.

- Cards (team, shop, reward, battle, final lineup) are the only light surfaces.
- Panels, dialogs, the top bar and the battle arena are table surfaces.
- Nothing is hidden behind hover-only UI. The only hover/focus surface is the
  Perk glossary popover, which repeats text that is already on the card.
- No bitmaps, no illustrations, no sound. Decoration is CSS plus inline SVG
  vector icons and badges, which stay decorative and never replace a text
  label.

The earlier monochrome shadcn direction is superseded by this table/card
language; the tokens below are the current source of truth.

## Foundations

### Fonts

### Icons

- Inline SVG only, built in `app.js` from the `ICONS` table through `icon()`.
  No icon font, no bitmap, no emoji.
- Every icon is `aria-hidden`, `focusable="false"`, sized by its context class
  (`.stat-icon`, `.pill-icon`, `.coin-icon`, or the default `.icon`) and
  colored with `currentColor`.
- Icons are decoration. A text label always accompanies them, and an icon never
  becomes the only label of a destructive or purchase action. The move-left and
  move-right card buttons are the one icon-only case and carry an `aria-label`.

### Fonts

- UI text: `Inter Variable`, latin subset, woff2, self-hosted.
- Numbers, prices, tier pills, slot badges and battle narration:
  `JetBrains Mono Variable`, latin subset, woff2, self-hosted, with
  `font-variant-numeric: tabular-nums`.
- CJK falls back to Noto Sans SC / Microsoft YaHei UI / PingFang SC. No CJK
  webfont is shipped.
- Files live in `web/fonts/` and are served from `/fonts/…`:
  `inter-latin-wght-normal.woff2`, `jetbrains-mono-latin-wght-normal.woff2`,
  `inter-LICENSE.txt`, `jetbrains-mono-LICENSE.txt`.
- Source: `@fontsource-variable/inter@5.3.1` and
  `@fontsource-variable/jetbrains-mono@5.3.1` from npm, latin `wght` subset.
  Both are SIL Open Font License 1.1. Keep the license files next to the fonts
  whenever `web/fonts/` is copied (Docker image, archive).
- `font-display: swap`, and both files are preloaded from `index.html`.

### Tokens

Table (dark):

- `--table: #070a0f`, `--table-raised: #131a23`, `--table-raised-2: #1c2531`,
  `--table-inset: #090d13`
- `--table-line: #242f3d`, `--table-line-strong: #3b495c`
- `--table-text: #eef2f7`, `--table-muted: #9ba9bb`

Paper (light):

- `--paper: #f8f3e7`, `--paper-2: #efe6d2`, `--paper-hover: #fdfbf5`
- `--paper-line: #d6c9ab`, `--paper-line-strong: #b5a585`
- `--card-rim: #17120c` is the dark outline that makes a card read as a
  physical object on the table.
- `--ink: #1b1812`, `--ink-body: #3b352b`, `--ink-muted: #6a6253`,
  `--ink-soft: #8d8474`

Semantic:

- Attack: `#a84d06` on `#fbe8cf`, line `#ebbf88`
- Health: `#b4232a` on `#fbdcdc`, line `#eda5a5`
- Gold: `#e0a100`, bright `#f6c443`, background `#fdefc4`, ink `#7a5200`.
  Gold is reserved for currency.
- Success `#2f9e5b`, warning `#d97706`, danger `#dc2626`, info `#2f6fd6`
- Focus ring `--ring: #4c8dff`

Tier bands. The tier number is always written next to the color:

| Tier | Band | Pill background | Pill ink |
| --- | --- | --- | --- |
| 1 | `#6b7684` | `#e6e8eb` | `#3f4853` |
| 2 | `#2f9e5b` | `#dff3e6` | `#1c6b3c` |
| 3 | `#2f7fd6` | `#dcebfa` | `#1d5aa6` |
| 4 | `#8b5cf6` | `#ebe4fd` | `#5b36c2` |
| 5 | `#e08a00` | `#fdeccd` | `#8f5500` |
| 6 | `#e04f4f` | `#fbe0e0` | `#a52a2a` |

Food cards use the gold band instead of a tier band.

Radius: `6px` small, `10px` medium, `12px` for cards, `14px` large. Cards
use `--shadow-card`: a 1px `--card-rim` ring, a 3px bottom edge, a soft drop
and a 1px inner top highlight, which together give the card thickness.

Type scale in px: 10, 11, 12, 13, 14 (body), 15, 16, 17, 18, 19, 20 (panel
headings), 22 (stat values, 17 in compact shop rows), 32 (dialog titles).

Spacing: 4px half steps on an 8px rhythm. Card padding 12–14px, panel padding
12–16px, grid gaps 6–16px.

## Components

### Top bar

- Shows turn, wins, lives, shop tier and the last result.
- Wins and lives repeat their number as pips: wins as bars, lives as heart
  icons. The number stays the signal; the pips are decoration and are hidden
  below `360px` so all five blocks fit without a horizontal scroll.
- New game and end turn remain visible without scrolling. Sticky on desktop.
- Above `1100px` the bar is one row. At `1100px` and below it becomes two rows:
  brand and actions on the first, stats on the second. One row cannot hold five
  or six stat blocks plus two buttons in that range.
- At `480px` and below the run-state pill is hidden; the run-end dialog and the
  stat blocks already carry that state.

### Notices and toasts

- Neutral banner: guidance and anything the player must act on.
- Red banner: errors. It stays until the next notice replaces it.
- Success feedback is a toast: fixed under the top bar, fades out after about
  2.6s, and re-triggers when the same message repeats.
- Level-up has its own banner above the layout plus a per-turn summary inside
  the team panel.

### Team cards

- Paper card with a 7px tier band on the top edge and an `N 阶` pill.
- Chinese name, English name, level and XP on one row, attack and health
  blocks, complete ability text, Perk pills and sell value.
- Attack and health are fixed-color blocks with a large monospace number. A
  battle bonus is a `+N` badge on the block, never a recolored number.
- `selected`: 2px focus-colored ring plus an `已选中` label.
- `merge-target`: 2px warning ring plus a `合并目标` label.
- The merge action only appears when a same-name teammate exists; otherwise the
  row is move left, move right and sell.
- Empty slots use a dashed border with the slot number and `空槽位`, and must
  never compete with real data.

### Shop cards

- Show price chip (gold), tier band and pill, frozen state (blue tint plus
  `已冻结` pill), generated food slots labeled `生成食物`, complete ability
  text and target type.
- Disabled purchases use 45% opacity and retain a readable label.
- Current gold sits in the shop heading next to the roll action. Buys, sales
  and rolls display a textual `+N 金` / `-N 金` change beside the gold chip.
- Shop cards must not collapse into one full-width card per row. Use two
  columns below `640px`, three columns from `640px` through the stacked-layout
  breakpoint, and auto-fit columns in the desktop shop panel.
- Keep complete ability text visible; compact spacing and type size rather than
  truncating game information.

### Reward cards

- Level-up choices reuse the shop card structure (tier band, stat blocks,
  complete ability) with a `选择奖励` action.
- The group header names the source pet, the level change and the reward tier.

### Perk glossary

- Perk tags and Perk names embedded in pet abilities are interactive terms.
- Food names embedded in abilities, such as Apple in Worm's description, are
  also interactive Food terms. Perks and Foods use distinct link treatments.
- Hover or keyboard focus shows a popover; click/tap pins the definition.
- The popover is a paper card with the name, kind and complete mechanical
  description. Mobile uses a full-width popover with an explicit close control.
- Every Perk term includes its name and complete mechanical description.
- Battle-card zoom/hit transforms must not dismiss a hovered Perk explanation;
  non-pinned explanations close only after real pointer movement leaves both
  the term and the popover.

### Battle theater

- Same palette as the main view: dark arena, paper battle cards.
- The arena is a felt board: a soft radial lift in the middle, an inset
  vignette, and a gold hairline with a `VS` medallion separating the two
  lineups.
- Shows both complete lineups, levels, stats, abilities and Perks.
- Every battle card shows its current 1-based battle position. Faints compact
  the surviving cards forward, and summons are inserted at the event-provided
  position rather than filling the first empty card.
- The attack line is a 2px gold line with an arrow head. It starts at the
  actor's card edge and stops at the target's card edge instead of crossing the
  cards.
- Attack event highlights the actor; damage event shakes the target and updates
  health. Damage and buff numbers float in their own layer above the cards
  (`.float-text`) so they never shift layout.
- Attack narration must not claim raw damage as final damage. Damage-reduction
  Perks display their mitigation result, including attacks reduced to zero.
- Faint, summon, buff and Perk events have distinct visible states.
- Playback provides play/pause, replay, speed and progress controls.
- The result banner identifies win/loss/draw and surviving counts.

### Run end

- A dedicated modal must appear when the tenth win or fifth loss is reached.
- Victory uses a distinct success treatment, WIN mark and red-ribbon notice when
  the final lineup contains a level-three pet.
- It shows the end reason, final turn, wins, lives, seed and final lineup.
- The final lineup reuses a read-only version of the complete team cards:
  five ordered slots, full abilities, stats, XP, Perk glossary terms and sell
  values. Missing pets remain visible as empty slots.
- Primary actions are “再来一局” and “重看最终战斗”.
- The final battle replay is labeled as the final battle before it ends.
- The dialog opens scrolled to the top: the primary action is focused with
  `preventScroll` so the title is never pushed above the fold.

## Layout and responsive rules

- Above `1100px`: two columns. Team and log on the left, shop on the right.
- At `1100px` and below: one column, ordered team, shop, log, and a two-row top
  bar. Panels stretch to the container width; they must never size themselves to
  their content.
- At `760px` and below: top bar in two rows, team row scrolls inside its panel
  (172px columns), shop in two columns, battle rows scroll inside the dialog
  (130px columns).
- Any grid track that wraps a scrollable row must be `minmax(0, 1fr)`, and the
  wrappers around that row need `min-width: 0`. Otherwise the row's minimum
  content width widens the page or the dialog.
- The page must never scroll horizontally at `320px`.
- `html:has(dialog[open])` locks page scrolling while a dialog is open. Dialogs
  scroll vertically inside themselves.

## Accessibility

- All controls are keyboard reachable and have a 2px visible focus ring.
- Color is never the sole signal: tier numbers, outcome text, event narration
  and card state labels accompany color changes.
- Motion respects `prefers-reduced-motion`.
- Empty states and disabled states use text in addition to styling.

## Content and tone

- Labels are short, concrete Chinese action phrases.
- Ability, food and Perk names are shown in Chinese; English names remain as a
  secondary source reference.
- Avoid ambiguous labels such as “确定” when “购买并合并” or “喂给已选宠物” is
  more specific.

## Anti-patterns

- Do not hide ability text behind hover-only UI.
- Do not use color alone to indicate tier, injured, buffed, selected, target or
  frozen state.
- Do not add bitmaps, illustrations, emoji or sound. Inline SVG is the only
  vector decoration allowed.
- Do not use gold for anything except currency. Primary buttons are paper white
  with dark ink.
- Do not squeeze the brand block to fit more stat blocks; use the second top
  bar row instead.
- Do not let a panel, dialog or grid track size itself to its content:
  `align-items: start` in a stacked column, or `auto` tracks around scrollable
  rows, both widen the page.
- Do not add glass, blur or neon effects to cards. A card may carry a paper
  gradient and a top highlight; the table may keep soft radial highlights.
- Do not use icons as the only label for destructive or purchase actions.
- Do not let an icon push a card label onto a second line. Stat labels are
  `white-space: nowrap` and sized so five team columns still fit at `1280px`.
- Do not remove frozen/generated slot state from the battle or shop view.
- Do not turn information the player must act on into a toast.

## QA checklist

- [x] Header controls work at desktop and mobile widths.
- [x] Inline SVG icons stay decorative and never replace a text label.
- [x] Every team card exposes stats, level/XP, ability and sell value.
- [x] Every shop card exposes price, state and complete localized effect.
- [x] Reward cards use the same structure as shop cards.
- [ ] Keyboard focus is visible on all buttons, cards and dialog controls.
- [x] Perk terms expose descriptions on hover and click/tap.
- [x] Gold is shown beside the shop and animates textual gain/loss feedback.
- [x] Refreshing the shop preserves the selected team pet.
- [ ] Disabled controls recover after a successful network request.
- [ ] Battle replay shows both teams before playback starts.
- [x] Fifth loss produces the run-end modal; the tenth win still needs a pass.
- [ ] Attack, damage, faint, summon and battle-end states are distinguishable.
- [ ] Playback can pause, resume, replay and change speed.
- [ ] Shop capacity matches tier and generated-slot rules.
- [x] Shop remains a compact multi-column grid at 390px, 600px and 760px.
- [x] Battle replay places summons at their actual 1-based battle position.
- [ ] `prefers-reduced-motion` reduces battle and spinner animation.
- [x] No horizontal page overflow at 320, 390, 480, 600, 760, 820, 1024 and
      1280px; team and battle rows scroll inside their own regions.
- [x] Battle and run-end dialogs do not scroll horizontally.
- [x] Perk popover stays inside the viewport at 390px and 1280px.

## Verification notes

- The server reads `web/` into memory at startup, so restart `npm run serve`
  after changing `styles.css`, `app.js` or `index.html`.
- Headless Chrome cannot render a window narrower than 512px. Use CDP
  `Emulation.setDeviceMetricsOverride` for 320px and 390px checks, and measure
  `document.documentElement.clientWidth` against `scrollWidth` before taking a
  screenshot.
