# Changelog

## Unreleased

### Rows that are moved

- `ListRow`: `handle`, a control at the row's start outside its link, and `lifted`, the row while it is moved. Without `handle` nothing changes.
- `Grip` (`@dimm-city/ui/game`, new): the handle that moves a row. Dragged, it moves the row; pressed, it opens the same moves as a `Menu` (to the top, up, down, to the bottom), for the keyboard and for anyone who does not drag.
- `Menu`: `align="start"` opens the list with its start on the trigger's start, for a trigger at a row's start. Without it nothing changes.

### The Portal's UX review

- `ConfirmDialog`: `alternateLabel` and `onalternate`, a second way to say yes, drawn as a secondary `Button` between Cancel and the confirming answer (the Portal's Cancel, Save and end, End without saving). Cancel keeps the focus on opening. Without `alternateLabel` nothing changes.
- `ToastRegion`, `Toast`: a toast lets presses through. Its words and box are no longer a target, so a press on them reaches the app under it (the Portal's board); only its dismiss and action buttons take presses. So the pointer pauses the timers only over a toast's buttons; focus in a toast pauses them as before.
- `Menu` (`@dimm-city/ui/game`, new): a button that opens a short list of actions, after the WAI-ARIA menu button pattern, for the Portal's phone toolbar: `label`, `items` (`{ label, onselect?, href?, icon?, disabled? }`), `glyph`. The list is a manual popover placed by CSS anchor positioning. A demo at `/game/menu`.
- `ToastRegion`, `ToastQueue`: a toast can carry an action, `push(message, { action: { label, onaction } })`: an outline `Button` between the text and the dismiss button, in the toast's live region, so its words are heard with the message. Pressing it calls `onaction`, then dismisses the toast; focus moves as a dismiss sends it. A toast still never takes focus. `ToastAction` is exported. Nothing changes for a toast without one (review M30).
- `ToastQueue`: a toast pushed with an `action` and no `timeout` stays until it is answered or dismissed (WCAG 2.2.1).
- `Button`: under the pointer, in `paper` (and `system` on a light device) and `print`, the fill is the look's ink with a white label (`--dc-button-fill-hover`, `--dc-button-alt-fill-hover`, `--dc-button-text-hover`, set again in those looks): the white fill vanished on a light card. The dark looks keep the white fill and black label, and `neon` sets them again so it holds inside a paper element. A test holds the hover fill at 3:1 against each look's page and raised surfaces (review Minor 5).
- `ConfirmDialog`: Cancel is the quiet `outline` Button (was the loud `secondary`), so the confirming answer, primary or the danger tone, carries the emphasis. design.md §5.1 names this as the one place an outline stands beside a primary (review Minor 13).
- `Dialog` (and so `ConfirmDialog`): the close button's name is `closeButtonLabel` alone ("Close"), no longer followed by the title ("Close Leave Session"), which collided with an answer's name for voice control. A consumer that found the button by "Close <title>" finds it by "Close" (review Minor 14).
- `Dialog`: on opening, focus goes to a control inside it marked `data-dcg-autofocus`, or else, as before, to the dialog itself (its title is read first). `ConfirmDialog` marks its Cancel, so a question opens with the focus on the safe answer, as the WAI-ARIA dialog pattern asks (review Minor 15).
- `Dialog`: `describedby`, the id of the words inside that describe it (`aria-describedby` on the `<dialog>`). `ConfirmDialog` passes its message, so with the focus on Cancel a screen reader still says the question.
- `Fold`: `open` is bindable. `bind:open` follows the reader's presses, so an app opens a fold the reader shut by setting it to true, with no false-then-true step. `open={value}` without `bind:` works as before.

### The Console's looks move into the kit (new opt-in stylesheets)

- `Fold` accepts `openChevron="up"`, `Readout` accepts `smallLinks` for linked facts, and `Plate` accepts `operatorBadge` to frame the operator label. All three options preserve the existing appearance when omitted.
- `@dimm-city/ui/game/base.css`: the bare elements of a game interface that is dark only (headings in the type roles, `a` in `--dc-link` and `--dc-link-hover`, `img`, border-box, the text-size and scrollbar settings), in the cascade layer `dcg-base`. A rule in no layer, so every piece, always wins over it.
- `@dimm-city/ui/game/console.css`: every look of the Console's frame (strip, Up, System, the menu as a bar and a rail, the Codex's decks, the screen's head and title, the small pieces `console-hint`, `console-votes`, `console-links`, `console-release-summary`), keyed on `data-dc="console-..."`. It holds looks only; the site keeps the layout. `test/console-css.test.ts` fails for a class selector, a layout property or an undocumented hook. The container names a frame's queries read are `console-strip` and `console-menu`.
- `stylelint.config.js`: both files follow the game's rules (type roles, the finish's tracking tokens, only known custom properties).

### Fixed

- `Plate` keeps paired actions the same height in its narrow layout when a label such as Download PDF wraps onto two lines.
- `Notice`: the rule for the links in its words (`a`, cyan) no longer reaches a kit piece that is a link: a link `Button` inside a `Notice` (the Console Hub's empty state) drew cyan words on its yellow face, because that rule outweighed the button's own colour. The rule now skips any `a[data-dc]`. A host page's own `a { color }` never reached the button (its colour is a class rule in no layer). A kit specimen and `e2e/notice-button.test.ts` hold both.

- `Dialog` (and so `ConfirmDialog`): closing no longer throws `Cannot read properties of null (reading 'close')` when the component is removed from the page during the fade-out (a parent that re-renders after the answer). It closes the native dialog only if the element is still there and open.

### The print look (new theme)

- `data-dc-theme="print"` (`tokens.css`): a fourth look beside `paper`, `neon` and `system`, the Dimm City books' own palette: white sheets (`#ffffff`) on a grey wall (`#c8c5bf`), ink `#1e1d1c`, deep magenta `#690045` titles and accent, blue `#14516e` headings and links, yellow `#ffd700` second fill. Light (`--dc-color-scheme: light`); every text role holds 4.5:1 on the wall and on the sheet. `system` never picks it.
- `game/theme.css`: the `print` block is paper's tokens again, except where white would land on white: `--dcg-surface-void` is the wall, a band on a sheet (`--dcg-surface-panel-raised`), a card's picture well and an entry or menu row under the pointer are pale concrete (`--dc-surface-sunken`), and a sheet casts a hard offset shadow (`--dcg-sheet-shadow`, the ink at 28%; transparent in every other look).

### The book's pieces (new game components, from the Gutterpress print plugin)

- `@dimm-city/ui/game`: `Sheet` (the surface the others stand on: a fill, an outline that follows a `clip-path` `shape`, a hard shadow in print; `fill`, `line`, `lineWidth`, `flat`); `Skill`, `Ability`, `ApChip`, `RollTheDie` (a skill card, its ability lines with their action-point chips, the die call); `SkillChain`, `SpecialtyIntro`, `SpecialtyCard`, `ClassTag` (a specialty's learning path, opening block, catalog card and tag); `Outcomes`, `RollTable` (the outcome ladder, a random table); `Callout` (nine kinds), `Definition` (`plain`, `lucid`, `surreal`), `Steps`; `StatBlock`, `StatStrip`, `GlanceTile`, `Entry` (six kinds), `EntryField`; `FactionCard` (four kinds), `ChoiceCard` (`flaw`, `ideal`, `dream`) and `Section` (eight kinds).
- Each takes the plugin's silhouette, band, rail and label, and reads its colours from the core roles, the hue palette and the specialty tokens, so it holds in night, `paper`, `neon`, `system` and `print`. Nothing of the page ports (no break rules, no `@page`, no print units). The plugin's "learning path" is `SkillChain` here, its "skill card" is `Skill`.
- `game/theme.css`: a token block for each piece (`--dcg-sheet-*`, `--dcg-band-*`, `--dcg-chain-*`, `--dcg-skill-*`, `--dcg-outcomes-*`, `--dcg-rolltable-*`, `--dcg-callout-*`, `--dcg-definition-*`, `--dcg-steps-strip-width`, `--dcg-stat-*`, `--dcg-entry-*`, `--dcg-card-*`, `--dcg-faction-*`, `--dcg-choice-*`, `--dcg-section-*`), and the hue palette: thirteen hues (`blue`, `cyan`, `magenta`, `violet`, `indigo`, `teal`, `green`, `lime`, `yellow`, `amber`, `orange`, `red`, `slate`), each `--dcg-hue-<hue>` (text, rail or frame colour, 4.5:1 or more on the panel and its raised band in every look), `-fill` and `-on` (a solid label and its type, 4.5:1 or more, the same in every look), with `--dcg-fill-ink` and `--dcg-on-fill-ink`.
- The screen kit (`/game/kit?group=book`, a new "Book" group): a specimen of every piece, in each look, held to the kit's checks (focus, 320px at 200% text with no word split, axe, forced colours, the finish).

### game/book.css: the pieces draw the plugin's own HTML (changed, breaking for anything keyed on the old classes)

- New entry, `@dimm-city/ui/game/book.css`: one stylesheet for the book's pieces and for the HTML the Gutterpress plugin (gp-dimm-city 1.10.7) writes when a site renders the authors' markdown with it (`md.use(gp)`, raw HTML off). Load it after `game/theme.css` (and `game/specialties.css`, `game/fonts.css` for the specialties' colours and faces). It needs no scope: its rules key on the plugin's classes, and the look follows `data-dc-theme` on an ancestor as every game piece does. Each piece imports it itself, so a site that uses only the pieces needs no import.
- Each piece now emits the plugin's DOM and has no style of its own: `Skill` is `div.dc-skill-card > .dc-card-tab (.dc-tab-title, .dc-tab-tier) + .dc-card-body > .dc-card-inner (p.dc-flavor, …, p.dc-kicker)`; `Ability` `div.dc-ability > span.dc-ap + p.dc-ability-text`; `ApChip` `span.dc-ap[.free|.variable|.reduced|.increased|.special]`; `RollTheDie` `strong.dc-roll-the-die`, and with `call` `p.dc-die-call > strong > span.dc-roll-the-die`; `SkillChain` `div.dc-learning-path.dc-path-block > div.dc-path-shell (h.dc-spray, div.dc-intro, ol.dc-stickers)`; `Callout` `div.dc-alert` with the plugin's kind classes (`dc-note`, `dc-note warning`, `dc-dm-note`, `dc-vibe-callout`, `dc-origin-callout`, `dc-location-callout`, `dc-visit-callout`, `dc-example-callout`, `dc-read-aloud-callout`) and `span.dc-alert-label`; `Outcomes` `div.dc-outcomes > h.dc-outcomes-label + div.dc-outcome-row.<kind>`; `RollTable` `div.dc-roll-table > div.dc-roll-table-caption + table`; `Steps` `ol.dc-steps`; `Definition` `div.dc-prose-panel.dc-definition-block[.dc-definition-lucid|-surreal] > dl`; `Section` `section.section.dc-section-panel[.dc-section-<kind>]`, a slate or a shard `section.dc-block.dc-<kind>` with `h.dc-block-title`; `StatBlock` `div.section.dc-section-panel.dc-npc-stat`; `StatStrip` `table.dc-stat-strip`; `GlanceTile` `dl.dc-at-a-glance-card`; `Entry` `div.dc-card.dc-entry.dc-<kind>`; `EntryField` `div.dc-field[.dc-field-specs|-effects|-side-effects] > span.dc-field-label + p`; `FactionCard` `article.dc-card.dc-faction.dc-faction-<kind>`; `ChoiceCard` `div.section.dc-section-panel.dc-section-choose.dc-flaws|ideals|dreams > article.dc-card > h.dc-card-heading + div.dc-card-body`; `SpecialtyIntro` `div.dc-specialty-intro`; `SpecialtyCard` `div.dc-specialty-card`; `ClassTag` `span.dc-classtag`. The props are the same.
- Breaking for a selector, a test or a style that reached into a piece: the `dcg-skill*`, `dcg-ap*`, `dcg-roll-the-die*`, `dcg-chain*`, `dcg-callout*`, `dcg-outcomes*`, `dcg-roll-table*`, `dcg-steps`, `dcg-definition*`, `dcg-section*`, `dcg-stat-block*`, `dcg-stat-strip*`, `dcg-glance*`, `dcg-entry*`, `dcg-entry-field*`, `dcg-faction-card*`, `dcg-choice-card*`, `dcg-intro*`, `dcg-speccard*` and `dcg-classtag*` classes are gone, and those pieces no longer hold a `Sheet` (`[data-dc="sheet"]`). Write instead: the piece's `data-dc` hook (unchanged: `[data-dc="skill"]`, `[data-dc="callout"]` …), or the plugin's class listed above (`.dcg-ap--free` is `.dc-ap.free`, `.dcg-callout--warning` is `.dc-alert.warning`, `.dcg-entry__cost` is `.dc-entry-cost`, `.dcg-section__label` is `.dc-section-label`). `Sheet` itself is unchanged and still exported.
- `SkillChain` takes `skills` (a snippet): the skill cards, set under the shell as the book sets them. A site that renders the plugin's HTML for a Link puts it there (or straight in the chain's body): `book.css` draws a raw `div.dc-skill-card` the same as `Skill`.
- What a reader is told changes in four places. `Outcomes` is a group named by its heading (`role="group"`) of the plugin's rows, no longer an `ol`. `StatStrip` is a one-row table (a label heading each value) where it was a `dl`, and draws nothing for no stats. The kind word of a `ChoiceCard` and of an `Entry` is drawn by CSS (`content`), as the plugin draws it, and `Entry`'s `label` is the attribute `data-kind-label`; browsers read generated content. The `ApChip`'s lamp and arrows are gone: its kind is its class and its name (`aria-label`), unchanged.
- Looks that move: an `Entry` and a Dream Master `Callout` clip their own box, so in print neither casts the sheet's shadow; a `Section`'s kicker word (`label`, Binding, Choose, Dream Master) is a stamp at the top end of the band.
- book.css also draws what only the plugin writes: a flavor line or a pull quote standing in the text (`> [!FLAVOR]`, `> [!PULLQUOTE]`), a lede (`@lede`), the unfolded ladder (`@ladder`: `div.dc-ladder > div.dc-rung.<tier> > h.dc-rung-title + div.dc-rung-body`), a block (`@block panel|slate|shard`), a procedure, a lightbox card (`@card lightbox`), a gear, augment or program card with no heading (a site that sets its own heading above it), and GitHub alerts inside any of them. It keys on no heading level: a site may set a card's title to its page's level.
- `game/specialties.css`: a specialty is also named by the plugin's class, `.dc-specialty.<name>` (`div.dc-specialty.augmerc`, from `@specialty augmerc`), beside `data-dc-specialty`.
- The internal `SpecialtyBand` is gone (it was not exported): the band is `book.css`'s, on the plugin's headings.
- The plugin's HTML in a `Reading` (a record's text on a site's screen) looks as it does outside one. `Reading`'s rules for the elements of its text (headings, paragraphs, lists, quotes, links, `strong`, code, a table's cells and heads) now weigh what an element selector weighs (the text's class sits in `:where`), so a rule of `book.css` (or any piece with a class of its own) wins where both set a property: a card's tab title keeps its face, a stat strip's heads keep their fill's colours (they were the text's muted grey on the strip's blue, 3.3:1). A site that overrode one of those `Reading` rules with a selector of its own keeps winning; one that relied on `Reading` beating its own bare element rules (`h3 { … }`, unlayered) now ties with them.
- `Outcomes` and the plugin's `.dc-outcomes`: a band's words stand beside its key while they have `--dcg-outcomes-words-min` (7rem, new token) of room, and go under the key otherwise (the key then runs across the band). A long word in a narrow card with large text no longer pushes the page sideways. The words of a band are a block, no longer a flex box.
- An `Entry` (and the plugin's `.dc-entry`): with large text in a narrow card its inset grows no further than a share of the card's width (7% and 10%), and never shrinks below its size at the usual text (`--dcg-entry-inset-least`, 16px; `-least-wide`, 24px; new tokens): the words keep their room. Nothing changes at the usual text.
- `Reading`: the scroll box of a table with a class of its own (a book's stat strip) draws no frame or padding of its own; it still scrolls.
- `finishOf` (`@dimm-city/ui/testing`), S2: a sheet of the book (`.dc-card`, `.dc-skill-card`, `.dc-alert`, `.dc-outcomes`, `.dc-field` and the rest of `book.css`'s sheets) standing in a surface is drawn whole: its box is measured on the surface's inset, its words are the book's own measures and are not held to the kit's inset.
- book.css on a phone with large text (under 20em, so 320px and 375px with the browser's text doubled): a word is broken only where it is wider than its line. The insets that grew with the text stop at a share of a narrow sheet's width and never go below their size at the usual text (a callout's, a lightbox card's, a faction's, a skill card's tab, an outcome ladder's; `--dcg-skill-tab-offset` is now 10px, its size at the usual text, at any text size). Under 20em a stat strip of one row stands each label over its value, a field's label (`EntryField`, `.dc-field-label`) and a faction's badge (`.dc-faction-kind`) take a line of their own, a roll table's roll column is 45% of it, and a bare table in an entry, a lightbox card or a section scrolls in its own box (a site's `scrollTables` box does it where there is one). At the usual text size nothing moves.
- A creature's stat lines written as two paragraphs after its flavour (`@npc-stat`, the plugin's `blockquote + p + p`) are both set in the mono tag face, as the plugin sets them; the second was body text.
- Fixtures: a faction with only `label="…"` and one with neither (each draws as the base faction card, the blue one, with its label as the badge or none), and a program whose cost line comes right after its name with an `X AP` chip.
- A lightbox card's title plate (`.dc-card-lightbox > .dc-card-heading`) is a grid of the name and the lit number: the name wraps at its words inside the plate (a word longer than the plate's line breaks) where it ran past the plate at 320px with the text doubled. The lit number (`.dc-lit-value`) takes no tracking (the plate's capitals' 0.1em made a second tracking of the text face, T5). Fixtures: `Body Tax: 2` and `Unfaltering Resolve: 2`.
- `Reading` takes `wide` (new prop): the book's cards that stand in the text itself (a direct child `.dc-skill-card`, `.dc-card`, `.dc-entry`, `.dc-npc-stat` or `.dc-faction`, the plugin's HTML or the pieces) take the reading's whole width up to `--dcg-reading-card-max` (new token, 40rem), and every other block of the text keeps the measure. Without it nothing changes. `/game/book#wide` shows it.
- `finishOf`, C4: the words in a book's sheet are measured on the sheet's own surface. A sheet whose line is its own paint and whose fill is a layer one line in (an `Entry`, the plugin's `.dc-entry`) is measured on that fill, where the check used to stop at the line's gradient and measure nothing; gradients that are only marks at a box's edges (a flavor line's quote mark, a rail, a `Reading` scroll box's edges: none repeats, each smaller than the box on one side) are passed over for the element's own colour. A screen that holds an entry, or a table in a `Reading`, may now get C4 reports it did not get before. The book's sheets on `/game/book` (each entry kind, each faction kind and a faction with only a label or none, both stat blocks, the three choice cards, a lightbox card) hold 4.5:1 in night at 375px and 1280px, and `e2e/book-reading.test.ts` proves each of their words is measured, an entry's kind badge (generated content) too.
- `/game/book#reading`: three fixtures (`reading`, a skill card with a long outcome ladder and a stat strip; `gear`; `lightbox`) in a `Panel`'s `Reading` with `scrollTables`, held by `e2e/book-reading.test.ts` (320px and 375px with the text doubled, the finish at 375px and 1280px, the strip's heads as outside a Reading).
- Drift guard: `test/plugin-html/*.md` and the HTML the plugin writes for each (`*.html`, refreshed with `npm run plugin-html -- <gp-dimm-city> <gutterpress> --write`, checked without `--write`); `test/book-css.test.ts` fails when the plugin writes a class book.css does not style (and is not listed with a reason), when book.css styles a class the plugin no longer writes, when a piece draws a class neither writes, or when book.css keys on a heading's level. `markdown-it` (14) is a dev dependency for that script only. The page `/game/book` shows the fixtures in any look (`?theme=print`, `?night=off`).

### game/specialties.css (new, opt-in)

- `@dimm-city/ui/game/specialties.css` (new entry, also the public file path `dist/game/specialties.css`): the ten specialties (`augmerc`, `proxy`, `streetwarden`, `gutterdruid`, `cybersurgeon`, `wirephreak`, `technosorcerer`, `etherlock`, `dualist`, `generalist`) as custom properties only, on `[data-dc-specialty]`. Import it after `game/theme.css`.
- The public tokens are `--dcg-spec-accent`, `-ink`, `-mid`, `-on-mid`, `-dark`, `-band`, `-on-band`, `-chip-fill`, `-chip-text`, `-chip-edge`, `-line`, the band's rule, tick, facet, rim and registration tokens, and the silhouettes (`-edge-*`, `-shell-shape`, `-title-shape`, `-tab-shape`, `-body-shape`). The ink and accent follow the look: `paper`, `print` and `system` on a light device take the `-light` value, night and `neon` the `-dark` one; the band and chip colours are the same in every look (4.5:1 or more for type on its fills and on the sheets).
- Without the file or without a specialty every `--dcg-spec-*` token is unset and each piece falls back to the core roles it names beside it (the near-black bar on a rectangle).

### compare-plugin (new, for keeping in step with the plugin)

- `npm run compare-plugin -- <path to a checkout of gp-dimm-city>` (`scripts/compare-plugin.mjs`): reports where the library has drifted from the Gutterpress plugin it was ported from. It compares the `print` look's primitives and the hue palette's fills with the plugin's palette, every specialty's values in `game/specialties.css` with the plugin's, and the plugin's catalogue (`components.yaml`) with `scripts/plugin-map.json`. It fails on a difference the map does not declare, on a plugin value that changed under a declared difference, and on a catalogue entry the map does not know.
- `scripts/plugin-map.json`: each of the plugin's 98 catalogue entries and what became of it (the pieces that draw it, with what they do not do yet; print only; or not ported), the token pairs compared, the four differences kept on purpose with their reasons, and the plugin version last reconciled (1.10.7). `test/plugin-map.test.ts` holds the map to the library, and each ported piece's `@component` comment names the plugin entries it draws.

### RowGroup (changed, visible only inside a specialty)

- `RowGroup` passes the specialty foreground through `--dcg-pip-on-band` so the `Pips` count and lit marks stay legible on the heading band. Counts outside the band retain their usual colours.
- `RowGroup`'s head takes the specialty's band and its type (`--dcg-spec-band`, `--dcg-spec-on-band`, the kicker and the meta too) inside `data-dc-specialty`; with none it is the panel's raised band as before.

### Spread and scrollTables (new, from the website's Console)

- `Spread` (`@dimm-city/ui/game`): how a screen's body uses its width: `fill`, `columns`, `split` (`beside`, `side`, `sticky`) and `read`. Tokens `--dcg-spread-list-width`, `--dcg-spread-column-width`, `--dcg-spread-read-width`, `--dcg-spread-sticky-top` (game/theme.css). Listed on `/game/kit`.
- `scrollTables(html)` (`@dimm-city/ui/game/scroll-tables`, plain TypeScript with no Svelte, so server code and tests import it): puts each table of rendered Markdown in the scroll box `Reading` draws, named by its columns, so `finishOf` S2 passes without the site writing the wrapper.

### Status colours (changed, visible)

- **The red is a red.** `--dc-palette-red` is `#ff485a` (was `#ff4500`, an orange-red). The old one shared the yellow's warmth and none of the magenta's or the cyan's blue, so beside the gold accent it read as a deeper orange, not as danger. The new one is the same lightness as the magenta and a little lighter than the old red, so `--dc-danger` reads better as text: 6.0:1 on the page (was 5.8), 5.2:1 on a raised surface (was 5.1), a black label on it 6.3:1 (was 6.1).
- Paper's red follows: `--dc-palette-paper-red` is `#ac1922`, a crimson (was `#ad2f00`, a rust that read brown on warm paper). 5.8:1 on paper (was 5.3), a white label on it 7.2:1 (was 6.6).
- `--dc-palette-green` is `#27fd65` (was `#00ff00`): a spring green as saturated as the magenta and no more; the pure green was the loudest colour on any page, louder than the accent. 14.5:1 on the page, as before. Paper's `--dc-palette-paper-green` takes the same hue, `#046b25` (was `#156b15`; 5.4:1, as before).
- Nothing else moves: the yellow, the magenta, the cyan, the greys and paper's purple and blue are as they were. `compare-core` reports the four values until the website takes them.

### Focus and opening motion (changed, visible)

- **`--dc-ease-enter` is quint out**, `cubic-bezier(0.22, 1, 0.36, 1)` (was cubic out, `0.33, 1, 0.68, 1`): quick off the mark, then a long settle. Everything that takes the token takes the new curve (a `Meter`'s fill and a `HudCell`'s bar too); `motion.ts` has the same value, and `--dcg-gamecard-ease-entry` is now this token (it had the same curve of its own).
- **What opens takes `--dc-dur-overlay` (300ms) and moves as well as fades; what shuts takes `--dc-dur-enter` (200ms).** They took 120 to 200ms and, the dialogs apart, only faded.
  - Focus marks: `--dc-focus-travel` is 10px (was 4px) and the settle takes `--dc-dur-overlay` (was `--dc-dur-enter`); the fade stays `--dc-dur-state`, so the marks are seen while they still move.
  - `Fold`: what it holds drops 8px into place as it fades in, and goes up 4px as it fades out; the chevron turns on the new curve.
  - `Combobox`: the list drops 8px into place as it fades in and goes up 4px as it fades out. It is one transition both ways now (`@starting-style`), so a list shut while it opens turns back from where it is; it went at once.
  - `Dialog` (and `ConfirmDialog`): it rises 16px as it opens (was 8px), and sinks 8px as it fades out over 200ms (it only faded, over 120ms).
  - `Overlay`: the panel rises 16px (was 8px) on the new curve, and shrinks to 96% (was 98%) over 200ms as it closes, easing in.
  - `Picker`: the caret turns over 300ms as the list opens and 200ms as it shuts, on the new curve (was 120ms).
- None of it runs under reduced motion.

### Polish pass (changed, visible)

- **Creaturepunk 1.100.** The face is re-spaced and kerned (`scripts/fit-creaturepunk.py`, which needs `fonttools`): each glyph's side bearings come from its own outline, the capitals keep their mean width, and 244 kerning pairs (a `GPOS` `kern` feature) close the holes round T, V, W, Y, A and L, so "ACTIONS", "DISTRICT" and "ALTERNATIVES" read as one word. The outlines are unchanged. Every title and heading moves a little; a title that starts with T, V or Y starts up to 2px nearer the text's edge at 44px. Run the script on any new export of the face.
- `--dc-text-label` is the body text's colour in every look (was the link's cyan, paper's blue and neon's cyan): a label and a link no longer look alike. A `Card`'s closing words (`cta`) take `--dc-link`.
- Paper (and `system` on a light device): a button's plate is the purple's own deep shade (`--dc-accent-plate`, `--dc-button-plate`: `#37043e`, was the yellow's `#7a6600`), and a disabled button is paper's line tone with muted ink (`--dc-button-disabled-fill`, `-text`; was a dark grey slab). Neon and `system` on a dark device set the brand's values again.
- `ButtonRow`: an outline button keeps the plate's room under it, so its face is as high as the faces beside it and on their line (it was stretched 5px taller).
- `Reading`: a table's box has the code block's inline padding, and the table is as wide as its box, so its words stand in from the box's edge and its rules run across it.
- `Field` (stacked): the error stands directly under the control's line, before the hint.
- `Pagination` `compact`: each arrow's mark stands at the row's end of its 44px target, on the edges of the list above it.
- `GameCard` (poster): the remove button has the kit's corner (`--dcg-radius`), not a circle.
- `Loading` directly in a `GameLayout` fills it, so the ring stands in the middle of the window.
- `finishOf` S2: the words of a table in its scroll box (`data-dc-scroll`) are measured from the box's edge, as a quotation's are.
- These core values now differ from the website's token file, which `npm run compare-core` reports until the website takes them.

### Icons (new; the buttons' mark tokens changed)

- `@dimm-city/ui/icons` (new entry): `Icon` and eleven icons as Svelte components (`Check`, `TriangleAlert`, `OctagonAlert`, `Info`, `X`, `ChevronDown`, `ChevronRight`, `ChevronLeft`, `ChevronsRight`, `ChevronsLeft`, `Ellipsis`). Each is a Lucide icon with its SVG copied in (no dependency; Lucide's licence ships in `icons/LICENSE.txt`). An icon takes the text's colour and size (`currentColor`, `1em`), a `size`, a `label` (then it is an image of that name; otherwise decoration), and a class, `style` or `data-*` on its `<svg>`, so a CSS rule where it stands sets its size, stroke and colour (`design.md` §5.4).
- Changed, visible: every drawn mark in the game components is one of these icons (tone marks in `Chip`, `HudCell`, `LinkTabs`, `ListRow`, `Notice`, `QuietLink`, `Slot`, `Table`, `ToastCard`; the cross in `Dialog`, `GameCard`, `ToastCard`; chevrons in `Dialog`, `GameCard`, `Slot`, `StaticPage`; `GameCard`'s menu dots). Shapes are Lucide's; sizes, colours and `data-dc-mark` are unchanged.
- Changed, breaking for a project that set them: the `Button`'s mark and the `Card`'s closing-words mark are the `ChevronsRight` / `ChevronsLeft` icons, not the characters `»` / `«`. Removed `--dc-button-mark`, `--dc-button-mark-back`, `--dc-link-mark`. New `--dc-button-mark-display` (`inline`; `none` hides the mark), `--dc-button-mark-width` (0.8em), `--dc-button-mark-stroke` (3). `--dcg-button-mark-none` is now `none` and is set on `--dc-button-mark-display`. A button keeps its width and height. These differ from the website's tokens in `compare-core`.
- `finishOf` S8: a row's mark that is an `<svg>` is measured whole, not by its first shape.
- `/game/kit`: the IconButton and ActionBar specimens draw their cross and chevrons with the icons.
- `/reference/icons` (new page): the whole set by name, an icon where it stands (its text's colour and size), at a size of its own, with a rule's own line, and with a name.

### Motion (new, visible)

- `IconButton`, `Pagination`'s arrows and `QuietLink` change colour under the pointer over `--dc-dur-state`, as the kit's rows do.
- `Fold`: a press turns the chevron to its new way and fades what the fold holds in, or out before it gives up its room (`::details-content`; a browser without it shuts the fold at once); a fold that is open from the start does not animate as the page loads.
- `Combobox`: the list fades in as it opens and out as it shuts, holding the options it showed while it fades (it took the new, shorter list at once).
- `Pips`: a count that changes fills and empties its pips over `--dc-dur-state`. `Table`: a ticked row takes its tint over the same duration.
- **Focus marks arrive from where the focus was**, in CSS alone (`focus.css`): after the control before (Tab) they settle down from above, after the one after (Shift+Tab) up from below, over `--dc-dur-enter`, fading in over `--dc-dur-state`. New token `--dc-focus-travel` (4px; `0px` keeps them in place); `--dc-focus-from` is set by `focus.css` on every host but the focused one while something has focus, and each such host holds an empty `::after` (and `::before`, with `data-dc-focus-backing`). A link's marks do not move. The first focus on a page arrives in place (`design.md` §3.4).
- **One scale** (changed, visible): a `Dialog` and an `Overlay` open over `--dc-dur-overlay` (300ms, the time that token names; they took `--dc-dur-enter`, 200ms) and close as before; `GameCard`'s `--dcg-gamecard-dur-enter`, `-dur-entry` and `-dur-hover` are the scale's `--dc-dur-enter`, `--dc-dur-overlay` and `--dc-dur-state` (were 250ms, 300ms and 150ms of their own); a linked `Card` changes over `--dc-dur-state` (was 150ms, written in the component); a `Loading`'s pulse is the new `--dcg-dur-pulse` (1.6s, as it was). `--dc-button-press-dur` (80ms) stays the button's own.
- A linked `Card` under the pointer or with the focus takes the new `--dc-card-hover`: the accent as before, and in paper and light `system`, where the bar and the title are the accent already and nothing showed, the link's colour.
- `ListRow`: a current or ticked row keeps its own tint under the pointer (the hover wash hid it until the pointer left), as a pressed `Chip` does.
- `GameCard`: a poster's badge goes under the meta line wherever the card has no room for both (it did only in a narrow window, and ran out of a narrow card in a wide one at large text); a repository's name is cut short as before.
- `Meter`: the fill slides in Chrome and Safari only. Firefox sets its bar's length in layout, where no transition reaches (said in the component).
- None of it runs under reduced motion.
- `/reference/animations` (new page): every animation the library ships, a component an entry, with what moves, what sets it off and the token it takes, beside a live specimen and the controls that set it off. Slow motion on that page plays every running animation at one fifth speed (a meter's fill, a range's track and a file field's button by their tokens), and the page says when reduced motion means nothing moves. The motion tokens are in one table, checked against the stylesheets by `e2e/animations.test.ts`.

### Reference site

- The home page shows the type roles, the space scale and the motion durations (a button plays them); the list of pages, which repeated the menu, is gone.
- The bar offers each page its looks (Brand, Paper, Neon and System on a core page; Night, Paper and Neon on a game page), where the look was a `?theme=` only the address knew; paper and neon follow the reader from page to page. The four game pages' own look links are gone.
- The menu lists the current page's sections under its name (its `h2`s; the Screen kit's 24 specimens), in the sidebar and the drawer, and a section opened from it stands clear of the bar.
- `/game/kit`: the specimens stand in seven groups by what they are for (Panels, Text and facts, Status, Lists and tables, Ways through, Actions and fields, A whole screen), each under the name it is imported by; the links above them show one group alone (`?group=`), and a change of look keeps the group. The address and each specimen's anchor are as they were; each specimen now sits in a wrapper, so `.kit__specimens > [id]` no longer finds them (`.kit__specimens .spec` does). The page's own Night, Paper and Neon links are gone: the bar has them.
- A tab's title is the page's name in the menu (`nav.ts`) where the page sets none, and the site has an icon.
- `/reference/containers`: a card's buttons are `Button` and `ButtonRow` (were grey stand-ins), so those cards differ from the website's page in `compare-reference`; a picture that is missing or still loading is a hatched plate with its words; a list of facts ends on its last line. On a phone the bar's Menu button and name stand clear of each other and of the bar's edges.

### Round 2 of the finish (changed, visible)

- `finishOf`: K1 decides coverage by hit-testing the centre of the overlap (a fixed or sticky box covers nothing the page scrolls under it); K2 holds a select to the text fields of its own form or panel, not to an input elsewhere on the page. `Panel`'s foot is hidden only when it draws nothing (no element and no words). The core and the website's look are unchanged.
- `Fold` `level` (2 to 6): the title is a heading of that level inside the summary, so a reader can jump between folds by heading; the look is the same. Without it the title is the span it was.
- Added `FieldRow` in `@dimm-city/ui/game` (`design.md` §5.2): a row of `Field`s with one action after them (a Find panel); the labels share a top, the controls a line and a height, each hint under its own control, the action level with the controls; it wraps into lines (the action last) and stacks on a phone. Token `--dcg-fieldrow-min`. A specimen on `/game/kit`. `Field` is unchanged elsewhere.
- Added `statesOf(page, { root })` to `@dimm-city/ui/testing` (rule C6: one hover and one pressed state). `finishOf` now also checks T5 (one tracking a face), S3 (a head that wraps where it fits, an empty tools place on a line of its own), S8 (a row's lead on its title's first line), S9 (a door's title on one line), C3 (a readout's facts divided one way) and C4 on a control's boundary (3:1); K1 counts only the part of a target no later target covers; it treats the content of a closed `details` as not drawn and reads oklab, oklch, lab, lch and `color()` colours; a blockquote's text starts no line for S2.
- **Changed (breaking, with aliases):** the eight tracking tokens `--dcg-type-dialog-title-tracking`, `-type-name-tracking`, `-type-panel-title-tracking`, `-type-tab-tracking`, `-gamecard-caps-tracking` (now `--dcg-tracking-caps`, 0.1em) and `--dcg-gamecard-meta-tracking`, `-type-mono-tracking`, `-type-mono-small-tracking` (now `--dcg-tracking-mono`, 0.12em) stay as deprecated aliases of the two and go in the next minor; the capitals' tracking was 0.06 to 0.1em and the mono's 0.06 to 0.15em, and each is now one value. `--dcg-gamecard-title-tracking` is unchanged.
- The tab face is 14px (was 12px), and pressed words (a link, a tab, a button) are at least 14px. The game body leading is 1.6 in the game theme (`night.css`); the core's 1.65 is unchanged. Pagination in the game theme draws its numbers in the game's mono face.
- `--dcg-door-min` is 14rem (was 9rem), so a door's title is on one line; `Doors` picks fewer columns. A site that set its own thresholds for `Doors` should drop them.
- The core `Field` select's end padding is 32px (was 36px, 20px in a narrow field), on the scale. `--dc-pick-border` (new, the core's border colour, so the website is unchanged) is the PickOne tile's line; in the game it is the strong border, 3:1 against its ground. `--dc-pick-padding-block` is 8px in the game.
- A `QuietLink` is its own 44px target high: its layout height is 44px, not its text's, so links stacked in a column keep a 44px pitch. `--dcg-quiet-link-trim` takes the extra back where a link stands alone against a surface's edge (a panel's foot does). `Panel`'s foot no longer has a special padding for a foot of links.
- A `Panel` head with an action wraps by its content, not at a width: title, count and action share one line while they fit, then the count stays by the title and the action goes under at the start. An empty `tools` place never takes a line of its own. Under 36rem, a head without an action keeps its count under its title.
- `Readout`: a fact has no minimum height and the first and last fact have no outer padding, so a readout ends on its last line (S6). `ListRow`, `Fold`, `Door` and `Slot` put their lead glyph and end mark beside the title's first line. One hover (the link colour at `--dcg-hover-tint`) and one press (`--dcg-press-tint`) across rows, doors, folds, tabs, chips and pickers, on `--dc-dur-state`, none with reduced motion; the core `Button` keeps its own.
- `ActionBar`: its inline padding is the narrow inset (`--dcg-inset-narrow`) under 15rem, as a panel's; a `QuietLink` first or last in the bar or its end group starts on the inset; under 30rem a `Picker` in `grow` takes the room that is left (its count cut with an ellipsis), so the builder's row (Back, Picker, Next, the main action) stays one row down to 320px.
- `Panel` head: one height. Every head whose title and action share a line is the head height (56px), with or without an action or a tool, the count beside the title or under it; the filled action's face has the same room over and under it, its plate hangs below inside the head's padding, and a tool's 44px target overhangs the line instead of making the head taller. Only a head whose action wraps to a line of its own (and a title that breaks over lines) is taller, with equal room over and under the face. **Markup:** the head's title, tools and count are now inside a `.dcg-panel__lead` wrapper, with `.dcg-panel__action` its sibling; a site that selected the head's children (`.dcg-panel__head > .dcg-panel__title`, `> .dcg-panel__meta`, `> .dcg-panel__tools`) must select inside `.dcg-panel__lead` instead.
- `Plate`: two actions and no primary share one line on a phone; with a primary (a filled button) it takes a line and the others share the next.
- `finishOf`: S3 compares the heights of every head that is not wrapped (the count under the title no longer exempts a head); S2 no longer exempts a bar's later groups or any lone box ending on the inset: a group packed to the end (justified to the end, or a flex item pushed by its auto margin) is measured by its end edge, so a stray in it and a box offset at its start still fail.
- `Panel` head, narrow: two shapes on one left edge. Title and action share a line with the count under the title when they fit; otherwise title, count under it, then the action on its own line starting on the inset. The count is never at the far right. A filled action's face is centred on the head's height (its plate hangs below); the head's height is unchanged. The markup gains a `.dcg-panel__lead` wrapper (title, tools, count); a site that styled `.dcg-panel__head` children should drop that.
- `Picker`: its count ("09 / 13") is never cut (no ellipsis; the picker is at least as wide as its count and caret). In an `ActionBar` with a picker the buttons give up their padding and then their mark before the count is cut. A bar's quiet link has no side padding and starts on the inset on whatever row it wraps to.
- `FieldRow`: a filled action's face is level with the field's top (the plate hangs below).
- `Doors` `columns="one"`: one door to a line at any width, no door taking two places; a site's own one-column stopgap for the Hub or Ops goes.
- `Reading`: a table whose cells carry `data-label` stacks under 24rem (a row a block, each cell its label over its value, on the text's edge) and never scrolls sideways; without `data-label` it scrolls in its box as before.
- `Plate`: the actions after the first share a line down to 16rem of the plate's width (was 20.5rem).
- `finishOf`: S2 measures a quotation's and a list's own edge on the inset (their words are left out), a kit List nested in a kit List from its own start edge, a group aligned to the end (a dialog's foot) by its end edge, and an `ActionBar`'s later groups (picker, end buttons) are not starts; K3 groups fields into a row only when they share a container (a side column is no row).

### Added

- `Chip` `onclick` (and `pressed`): a chip a press takes is a `button` (`type="button"`) in the chip's look, a whole target (`--dc-target-min`) high, with the focus marks and a hover tint, for suggestions under a field; `pressed` is `aria-pressed`, drawn chosen with its check. `pressed` without `onclick` is a type error. Without `onclick` a chip is the state it was, to the pixel. A specimen on `/game/kit`.
- `Slot` (a control) `none`: the value that means the slot holds nothing, `''` by default. A form that posts the slot's key for an empty slot (`left-eye:`) gives that key, and the slot is drawn empty (the dashed socket and the plus) instead of filled. A read slot takes none (a type error). Without it a slot is as it was.
- `Panel` `id`: its own element's id (the `section`, a region or not), an anchor a link can open, so a caller's wrapper `div` with the id can go. The title keeps its own id, so the panel's name is as it was. Without it a panel has no id, as before.
- `Button` `tone="danger"`: the answer that destroys, in the danger colour, as `ConfirmDialog` drew it (now through this prop), to the pixel. Without it a button is what it was.
- `Table` in `@dimm-city/ui/game` (`design.md` §5.2): the rows of a record kind in a real table that stacks under 40rem of its own width, each cell with its column's name; `selectable` gives a checkbox a row ("Choose <name>"), `refusals` a row's reason in a row of its own under it, which describes its checkbox; `plain` has nothing to choose. Token `--dcg-row-min-height-dense`. A specimen on `/game/kit`.
- `Table`: a cell's snippet is given its row (`Snippet<[row: TableRow]>`), so one snippet draws a column for every row (a person's roles by the row's `value`) instead of one snippet for each value. A snippet that takes nothing still is a cell, drawn as before.
- `Slot` `href`, read only: what the slot holds is a link to it (an aug or an item to its record), the thing's name the link's words, the slot's place plain text before it, the whole slot its target and its focus marks inside its edge, as a `ListRow`'s; its `data-*` go on the link (`data-sveltekit-reload`). A control takes none (a type error). Without it a slot is as it was.
- `Portrait` `size="whole"`: the picture at its own shape, not cut, no wider than its place and no taller than `--dcg-portrait-whole-max` (24rem), for the picture's own page and an upload's preview; none is the glyph at a Plate's size. `row` and `plate` are as they were.
- `Panel` `metaLive`: the meta is a polite status (`role="status"`), kept in the page while its words change, for a count that changes while the reader stays (a filter applied). Without it the meta is as it was.
- `Panel` `region={false}`: a panel that repeats many times on a screen is no landmark (an unnamed `section`), still titled by its heading. A region by default, as before.
- `Plate` `panel` (and `lit`, true by default, and `children`): the plate is its own `Panel`, one region named by its name heading, with no other title drawn or heard, and what follows it inside. `Panel` takes no `title` when it has `labelledby` (a type error otherwise): it then draws no title, and its head only for an index, a meta, tools or an action. Without them both are as they were.
- `Plate` `id`: its name heading's id, so the `Panel` round it is named by the plate's own heading (`labelledby`), with no hidden copy of the name. Without it the plate is as it was.
- `Panel`: a lit panel says so with `data-dc-lit` beside `data-dc="panel"` (present only when lit), so a caller finds it without the `dcg-panel--lit` class. Nothing is drawn differently.
- `QuietLink` as a button takes `form`, as `Button` and `Field` do; a link takes none (a type error).
- `Button` and `Field` take `form`: the id of the form a control belongs to when it stands outside it. Without it both are what they were.
- `Hud` tokens `--dcg-hud-frame-line` and `--dcg-hud-frame-width`: the frame's line and its width, which a screen sets to give the row a line of its own; unset, the Hud reads the game frame's gradient and the Dialog's border where it stands. Nothing is drawn differently.
- `PickOne` `hint`: one line under the tiles about the whole choice, which describes the group (`aria-describedby`). A label's word longer than its tile now breaks inside it, and only then.
- `Doors` and `Door` in `@dimm-city/ui/game` (`design.md` §5.2): a section's destinations as a grid of links, each with its name, its counts (`meta`, each a line), a sentence (`says`), its glyph and a chevron; a group under a name (`label`). Token `--dcg-door-min`. A specimen on `/game/kit`.
- `Plate` in `@dimm-city/ui/game` (`design.md` §5.2): the head of a record's screen, its picture, its name as the heading with whose it is, a line, chips or an operator's words, and its actions in one line, then two, then one as it narrows. A specimen on `/game/kit`.
- `LinkTabs` in `@dimm-city/ui/game` (`design.md` §5.2): a row of links, one of them current, which wraps and never scrolls; `upright`, numbered steps with their states (done, error, warning, changed) in marks and words, in groups. A specimen on `/game/kit`.
- `Slot` and `Slots` in `@dimm-city/ui/game` (`design.md` §5.2): a socket that holds one thing or nothing, read (an entry of a list, its label, value and facts apart) or a control (a `select` whose options say their label and facts, the chosen one's facts again under it, `error`); `Slots` lays them out as lines, a body read (`body`) or a body chosen (`controls`). Tokens `--dcg-slot-min-height`, `-index-width`, `-key`, `-line` and `-empty-line`. A specimen on `/game/kit`.
- `Pips` in `@dimm-city/ui/game` (`design.md` §5.2): a small count, a pip for each of `max` with the first `value` lit, the pips past the budget hatched after a gap (`tone="warning"`), groups after a gap (`first`), always beside the count in words. Tokens `--dcg-pip-size`, `-gap`, `-shape` and `-off`. A specimen on `/game/kit`.
- `Portrait` in `@dimm-city/ui/game` (`design.md` §5.2): a character's picture in a square, or the citizen glyph in a dashed one; a row's lead or a Plate's (`size`). Tokens `--dcg-portrait-size` and `-size-plate`. A specimen on `/game/kit`.
- `Fold` in `@dimm-city/ui/game` (`design.md` §5.2): a part of a panel that opens and shuts, a `details` whose `summary` is a row with a glyph for each way (`title`, `meta`, `open`, `flush`, `lead`), or an empty slot (`empty`: the slots the catalog has nothing for, folded into one). A specimen on `/game/kit`, and its keyboard in `e2e/kit-fold.test.ts`.
- `RowGroup` in `@dimm-city/ui/game` (`design.md` §5.2): rows that are one group under a head with their count, a `fieldset` whose `legend` is the head, or read only (`level`) a heading over them; a `kicker` over the name. A specimen on `/game/kit`.
- `IconButton` in `@dimm-city/ui/game` (`design.md` §5.2): a control that is a glyph alone, a 44px square named by `label`, a link (`href`) or a button (`type`); `none` keeps an arrow that leads nowhere in its place as a quiet mark with words for a screen reader. A specimen on `/game/kit`. It takes an attachment (`{@attach}`), as `Button` does.
- `QuietLink` in `@dimm-city/ui/game` (`design.md` §5.2): a link that stands alone, or a form's quiet button (`type`, `name`, `value`), in the link's colour, a whole target high; `tone="danger"` with the octagon, `out` with the out mark and its words, a `glyph` (an app's Icon) before its words. A specimen on `/game/kit`, with a selection's `ActionBar`. It takes an attachment (`{@attach}`), as `Button` does.
- `ActionBar` in `@dimm-city/ui/game` (`design.md` §5.2): the row of a form's buttons or a selection's (`bulk`), with `start`, `grow` and `end` snippets; it works out `--dcg-actionbar-foot`, the frame's offset for it: 0 where its one row (`--dcg-actionbar-needs`, a `bulk` bar's `-needs-bulk`, or `needs`) fits the window less what the frame takes beside it (`--dcg-actionbar-beside`), far below it where not, so a bar that would wrap is in the flow. Under 15rem its buttons draw no mark. Tokens `--dcg-menu-bar-height`, `--dcg-actionbar-needs`, `-needs-steps`, `-needs-bulk`, `--dcg-window`, `--dcg-far` and `--dcg-actionbar-beside`, and `--dcg-actionbar-foot` declared as the bar works it out. A specimen on `/game/kit`.
- `Notice` in `@dimm-city/ui/game` (`design.md` §5.2): news in a panel, a line with its tone's mark and edge (`info`, `success`, `warning`, `danger`), or a `block` with a `title` that fills an empty panel, with words alone (its button stands in the panel's head, Panel's `action`); a `mark` snippet, and a `role` the caller gives (`status`, `alert`). A specimen on `/game/kit`.
- `List` and `ListRow` in `@dimm-city/ui/game` (`design.md` §5.2): the rows of a list. A row is a link (`href`; `current` with its bar, tint and diamond; `out` with the out mark and its words), a checkbox you choose (`name`, `value`, `checked`, `onchange`, named by its title and meta and described by what it `says`), a still row or a `locked` one (a checkbox row a rule keeps still posts its value when checked); `meta`, `line`, `says`, a `tone` (`warning`, `refused`) with its own mark, and `lead` and `trail` snippets. A `List` with `columns` sets its rows side by side where two fit (`field`: each a form's field wide; `wide`: a line of text wide), every row keeping its line. Tokens `--dcg-row-min-height`, `-padding-inline` and `--dcg-field-min`. A specimen on `/game/kit`, with a compact `Pagination` in its foot, and the keyboard in `e2e/kit-list.test.ts`.
- `Readout` in `@dimm-city/ui/game` (`design.md` §5.2): facts as keys and values, `items` of `{ term, value, href? }`; a value is a text, a link a whole target high, or a snippet the game draws. A specimen on `/game/kit`.
- `Chip` in `@dimm-city/ui/game` (`design.md` §5.2): a state in a word or two (YOURS, SHARED, DRAFT), `label` and `tone` (`info`, `chosen`, `warning`, `danger`, `draft`); the three tones that matter draw a mark of their own, so a state is not colour alone. Tokens `--dcg-chip-padding` and `-mark-stroke`. A specimen on `/game/kit`.
- `Reading` in `@dimm-city/ui/game` (`design.md` §5.2): long text inside a game's screen, from its children: the body face at the measure, the opening in the lead's face, headings in the panel title's face. A wide table scrolls in its own box (`[data-dc-scroll]`, as the site's `Prose`), a keyboard stop while it has something to scroll, as are a code block and a bare table, followed as the text changes. Tokens `--dcg-reading-scroll-cover` and `-edge`. A specimen on `/game/kit`, and its keyboard in `e2e/kit-reading.test.ts`.
- `Name` in `@dimm-city/ui/game` (`design.md` §5.2): a name someone typed as a heading of `level` (1 to 4), in the label face, with a `kicker` written inside the heading before it and an `id` for a `Panel`'s `labelledby`; it can take the focus. A specimen on `/game/kit`.
- `Panel` in `@dimm-city/ui/game` (`design.md` §5.2), the first piece of the screen kit: a titled surface, a `section` named by its title (a heading of `level`, 2 by default; a `Name` inside names it instead through `labelledby`). A head band with an `index`, the title, a `tools` place right after it (drawn whenever the snippet is given, empty or not, so a link that arrives later moves nothing; a `QuietLink` in it is its glyph alone where the place has under 9rem), a `meta` line and an `action` at its end; under 15rem a button in it has no mark, the body (`flush` for rows that run to the edges), a `foot` pinned to its end. `lit` wears the game frame, drawn behind the content so nothing inside is clipped. Tokens `--dcg-panel-*`, `--dcg-stagger`, `--dcg-button-mark-none` and `--dcg-here`. A demo at `/game/kit`, the screen kit's showcase, which the kit's later pieces join.
- `Pagination` `compact` (`design.md` §5.1): the form for a list in a panel, as the game screen kit draws it. "Page 2 / 7" (the code face, tabular figures) between two 44px arrow links named by `previous` and `next`; at an end of the list the arrow there is a quiet mark and no control, a span with words for a screen reader alone (`noPrevious`, "No page before this one"; `noNext`, "No page after this one"), so nothing leads nowhere; under 15rem the status takes a line. The default form is unchanged to the pixel. A demo at `/reference/pagination#compact`.
- `game/night.css` (`@dimm-city/ui/game/night.css`, `design.md` §1 and §5.2): opt-in, the core's four surface roles mapped to the screen kit's night (`--dcg-surface-void`, `-panel-raised`, `-panel`, and `--dcg-night-sunken` for the well) and the danger plate, so a dark-only game interface (the Console) gets the library's controls on its panels without declaring a core token. `var()` values only; a test keeps it so. It applies only on a root with no look of its own, so paper on the root is paper; the kit page has it, or not (`?night=off`). The screen kit's shared tokens in `game/theme.css`: its surfaces (`--dcg-surface-*`, `--dcg-line`, the void's still grid), its type roles (`--dcg-type-screen-title`, `-strip-title`, `-name`, `-panel-title`, `-value`, `-tab`, `-logo`, `-stat`), its marks (`--dcg-mark-*`, `--dcg-icon-*`, `--dcg-tone-mark-size`) and tints; paper and light `system` declare the surfaces again.
- `Field` `maxBytes` (`design.md` §5.1): the largest file a file field takes, in bytes, with no default. A larger file is refused as it is chosen: "The file is over 10 MB. Choose a smaller one." (the limit in MB, KB or bytes) is the field's error, wired as the others are (`aria-invalid`, `aria-describedby`, `role="alert"`), and its custom validity, so the browser does not send the form and puts the keyboard in the field. A file that fits clears it. Without `maxBytes` any size is taken; without scripts nothing is checked, and the server's check answers. The demo's "Character picture" takes 10 MB; for the Console's character picture on the site, whose page sets the limit once for the field and its action.
- `Field` `type="file"` and `accept` (`design.md` §5.1): the browser's file field, which takes a file chosen or dropped on it, in a text input's box, with the field's label, hint, error, focus marks and 44px target. Its button has the secondary `Button`'s look (the fill, the label face, the stencil line, the cut corners and the white hover; a dashed box and the disabled fill when disabled; the system's colours and the Button's line in forced colours). A branch of its own with no `value` binding (a page cannot set a file field's value): `oninput` and `onchange` give the browser's value (the file's name), and a plain form posts the file. A demo at `/reference/forms#field`; for the Console's character picture on the site.
- `Combobox` in the shared entry (`design.md` §5.1): a text field that offers suggestions and takes the visitor's own words. `label`, `name`, `value` (bindable), `options`, `keyOf` (a text's key: trimmed and in lower case by default), `hint`, `error`, `maxlength`, `required` and `id`. On the server, and without JavaScript, it is `Field`'s labelled text input, so a form sends what was typed; once the scripts run it is the WAI-ARIA editable combobox with list autocomplete: typing shows the options whose key holds the typed text's key, Down and Up move, Alt+Down opens the list, Enter takes the highlighted option (and does not send the form), Escape and leaving the field close the list, a click or a tap takes an option, and Enter with nothing highlighted sends the form. A polite line under the field says "From the list." or "Your own words.". The list hangs from the field's lower edge over what follows, so nothing moves when it opens or closes, its options 44px targets that wrap, and scrolls inside `--dc-combobox-list-max`; tokens `--dc-combobox-list-max`, `--dc-combobox-edge`, `--dc-combobox-tint` and `--dc-combobox-layer`. Fits 320px at 200% text. A demo at `/reference/combobox`; for the Console's character form on the site (species, origins, Ideal, Flaw, Drive, Vibe), and later its editors and search.
- `Button` `variant="outline"` (`design.md` §5.1): the quiet action of a tool panel over a canvas. A 1px line and the label in the look's link colour, no fill, no plate, no cut and no stencil line; the Button's own label face, mark, hover, focus marks and target; a dashed line when disabled; a 1px system-colour line in forced colours. A demo at `/reference/actions#outline`; for the Portal's dice and fog panels.
- `GameCard` in `@dimm-city/ui/game`: the Solo RPG's home card (poster) and Story Library card (entry), with `--dcg-gamecard-*` tokens.
- `Pagination` in the shared entry (`design.md` §5.1): the way from one page of a long list to the next, as links, so the list's page is in the address and works without JavaScript. `page`, `pages`, `href` (a page's number to its address), and the words (`label`, `previous`, `next`, `status`). A `nav` with "Page 2 of 7" and two secondary `Button`s; the link at an end of the list stays, disabled; a list of one page draws nothing. No breakpoint and no tokens of its own; fits 320px at 200% text. A demo at `/reference/pagination`; replaces the Console's `Pagination` (its page numbers and page-size choice are not carried over).
- `DiceThemePicker` in `@dimm-city/ui/game` (`design.md` §5.2): choose how the dice look from a small picture of a die per theme. `PickOne` with a picture in each tile (`themes` of `{ key, name, preview? }`, `value` bindable, `onchange`, `legend`), so the arrow keys, focus marks and the chosen tile's bar and check are `PickOne`'s; a theme without a `preview` shows a d20 outline; the picture is decorative and hidden in forced colours. `PickOne` gains an optional `preview` snippet. Tokens `--dcg-dice-tile-min` and `--dcg-dice-preview-size`. A demo at `/game/dice`; replaces the Solo RPG's `DiceThemePicker` tiles (its `Dialog`, themes and renders stay in the game).
- `focus.css` opt-in layout rules for the focus mark (`design.md` §3.4), so the Portal can drop its temporary copies: `data-dc-focus-room` on a scrolled menu or list (8px of `padding-block` and `scroll-padding-block`, so a focused item's marks stay 3px clear of its edges, ends included), `data-dc-focus-bar` on a toolbar that ends in a rule (room above, 8px under, transparent rows), and `data-dc-focus-backing` beside `data-dc-focus` on a canvas or picture host (a 1px `--dc-surface-page` line each side of the marks, dropped in forced colours). All zero specificity; nothing changes unless an element opts in. A demo at `/reference/focus-room`.
- `Button` `crossfade` (`design.md` §5.1): opt in with `crossfade={label}`; when the label changes the old one fades out over half of `--dc-dur-state`, then the new one fades in over the other half (`--dc-ease-exit` out, `--dc-ease-enter` in), held where it was, with the face keeping its height and, at the one-width rule's width, no jump. Reduced motion swaps at once; the old label is `aria-hidden` from the first frame, so the name is the new label alone. Replaces the copy in Solo's step button (its "changed" highlight stays in the game). A demo at `/reference/actions#button`.
- `GoogleSignIn` in the shared entry (`design.md` §5.1): the "Sign in with Google" button in Google's required look (its three schemes, `light`, `dark` and `neutral`, Google's current full-colour G (from its sign-in assets), Google Sans Medium 14/20 and its 12/10/12px padding, as `--dc-gsignin-*` tokens), a button or a link that takes its action as an attachment like `Button`, with no Google script and no sign-in. What Google leaves open is the library's: a 44px target that wraps and fits 320px at 200% text, the target marks for focus, hover and press layers on `--dc-dur-state` (none under reduced motion), a dashed line when disabled, and in forced colours a `ButtonText` line with the decorative G not drawn. A demo at `/reference/google-signin`; replaces the Solo RPG's `.google-signin-btn` (the brand gives way to Google's rules there).
- `PickOne` in the shared entry (`design.md` §5.1): choose one of a few options shown as tiles (a fieldset and legend round real radios, so the arrow keys, Tab and screen readers work natively). `legend`, `options` (`value`, `label`, optional `hint`, `disabled`), `value` (bindable), `onchange`, `name`, `id`. Raised hairline tiles that wrap and stack, the chosen one marked by the card's edge colour and tint, a bar and a check (a Highlight mark in forced colours) (so it shows in forced colours too); `--dc-pick-*` tokens; a 12rem container query for large text on a phone. A demo at `/reference/forms#pick`; replaces dc-cyberwar's hand-built selection tiles (the Inkelos `.choice` tiles stay, an approved deviation).
- `Hud` and `HudCell` in `@dimm-city/ui/game` (`design.md` §5.2): a row of status cells, each a label over a value on the LED face (lit digits over faint unlit ones, a `/` and a max), with an optional bar (`fraction`) or the game's own foot (`foot`), and a `tone` (neutral, success, warning, danger) that colours the label, value and bar, tints the cell and shows a mark and a hidden word, so it reads in forced colours. A `role="group"` round a definition list ("Stability, 9 of 20. Danger"); not a live region; no text glow on values; the cells wrap (`--dcg-hud-cell-min`) and fit 320px at 200% text. `--dcg-hud-*` and `--dcg-type-hud-*` tokens. A demo at `/game/hud`; replaces the shared anatomy of the Solo RPG's status row and fits dc-cyberwar's match HUD.
- Token: `--dcg-glow-title` (`0 0 8px` at 35% of `currentColor`), the one soft glow for a game screen's main display title (`design.md` §2.2 and the game token table); never on reading pages, labels, values or links.
- Form controls in the shared entry, from the copies in the Solo RPG, the Portal and dc-cyberwar (`design.md` §5.1):
  `Field` (a labelled text input, select or textarea, with a hint, an error and a settings-row layout), `Switch` (a
  native checkbox with `role="switch"`), `Range` (a native slider with its value in words) and `Meter` (a native
  meter whose good, fair and poor regions differ by pattern as well as colour). Each keeps a 44px target, the focus
  marks on a wrapper, disabled, reduced-motion and forced-colour states, and fits 320px at 200% text. A demo at
  `/reference/forms`.
- Tokens: the form controls' shapes (`--dc-field-*`, `--dc-switch-*`, `--dc-range-*`, `--dc-meter-*`) and the system
  colours of their states in forced colours (`--dc-control-forced-*`); `--dc-color-scheme` (`light` in `paper`,
  `dark` elsewhere).
- `design.md` §5.3 and §6.5 rule 1: `$bindable` is allowed for a form control's `value` and `checked`, as well as
  `open`. The callback (`oninput`, `onchange`)
  still fires after the bound value has updated; no other prop becomes bindable without a new owner decision.
- A `Field` select in a narrow container (under 16rem wide, as on a phone with large text) takes `--dc-space-xs` side
  padding, so a value such as "Wait for me" shows whole at 200% text. A `Meter` bar no longer paints half its height up
  into its label (Chrome); a `Switch` in a row keeps its hint directly under the label.
- `--dc-warning`, in every look: the accent's colour (`#ffd700` brand and neon, `#8a0a9a` paper), as a mark or a line,
  never a fill. A token test keeps it at 4.5:1 or more on each look's page and overlay surfaces. It replaces the
  Portal's `--color-warning-accent` and the Inkelos template's `--warning` (both aliases of `--dc-accent`), with the
  same values.
- `Toast`: `tone: 'warning'`, polite like a status, with a dismiss button. A warning and an error now show a mark (a
  triangle, an octagon) and a hidden word (`warningLabel`, `errorLabel`), so the tone shows by more than colour, in
  forced colours too; a screen reader hears "Error: …" where it heard the message alone.
- `ToastRegion` and `ToastQueue` (`@dimm-city/ui/game`): several toasts at once, for the Portal's svelte-toast.
  `max` shown (3), the rest wait in order; each toast's own timer from when it is shown (status 4 s, warning 6 s,
  error 10 s, or `timeout`), held while a toast is hovered or focused; a dismiss button on each; never takes focus;
  one polite and one alert region announce each toast once; `placement: 'bottom' | 'top'`; drawn above an open
  Dialog; reduced motion honoured. Demo: `/game/toasts` (`?theme=paper|neon`, `?hold`, `?placement=top`).
- `--dcg-toast-inset` (the stack's distance from the screen edge, 32px) and `--dcg-toast-forced-border`.

### Fixed

- `Field` (`control="select"`): an option chosen before the page's scripts ran went back to the server's as they hydrated. The choice is kept now, the bound value follows it, and `onchange` is called with it. A text input and a textarea already kept what was typed (Svelte reads them as it hydrates), and so does a `Combobox`'s text: a browser test holds all of them. Where the select says what the server drew, nothing changes.
- `Slot` (a control): an aug chosen in its select before the page's scripts ran went back to the server's as they hydrated (and None back to the server's aug): `bind:value` wrote the server's value over the person's choice. The choice is kept now, the bound value follows it, and `onchange` is called with it, so a caller's counts follow. Where the select says what the server drew, nothing changes.
- Long words in `Plate`, `Readout`, `Chip` and `QuietLink` (a 30-letter place or name at 320px with 200% text): a word no line could hold ran past its place, and the page scrolled sideways (a Plate's `operator` words, a Readout's linked value, a Chip's label, a QuietLink's words). Each now breaks such a word inside its place, and only such a word (`overflow-wrap: break-word`). `QuietLink` keeps `--dcg-quiet-link-words-min` and adds `--dcg-quiet-link-words-max` (its words' most, the link less its mark), which an `ActionBar` sets to `none` so its verbs stay whole. `Name` and a Plate's name, kicker and line already broke. Every piece whose words fit is drawn as before, to the pixel (the kit at 320px with 200% text, 375px with 150%, 768, 1024 and 1440px).
- `Table` drawn as a table (40rem and wider): a word longer than its column could take (300 letters) ran the table past its place and the page scrolled sideways. A cell's words, a name's link and a cell's `QuietLink` are never wider than 40% of the table's place, and break a word only past that; every table with ordinary words is drawn as before.
- `Door`: its chevron, or its glyph, took a line of its own where its words were long for the door (a phone with large text: Cybernetics, Hacking Programs). It is one row now, and a door with a glyph under 9.75em drops the glyph and some padding for its words. A wider door, and a door without a glyph, is drawn as before.
- `Panel`'s head keeps its padding when it wraps (a tool or a quiet action took it to 0, and a wrapped title sat on the band's edge), and its title keeps its words: under 18rem the tracking is 0, and under 15rem the tool stands at the end of the first line with room for it, so a title that does not fit beside it takes a line of its own. A head of one line, and every head from 18rem, is drawn as before.
- `Button` `tone="danger"` with `variant="outline"`: its words and line were the filled face's label colour on the page (1.1:1 on night); they are now the danger colour (5.3:1 in night, paper and neon). With `variant="secondary"` on paper the words were white on the magenta face (3.5:1); they are now the secondary's own label colour. A primary danger button, and the secondary on night and neon, are drawn as before to the pixel.
- `Portrait`: an upright picture (a character's is 3:4) ran past its square and was clipped by it, its middle not in view: the grid's auto row took the picture's own height. The grid's one cell is now the box, and a picture of any shape fills the square (`object-fit: cover`). A square picture and the glyph are drawn as before.
- `Table` (`selectable`): a box ticked before the page's scripts ran was unticked (or a box unticked was ticked again) as they drew the table, because the box's state was written as it hydrated. A row's `checked` is now the box's default, what the server draws, and the box is written only when the caller gives new rows or changes `checked`: then it follows them, so a caller no longer needs `{#key}` round the table after an answer. `ListRow`'s checkbox row already kept such a tick.
- `Table` (`selectable`): a row's drawn square no longer takes the pointer, so a click lands on the checkbox itself (a test's `check()` needs no `force`). What a person sees and what a click does are unchanged. `ListRow`'s checkbox row and `PickOne` already took the click on their input.
- `Table`: a row's name link is a target at least 44px wide as well as high ("Ada" was 26 by 44), in the table and stacked; its words stay at the cell's start. Names wider than 44px are drawn as before.
- `Table`, stacked: a word no line can hold (a 30-letter name, a cell's word, a cell's `QuietLink`) breaks inside the row instead of running past it. `QuietLink` reads `--dcg-quiet-link-words-min` (its words' least width, its own by default), which the stacked cell sets to 0; elsewhere nothing is drawn differently.
- `StaticPage` title reads `--dcg-type-page-title`, which is `--dc-type-title` unless an app sets it: the same size as before (owner: "Keep the old size"), with a token for an app that wants its reading pages' titles different.
- `design.md` §3: a title made of text a user types is set in Tomorrow (the label or dialog-title role), never in a display face; `Dialog` and `ConfirmDialog` titles already are. §5.1: status tones are states, not actions, and don't count toward the one yellow primary.
- `StaticPage` colours its own text links: the look's `--dc-link`, the shared underline offset and `--dc-link-hover`, at zero specificity, so an app needs no `a` rule for a reading page (before, a link without an app rule was the browser's blue). A `Button`, or any link with `data-dc`, keeps its own look.
- `ConfirmDialog` (a compact `Dialog`) whose panel scrolls, as at 200% text on a 320px phone where the answers are below the fold: a "more below" mark shows on the frame until the panel is scrolled to its end. Before, the compact panel had no mark.
- `ToastRegion`: a dismissable status toast in a narrow column (under 15rem, large text on a phone) starts its message beside the dismiss button; its first row no longer holds the button alone. Warning and error toasts keep their mark-and-button row.
- `Card` inside a theme: `--dc-card-fill` and `--dc-card-edge` are set again in each theme block, so a card under `data-dc-theme` takes that look's raised surface and accent rule. On `:root` they resolved once, so a card inside `paper` (or `system` on a light device) kept the brand's dark fill, with text that could not be read. A theme set on `:root`, and no theme, look the same as before.
- Game frames in paper (`game/theme.css`): the `--dcg-*` tokens built from `--dc-*` roles resolved once on `:root`, so a theme set on an element inside the page never reached them (the Hud's frame edge was a 1.2:1 cyan on paper, and the Dialog and Caption kept their dark night panel under paper's ink text). `paper` and `system` (light) now declare them again where the theme's roles stand: the frame and caption edge in the card's edge colour (`--dc-rule-accent`, 6.5:1), a paper surface for the Dialog, Caption, Hud, reading page and error screen, a 3:1 divider, and no shadow (a `box-shadow` draws the rectangle, not the clipped corner). Night and neon are unchanged. The unit test that kept `theme.css` to `:root` now asserts the per-theme block.
- Toast, Overlay scrim and Caption in paper and forced colours (`game/theme.css`): inside a theme the `Toast` surface and edge now come from `[data-dc-theme]` tokens (the `ToastCard` rules that did this are folded in and removed; neon is unchanged), and `paper` and light `system` give the toast the card's edge colour (6.5:1; ink text 13.5:1) and no shadow, the Overlay scrim (and its loss and victory tints) a paper fill, and the Dialog's backdrop a paper veil, so the Dialog's edge is 6.5:1 against the page under it (it was 2.0:1 on the night scrim). In forced colours the game `Caption` keeps a 1px `CanvasText` line all round (it had none). Night and neon are unchanged.
- Focus marks: the `position: relative` that `focus.css` gives a focus host (`[data-dc-focus]`, except `text`) now has zero specificity (`:where()`), so a host's own `position` (sticky, fixed, absolute) wins without a selector bump. No library part changes position (checked on every demo page).
- `Toast` inside a `data-dc-theme` takes that theme's overlay surface (and a status edge in its link colour), so it
  reads in paper (its night fill made the
  paper ink unreadable). Outside a theme (the Solo RPG) nothing changes.
- `Toast` in forced colours draws a 2px `CanvasText` edge, as the Portal's toasts did.
- `Switch`: a word longer than the whole row (30 letters in a narrow box) breaks inside the label or hint; before, the label's `min-inline-size: min-content` kept it whole and pushed the page sideways. The label's minimum is still its longest word, now capped at its row (`max-inline-size: 100%`, `overflow-wrap: break-word`), so an ordinary word never breaks and the track still goes under the label where the two don't fit; the hint breaks such a word with `overflow-wrap: anywhere`. The 200% text test now also checks that no Switch word is split across lines.

### Docs

- `design.md` §2.3 Breakpoints: one table of every screen-width and container breakpoint in the package, with what
  changes there. Breakpoints are never tokens (CSS cannot read a custom property in a media or container condition).

### Visible brand change

- A `Button`'s label is `--dc-button-text-hover` (new, black on `:root`) while hovered (not disabled or busy), since the
  hover fill is white in every look; the destructive confirm's white label on `paper` was white on white (1.00:1), now
  21.00:1.
- `paper` (and `system` on a light device): the secondary `Button`'s label is dark (`--dc-button-alt-text` `#0a0a0a`, new)
  on its unchanged magenta fill; it was white, 3.46:1, now 5.73:1. The primary is unchanged: purple `#8a0a9a` with a
  white label (8.11:1).
- A theme set on an element inside the page now gives a `Button` that theme's fills: `--dc-button-fill` and
  `--dc-button-alt-fill` were set on `:root` only, so such a button took the brand's yellow with the theme's label (white
  on yellow, 1.40:1 on `paper`); `paper`, `neon` and `system` now set them again.
- New role `--dc-text-on-danger`: dark in the brand's look and in `neon`, white on `paper`'s deep red (6.60:1).
  `ConfirmDialog`'s destructive answer reads `--dc-danger`, a plate of 55% of it over black, and `--dc-text-on-danger`
  where it stands, so it follows a theme set on an element inside the page; `--dcg-button-danger-fill` and `-plate` are
  no longer set by `game/theme.css`: a game sets them to override it; `Button` takes its label from `--dc-button-text`
  where set. `neon` and the brand's look are unchanged. `design.md` §3.1 states the rule.
- `--dc-link-hover` is set by every theme: `paper` (and `system` on a light device) takes its strong text, ink
  `#1e1d1c`, 13.51:1 on the paper page, where a hovered link was white `#ffffff` at 1.25:1 and all but vanished. `neon`
  and `system` on a dark device keep white (19.29:1); the brand's own look is unchanged (19.80:1). `design.md` §3.1
  states the rule.
- `--dc-success` in `paper` (and light `system`) is the new `--dc-palette-paper-green` `#156b15` (5.4:1 on paper); the
  brand green `#00ff00` was 1.1:1 there. `neon` keeps `#00ff00`.
- `--dc-link-underline-offset` (0.18em): an underlined link's line stands 0.18em below its words (2.88px at 16px),
  as on the website, instead of the browser's own gap. The demo and reference pages' links take it. The running-text
  focus ticks keep their place: about 2.5px stay clear at 100% text and 2px at 200%, at the bottom tick's stem beside
  the end of the underline (`design.md` §3.4 asks for at least 1.5px).
- `--dc-type-title` and `--dc-type-title-banner`: line height 1.2 (were 1.05 and 1), so a title that wraps keeps a clear
  gap between its lines; before, the lines of a wrapping Creaturepunk title touched. A one-line title is unchanged but
  for its box, which is a little taller. `design.md` §2.2 Type roles states the rule, and the game theme example's
  fixed title takes 1.2 too.
- Forced colours: decorative art behind text is hidden, so text sits on `Canvas` with no backplate patches.
  `AmbientBackground` (its grid and its motes) is not drawn there, and its motes' loop does not run. `design.md` §3.4
  states the rule: cover art, ambient backgrounds, hero or scene images behind text and the shades over them are
  hidden; a mark drawn as a background colour takes `CanvasText`. Pictures that are content (card art, figures, game
  boards, a drawing canvas) stay.
- Forced colours: `Card` keeps its left edge and draws a 1px `CanvasText` line all round, inside its box; before, only
  the left edge showed and the other three sides disappeared with the fill. Nothing moves. `design.md` §3.4 states it.

### New core roles

- `--dc-scrim` `rgb(0 0 0 / 55%)`, `--dc-link-underline-offset` `0.18em` and `--dc-hairline-width` `1px`, each declared
  once on `:root`, so every look (paper, neon, system light and dark) has them. Values from the website (dimm-city-web
  8da56c3, `tokens.css`): `--dc-shell-scrim` (`:825`, the menu's scrim), `--dc-link-underline-offset` (`:769`),
  `--dc-border-width-thin` (`:422`). The game keeps `--dcg-scrim` (88%) and the Overlay's scrim gradients.
- The library's own 1px lines read `--dc-hairline-width`: `Toast`, the game `Dialog`'s close button, `StaticPage`'s
  column, `--dcg-dialog-divider-width`, `--dcg-caption-border-width`, `--dc-button-hint-border`, `Card`'s forced-colours
  line and the demo page's boxes. No pixel changes on the demo and reference pages, except that `/reference/links`
  now draws its footer's 1px top rule (it read two tokens that do not exist, so it never drew).

### Focus marks

- focus.css: in forced colours a focused link inside a selected, on, pressed or current block (which an app fills with
  `Highlight`) draws its ticks or brackets in `HighlightText` (`--dc-focus-forced-text`) instead of `Highlight` on
  `Highlight`.
- `design.md` §3.4: marks over a drawing, map or picture take a 1px `--dc-surface-page` backing line (dropped in forced
  colours); a bar whose last row ends at a rule keeps `--dc-focus-room` plus 3px above it, and its rows paint no
  background of their own.

### Dialog, from the Solo S5 migration

- The title sets `text-shadow: none`, so a game's own `h2` glow (the Solo RPG's yellow) stays off it.
- The large-text rule for a panel under 18rem (less side padding in the header, body and footer, a closer button
  mark, tighter tracking) now covers the default size too, not only `compact`, and the panel is the query's container
  in both sizes. At 320px with 200% text the default dialog's Done kept "DONE" and its mark apart (2 lines) and a long
  title such as SETTINGS pushed the close button past the screen's edge; now Done is one line and the close button is
  on screen. In the rule the close button takes a row of its own, above the title, only when the title's longest word
  and the button do not fit side by side (the title asks for no more than that word's width, and the header's gap is
  0.5rem). Nothing changes at the default text size (the narrowest dialog is 18rem).

## 0.1.0

The first published release. It holds everything built so far, listed below by part (newest first). Earlier
version numbers (0.2.0 to 0.6.0) were never published and are folded in here.

### Brand rules and fixes from the app migrations

From the Solo S4 review:

- Button: in forced colours the plate is drawn in `ButtonText` instead of its palette colour (a `filter` is not forced,
  so the magenta plate stayed 2.09:1 on black); a disabled button stays flat.
- Toast: the dismiss cross is 1.125rem, so it grows with the text like its 2.75rem target (18px at the default size).
- `design.md` §5.1 Roles: the repeated action of a set of equal items is secondary even when the set shows one item;
  among saves, the most recent one's Continue is the screen's one primary; its card comes first when the screen opens,
  and every other save's Continue is secondary.
- `design.md` §5.1 Roles: "At most one primary" (a home screen with no saves has none); Button's `variant` doc says
  the same.
- `design.md` §3.4: a `Button`'s plate takes `ButtonText` in forced colours, never a palette colour, so a primary and a
  secondary look alike; a disabled button stays flat (after the links sentence, not among the state rules).

ConfirmDialog room, from the dc-cyberwar K1 review:

- `ConfirmDialog` takes an optional `children` snippet, shown above the message (what the answer acts on: a card, a
  save). Its safe answer takes the `back` mark.
- The compact `Dialog` scrolls as one panel, so a tall footer (large text) no longer leaves the message a sliver: at
  375px with 200% text the message shows in full (270px, up from 23px), and at 320px it is no longer clipped. Under a
  29rem panel the answers fill their rows; under 18rem (large text only) the footer and buttons narrow their side
  padding, so "Change Card" breaks between words. 1024 and 1440px are unchanged.
- Under 18rem the footer also takes sm side padding, a 0.25em mark gap and 0.04em tracking, so at 320px with 200% text
  "Change Card" and "Confirm" break only between words.
- Under 18rem the header wraps with the close button above the title, at the right, inside the panel (it was clipped
  past the edge, and Tab scrolled the panel sideways to it); the header and content narrow their side padding.
- `ConfirmDialog`'s `message` is optional, for a question whose subject is in `children`.
- In forced colours a `Dialog` panel draws a 2px `CanvasText` edge (augmented-ui's frame is dropped there), from the new
  `--dcg-dialog-forced-border`.

Brand rule changes from the dc-cyberwar K1 design review (docs only):

- `design.md` §5.1: an on/off setting is a switch, not a Button whose variant swaps (never a second primary); a button
  that returns the player to where they were takes `back`.
- `design.md` §5.1: `Card` and `Grid` are size containers with no width of their own; the parent must give them one.

From the Inkelos review:

- The `neon` theme (and `system` on a dark device) reads like the brand: body text is grey 7 (`#c7c7cc`, was the neon
  ink `#f5f3f5`), muted text grey 6 (`#a0a0a0`, was grey 7), and the rule accent (a card's edge) magenta (was yellow).
  `--dc-danger` keeps the red above. On the neon page body text is 11.5:1 and muted text 7.4:1 (11.3 and 7.3 on a raised
  panel); the magenta rule is 5.6:1.
- Forced colours: links show their marks in the system `Highlight`, never an outline (the owner's ruling). A standalone
  link's four brackets are drawn on its `::after`, round its box, so its own padding, border and margin stay; a linked
  Card's stretched title link is not touched, so the whole card still takes a click after keyboard focus. A link in
  running text, or marked `data-dc-focus="text"`, keeps its ticks on every line, as layers on the link over a
  transparent border taken back by an equal negative margin, keeps its own padding, and takes the system `LinkText`
  colour on `Canvas` while it has focus, even over an app colour rule that outranks focus.css (`!important`, so dark
  text never sits on a dark page); its tick layers are `!important` too, so an app `background` rule that outranks
  focus.css cannot remove them. A current link (`aria-current`) takes a `Highlight` fill with `HighlightText` while it
  has focus, whatever the app's own rules say, with the ticks outside it. An inline `!important` colour, or an
  `!important` rule in a cascade layer, still wins: don't give a link one. `design.md` §3.4 states the three limits: a
  standalone link that wraps is marked round one box (a link that can wrap among words takes `data-dc-focus="text"`); a
  standalone link's own `::after` is hidden (an icon goes in the markup or on `::before`, which keeps the brackets in
  every look); a running-text link's own side margin and border are set aside and a fixed size loses room to the ticks,
  so the words after it shift and a border or fixed size also moves the lines below (such a link is a host or a
  `Button`). New tokens: `--dc-focus-text-above` (1px), `--dc-focus-text-below` (4px), `--dc-focus-forced-link`
  (`LinkText`) `--dc-focus-forced-text` (`HighlightText`) and `--dc-focus-forced-canvas` (`Canvas`). Browser tests check
  both kinds of link, a card click after keyboard focus, padded, wrapping and icon links, an app colour or background
  that outranks focus.css, a current-page link with and without its own state colours in a dark forced theme; a unit
  test counts the `!important`s in focus.css.
- `design.md` §3.1: the neon row names its grey text, yellow headings, cyan links and magenta rules. The demo's swatches
  show `--dc-text-muted` and `--dc-rule-accent`. Card's forced-colours comment and `focus.css`'s "4px below" are
  corrected.

Brand rule change from the Portal P1 review:

- `--dc-danger` is never the accent. In `paper` (and light `system`) it is the new `--dc-palette-paper-red`
  `#ad2f00`, the brand red `#ff4500` at the same hue deepened for paper (5.69:1 on raised paper, a white label 6.60:1), in `neon` (and dark `system`) the brand red `#ff4500`
  (5.51:1, a `#0a0a0a` label 5.75:1). It was the paper purple and the yellow, the same as the accent, so an error
  looked like information. Visible change for anything inside a theme that reads `--dc-danger` (the game Toast's
  error border, `--dcg-button-danger-fill`). The website's story reader reads `--dc-danger` for its error line, so it
  turns red when the website reads this file (W4); until then the website's copy keeps the old value, and
  `compare-core.mjs` reports these three declarations as different.
- `design.md` §2.2: the Status row says so, and names the status roles: information in the link colour, a warning in
  the accent, an error in `--dc-danger`, a destructive confirm in the danger fill with the `--dc-text-on-accent`
  label (a fixed label fails in one of the two looks). §5.1: a destructive action's confirming answer takes the
  danger fill.

Docs (from the Solo large-text recheck):

- `design.md` §5 "Mark": the step button's values are stated as tokens in rem and em (4px read as 8px at 200%), "the
  line may break there" replaces "is a line break", and the row must fit the last word, the mark and the key-cap; where
  it cannot at the default size, the no-break space goes only in the narrow-row query.

Focus review, round 3:

- Running-text ticks stand 4px to the side and 4px below (`--dc-focus-text-gap` 4px), so a link's underline and a
  following comma stay 1.5px clear.
- A square host's small corner cut clears its corner by about 1px more (the chamfer floor drops 1.5px).
- The reference Tag and Media links lose their own outline: as hosts they show only the marks.
- `design.md` §3.4: the corner wording (TR/BL always show a 45° edge), link clear space, text ticks, bordered-tag hosts
  drop their own outline, frames take the scroller's whole box and stand inside a screen or panel edge, and a fade that
  turns off on focus needs only `--dc-focus-room`.

Brand rule changes from the Solo large-text review (docs only):

- `design.md` §5: the Button's mark takes no breakable space before it (a caller's label ends in no whitespace or in
  `&nbsp;`); a phone row with large text may narrow the padding and mark gap in a container query that never matches at
  the default text size.
- `design.md` §3.4: in forced colours an app's own selected, on and pressed states are a `Highlight` fill with
  `HighlightText`; a frame, a 1px border colour or `Highlight` text on `Canvas` is not a state.

Brand rule changes from the Dream Console S2 design review:

- `--dc-measure` is 52ch, down from 58ch: 65 to 72 characters a line in Titillium Web, against 74 to 80.
- `design.md`: titles and headings take the heading tracking and word-spacing with no `text-shadow` (at most one
  single-layer glow on one display title per game screen); a section heading in a reading column takes the subheading
  role; Creaturepunk is weight 400 only, with no synthetic bold.

Brand rule changes from the Dream Console S3 design review, all additive (the website's buttons look the same):

- `Button` takes `busy`: it keeps its width and fill, hides its mark and hint, keeps its fill under the pointer (a press still shows), stays focusable, and is
  `aria-busy`. It still passes clicks to the app, which decides what a press does.
- `Button` takes `hint`: a key-cap (such as "Space") on the label's line after the mark, in `--dc-type-button-hint` (the label type at line-height 1), for a mouse
  or trackpad from 30rem up only, `aria-hidden`.
- `--dc-button-min-width` (default 0, read as `min-inline-size`): a button whose label changes in place keeps one width.
- `design.md` §5.1: the yellow and magenta roles, one width for a label that changes, the busy state and the keyboard
  hint. The tokens.css comment on the button's height says 46px (51px with its plate), not 55px.

The focus mark, the owner's option B:

- **Focus: target marks.** Keyboard focus shows at a control's four corners (brackets at square corners, the 45° edge
  at cut ones), 2px of `--dc-focus` 3px outside it, with no glow. One stylesheet holds it, `focus.css`, exported as
  `@dimm-city/ui/focus.css` for an app's own controls; `Button`, `Card`, `StaticPage`'s back link, `Dialog`'s close
  button and `Toast`'s dismiss button carry it in place of their outlines. New tokens `--dc-focus-width`, `-offset`,
  `-mark`, `-text-mark`, `-text-gap`, `-room`, `-layer` and `-forced`. `Card` clips with `overflow: clip` and a 5px
  `overflow-clip-margin` so its marks show; `Toast`'s dismiss button stands 5px in from the toast's edge.
- **Links never take an outline.** `focus.css` marks every link that is not a host: four brackets for a standalone
  link, top-left and bottom-right ticks on every line for a link in running text (inside `p`, `blockquote`,
  `figcaption`, `caption`, `dd`, `td`, or `data-dc-focus="text"`). Drawn as a border image, so nothing moves; in forced
  colours a transparent outline instead. New tokens `--dc-focus-link-marks` and `--dc-focus-text-marks`, set per theme.
  The demo has a `/reference/links` page.
- **Focus review fixes.** A link inside a `data-dc-focus="within"` host (a card's title) takes no marks of its own, so one
  focus shows one set. A standalone link's brackets stand `--dc-focus-link-gap` (7px, new) to each side; running-text
  ticks stand 3px off, inside a word space. A host with a border declares it with `--dc-focus-host-edge`, and the marks
  stand off it. Every host and link has `scroll-margin: var(--dc-focus-room)`. Forced colours drop the link image with
  `border-image-source: none` (a minifier emptied the `border-image: none` shorthand). `Card` measures its clip margin from
  its border box and stands its start marks off its bar (new `--dc-card-edge-width`). `StaticPage`'s back link takes the
  standalone-link brackets. In a browser without `overflow-clip-margin` (Safari) a card's title link takes the
  standalone-link brackets, not an outline. focus.css cites design.md §3.4.
- **Focus review, round 2.** A host inside a `within` host marks itself and the wrapper stays dark, so a button
  inside a marked region never shows two sets. `--dc-focus-host-cut` and `--dc-focus-host-edge` are registered with
  `inherits: false`, so a host inside a cut or bordered host starts square. Running-text ticks are 6px (still a 2px
  stroke) and stand 3px below the line, so a comma or full stop right after the link stays clear. The reference copy of
  `Tag` marks its link as a host. design.md §3.4 says a scroll container cannot host its own marks (mark a non-scrolling
  wrapper and frame its clip edge). New `data-dc-focus="scroll"` for that wrapper when the scroller holds controls or
  links: it marks only when the scroller itself has focus (Firefox makes every scroll container a Tab stop).

### Card and Grid

- `Card` and `Grid`, copied from the Dimm City website (dimm-city-web `53699dc`) unchanged but for one lint comment,
  with their tokens added to the core's shared-component section: `--dc-card-*`, `--dc-gap-card`, `--dc-gap-grid-md`,
  `-lg`, `--dc-tag-dot` and `--dc-link-mark`. The same as the website's `/reference/containers` page pixel for pixel
  at 375 and 1440 px (112 elements).

### The layouts

- `GameLayout` (from the Solo RPG's app/GameLayout): the fixed, full-screen box a game plays in. An attachment stops
  the document scrolling while it is in the page, and gives the scroll back when the last one leaves.
- `AmbientBackground` (from NeuralBackground and ambientMotes): the still grid and the motes, in `--dcg-ambient-1/2`,
  one `--dcg-dur-ambient` life each. It pauses while a `:modal` or `[aria-modal="true"]` element covers the page,
  while the tab is hidden and under reduced motion. No `paused` prop.
- `StaticPage` (from StaticPage): `backHref` replaces `$app/paths`; no built-in background and no document title.
- `ErrorScreen` (from ErrorScreen): `homeHref` and `homeLabel` replace `$app/paths`; its way home is the shared
  `Button`; no document title.
- New game tokens: `--dcg-ambient-grid-line`, `--dcg-z-ambient` (10, as the Solo RPG's default), `--dcg-page-max-width`,
  `-page-surface`, `-page-border`, `--dcg-z-page`, `--dcg-error-surface`, `-error-max-width`.

### The dialogs

- `Dialog` (from the Solo RPG's ContentModal): a native `<dialog>` opened with `showModal()`. Escape, the close button,
  Done and the scrim close it after its fade; Tab stays inside; focus returns to the opener. A `footer` snippet
  replaces Done; `size="compact"` for questions.
- `ConfirmDialog` (from ConfirmModal), on the compact Dialog with the shared `Button`s.
- `Overlay` (from OverlayModal): a full-screen layer that keeps its stacking order, for a game's big panels; ending
  tones.
- `Caption` (from RuleCaption): a short note docked above what it explains.
- `Toast` now shows in the top layer (manual popovers), so a toast shown during a `Dialog` is drawn above it, and above
  `Overlay`s. A message that arrives while a `Dialog` fades out waits until it has closed, so a screen reader hears it.
  A message now goes in on the client, one microtask after it arrives; the server renders the two empty regions.
- New game tokens for them: the dialog's shadow, divider width, close-button hover edge and title type; the danger
  answer's fill and plate; the overlay scrims; the caption's frame, fill, offset and size; `--dcg-type-mono-small`.

### The game entry

- `game/theme.css`: the `--dcg-*` tokens the game components need and the core has no role for. They cover:
  - the dialog surfaces, scrim and divider;
  - the toast surface, edge, shadow and layer;
  - the frame gradient, the glows and the atmosphere;
  - the corners and border widths;
  - `--dcg-font-mono` and `--dcg-font-led`, falling back to the core's code face, and the `--dcg-type-mono` role;
  - the ambient duration and colours.

  Each is built from a core token where one exists. It imports augmented-ui 2.0.0, vendored beside it with its
  BSD-2-Clause licence.
- `@dimm-city/ui/game`: `Loading` (from the Solo RPG's LoadScreen) and `Toast` (from its home Toast), on core roles and
  the game tokens.

### The first components

- `Button` and `ButtonRow`, copied from the Dimm City website (dimm-city-web `53699dc`), with their tokens
  (`--dc-button-*`, `--dc-gap-actions`, the actions-group and mark tokens). Pixel for pixel the same as the website's
  `/reference/actions` page at 375 and 1440 px. Two fixes over the website: a disabled link now ignores clicks from
  every handler, and the button's boxes use `box-sizing: border-box` themselves rather than relying on a global rule.
  The press timing is a token, `--dc-button-press-dur` (80ms, as the website).
- `game/fonts.css` and `game/fonts/*`: Share Tech Mono and DSEG7 Classic, as `@font-face` rules only, with their OFL
  licences.

### The core

- `core.css`, `tokens.css`, `fonts.css` and the font files: the Dimm City brand's tokens, themes (`paper`, `neon`,
  `system`) and faces, with the website's values (dimm-city-web `53699dc`) and the Solo RPG's motion scale. Plain CSS,
  usable without Svelte from npm, a CDN or a bundler.
- `duration` and `easing`: the motion scale in JavaScript.
