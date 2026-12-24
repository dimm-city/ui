# @dimm-city/ui

The Dimm City design library: the brand's tokens, themes and fonts, and Svelte 5 components for the Dimm City site
and games. One package, in layers that import on their own.

See it at https://ui.dimm.city

| Import | What it holds | Since |
| --- | --- | --- |
| `@dimm-city/ui/core.css` | the whole core in one stylesheet: `tokens.css` and `fonts.css`. Plain CSS, no Svelte | 0.1 |
| `@dimm-city/ui/tokens.css` | the brand's CSS custom properties (`--dc-*`): colours, type, space, motion, and the `paper`, `neon`, `print` and `system` themes | 0.1 |
| `@dimm-city/ui/fonts.css` | the brand's faces, self-hosted: Creaturepunk (titles and headings), Titillium Web (body), Tomorrow (labels and buttons), and lixdu (the logo) | 0.1 |
| `@dimm-city/ui/fonts/*` | the font files and their licences | 0.1 |
| `@dimm-city/ui` | `duration` and `easing` (the motion scale in JS); components shared by the site and the games: `Button`, `ButtonRow`, `Card`, `Grid` | 0.1; components 0.2; `Card`, `Grid` 0.6 |
| `@dimm-city/ui/game/fonts.css`, `/game/fonts/*` | the games' number faces as `@font-face` rules only: Share Tech Mono and DSEG7 Classic, with their licences | 0.2 |
| `@dimm-city/ui/game/theme.css` | the game tokens (`--dcg-*`) the core has no role for, and augmented-ui 2.0.0 (vendored, every rule scoped to `[data-augmented-ui]`) | 0.3 |
| `@dimm-city/ui/game/scroll-tables` | `scrollTables(html)`: puts each table of rendered Markdown in the scroll box `Reading` draws. Plain TypeScript, no Svelte, so server code imports it | unreleased |
| `@dimm-city/ui/game/night.css` | opt-in, after `game/theme.css`: the core's surface roles (`--dc-surface-page`, `-raised`, `-overlay`, `-sunken`) take the screen kit's night, so the core's controls stand on the kit's panels; for a game interface that is dark only; it does nothing on a root that sets a look (`data-dc-theme`) | unreleased |
| `@dimm-city/ui/game/base.css` | opt-in, after `game/theme.css` and `game/night.css`: what a bare element looks like in a game's dark-only interface (headings in the type roles, links in the link colour, `img` inside its box, border-box sizing), all in the cascade layer `dcg-base`, so a rule in no layer (every kit piece's) always wins over it | unreleased |
| `@dimm-city/ui/game/console.css` | opt-in, after `game/base.css`: the look of the Console's frame (the strip, the menu as a bar and a rail, System, the Codex's decks, the screen's head) keyed on `data-dc="console-..."` hooks the site puts on its own markup; looks only, the site keeps the layout | unreleased |
| `@dimm-city/ui/game/specialties.css` | opt-in, after `game/theme.css`: the ten specialties' colours, bands and silhouettes as `--dcg-spec-*` custom properties on `[data-dc-specialty]`, for the book's pieces. Draws nothing itself | unreleased |
| `@dimm-city/ui/game` | game components: `Loading`, `Toast`, the screen kit, and the book's pieces: `Sheet`, skills (`Skill`, `SkillChain`), specialties, rules (`Outcomes`, `RollTable`, `Callout`, `Steps`), stat blocks, entries, factions and sections | 0.3 |
| `@dimm-city/ui/icons` | the icons the components draw, one Svelte component each (`Check`, `TriangleAlert`, `OctagonAlert`, `Info`, `X`, `ChevronDown`, `ChevronRight`, `ChevronLeft`, `ChevronsRight`, `ChevronsLeft`, `Ellipsis`): [Lucide](https://lucide.dev) icons, their SVG copied in, with Lucide's licence. An icon takes the text's colour and size, and a class or a `style` (design §5.4) | unreleased |

The design is in [docs/design.md](docs/design.md), with the packaging checklist (§6.5).

## Use the core without Svelte

The core is plain CSS and font files: no build step, no JavaScript, no Svelte. It works in a plain HTML page and in any
framework.

**From a CDN**, pinned to an exact version:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@dimm-city/ui@0.1.0/dist/core/core.css" />
<!-- or -->
<link rel="stylesheet" href="https://unpkg.com/@dimm-city/ui@0.1.0/dist/core/core.css" />
```

**From a copy**: copy `node_modules/@dimm-city/ui/dist/core/` (the CSS files and the `fonts/` folder together: the font
URLs are relative to `fonts.css`) and link `core.css`.

**With a bundler** (Vite, webpack, Parcel…): `npm install @dimm-city/ui`, then

```js
import '@dimm-city/ui/core.css';
```

or `@import '@dimm-city/ui/core.css';` in a CSS file the bundler processes. Use `tokens.css` alone if you host the fonts
yourself. Installing the package does not install Svelte (it is an optional peer).

**Then apply the roles.** The core ships no element rules: it defines roles and faces, and your page applies them.

```css
body { background: var(--dc-surface-page); color: var(--dc-text-body); font: var(--dc-type-body); }
h1 { font: var(--dc-type-title); color: var(--dc-text-title); }
a { color: var(--dc-link); }
```

**Themes.** The brand's dark look is the default. An element with `data-dc-theme`, and everything inside it, takes
another look: `paper` (light), `neon` (dark, for reading), `print` (light, the Dimm City books' own palette), or `system` (`paper`, or `neon` when the device asks for a dark
look).

```html
<article data-dc-theme="system">…</article>
```

These paths are public and change only in a major release: `dist/core/core.css`, `dist/core/tokens.css`,
`dist/core/fonts.css` and `dist/core/fonts/**`. A test packs the package and loads it this way in a browser, with no
bundler and no Svelte, and through Vite (`e2e/tarball.test.ts`).

## Use it in Svelte or SvelteKit

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import '@dimm-city/ui/core.css';
	let { children } = $props();
</script>

{@render children()}
```

Import your own theme file after the library's CSS to change a few tokens (for example `--dc-danger`). Read roles, never
the private `--dc-palette-*`, `--dc-family-*` and `--dc-size-*` primitives. For timing in JavaScript:

```ts
import { duration, easing } from '@dimm-city/ui'; // duration.enter === 200 (ms), as --dc-dur-enter
```

TypeScript consumers use `moduleResolution: "bundler"`, as every SvelteKit project does.

### Game components

A game imports the core, then the game theme, then its own theme file:

```svelte
<script lang="ts">
	import '@dimm-city/ui/core.css';
	import '@dimm-city/ui/game/theme.css';
	import '@dimm-city/ui/game/fonts.css'; // if the game shows numbers in Share Tech Mono or DSEG7
	import '../game-theme.css';
	import { Dialog, Overlay, Toast } from '@dimm-city/ui/game';
</script>
```

`game/theme.css` brings augmented-ui with it: a game that imports augmented-ui itself as well loads it twice, so drop
that import.

| Component | What it is | Props |
| --- | --- | --- |
| `Dialog` | a native `<dialog>` opened with `showModal()`: header with a 44px close button, a body that scrolls, a footer with Done or your own `footer` snippet. Escape, the close button, Done and the scrim close it after a fade; on opening, focus goes to a control inside marked `data-dcg-autofocus` (ConfirmDialog's Cancel), else to the dialog; focus returns to the opener | `open` (bindable), `title`, `onclose` (when the visitor closes it), `children`, `footer`, `closeLabel` (`Done`), `closeButtonLabel` (`Close`), `size` (`'default'`, a full screen on phones, or `'compact'`), `describedby` (the id of the words inside that describe it) |
| `ConfirmDialog` | a yes-or-no question on the compact `Dialog`, with the shared `Button`s; Cancel is the quiet outline and the confirming answer carries the emphasis, in the danger colour when it destroys something | `open`, `title`, `message` (optional with `children`), `confirmLabel`, `cancelLabel`, `destructive` (true), `onconfirm`, `alternateLabel` and `onalternate` (both or neither; a second way to say yes, a secondary button between Cancel and the confirming answer), `oncancel`, `closeButtonLabel`, `children` (above the message) |
| `Overlay` | a full-screen layer over a scrim for a game's big panels (a card, an ending). Not a native modal: it keeps its `zIndex`, so one layer can open under another | `open`, `zIndex` (5000), `label`, `tone` (`'default'`, `'victory'`, `'loss'`), `children` |
| `Caption` | a short note docked 12px above the positioned element it is in; a click or Escape dismisses it. Not a live region: announce its text yourself. Wrap it in `{#key id}` to replay its fade | `open`, `children`, `ondismiss`, `label` (`Rule`) |
| `Hud`, `HudCell` | a row of status cells: each a label over a value on the LED face (`value`, `max`, `digits`), a bar (`fraction`) or the game's own `foot`, and a `tone` (`neutral`, `success`, `warning`, `danger`) with a mark and a hidden word. A `role="group"` round a definition list; not a live region (announce changes yourself); the cells wrap at `--dcg-hud-cell-min` | `Hud`: `children`, `label` (`Game status`). `HudCell`: `label`, `value`, `max`, `digits`, `tone`, `toneLabel`, `valueText`, `fraction`, `foot` |
| `GameCard` | one game as a framed card, from the Solo RPG's home and Story Library cards. `variant="poster"` (default): art (snippet), `title`, `description`, `meta`, `badge`, an `actions` snippet (and a `secondary` row) pinned to the bottom, an optional remove button (`onremove`); posters line up by subgrid in any grid. `variant="entry"`: a list item that is one button (`onopen`) with a `status` and `icon`, a `detail` line, an `actionLabel` prompt and an overflow `menu`. Focus is the corner marks; forced colours hide the art and draw a 1px line all round | `variant`, `title`, `index`, `headingLevel`, `art`, `description`, `meta`, `badge`, `badgeVerbatim`, `badgeTitle`, `actions`, `secondary`, `onremove`, `removeLabel`, `onopen`, `status`, `tone`, `icon`, `detail`, `actionLabel`, `menu`, `menuLabel` |
| `DiceThemePicker` | choose how the dice look: a `PickOne` with a picture of a die in each tile. It only chooses; the game applies the theme (and shows it in a `Dialog` if it wants). A theme without a picture shows a d20 outline | `themes` (`{ key, name, preview? }`), `value` (bindable), `onchange`, `legend` (`Dice theme`), `name`, `id` |
| `Panel` | the screen kit's titled surface: a head band (an `index`, the title, a `tools` place right after it, drawn for every reader once given, a `meta` line, an `action` at its end), the body, a `foot` pinned to its end. A `section` named by its title. `lit` wears the game frame (one a screen); `flush` lets rows run to its edges; `above`, a band of the head over the title's (a form's chapter and its pips); `busy`, `aria-busy` while its content changes | `title`, `level` (2), `index`, `meta`, `lit`, `flush`, `tools`, `action`, `foot`, `above`, `busy`, `labelledby`, `children` |
| `Name` | a name someone typed, as a screen's or a pane's heading: the label face in capitals, with an optional `kicker` line inside the heading. It can take the focus (`tabindex="-1"`) | `name`, `level` (2), `kicker`, `id` |
| `Reading` | long text in a game's screen: the body face at the measure, the opening in the lead's face, headings, lists, links, code. A wide table in a `[data-dc-scroll]` box scrolls in it and is a keyboard stop while it has something to scroll | `children` |
| `Chip` | a state in a word or two in a small box; `chosen`, `warning` and `danger` draw a mark of their own, `draft` a dashed line | `label`, `tone` (`info`, `chosen`, `warning`, `danger`, `draft`) |
| `Readout` | facts as keys and values, a definition list; a value is a text, a link (`href`) or a snippet the game draws. Under 16rem each key goes over its value | `items` (`{ term, value, href? }`) |
| `List`, `ListRow` | the rows of a list: links that open (`current`, `out`), checkboxes you choose (`name`, `value`, `checked`), still and `locked` rows, a `tone` with its mark; a `List` with `columns` sets them side by side where two fit; `brief` rows draw no line (a list beside the pane that shows it) | `List`: `children`, `columns` (`field`, `wide`), `label`, `brief`. `ListRow`: `title`, `meta`, `line`, `says`, `href`, `name`, `value`, `checked`, `current`, `out`, `outLabel`, `locked`, `tone`, `lead`, `trail` |
| `Notice` | news in a panel: a line with the tone's mark and edge, or (`block`) a block that fills an empty panel with its `title`; not live unless `role` says so | `children`, `tone` (`info`, `success`, `warning`, `danger`), `block`, `title`, `mark`, `role` |
| `ActionBar` | a form's buttons, or a selection's (`bulk`): a way back, a count that takes the room, the main action at the end; a second row with large text, never a cut word; `--dcg-actionbar-foot`, the frame's offset for it, keeps it in the flow where its one row does not fit the window | `bulk`, `needs`, `start`, `grow`, `end` |
| `QuietLink` | a link that stands alone, or a form's quiet button, in the link's colour, a target high; `danger` with the octagon, `out` with the out mark; a `glyph` before its words | `children`, `glyph`, `href`, `type` (`submit`), `name`, `value`, `tone` (`danger`), `out`, `outLabel` |
| `IconButton` | a control that is a glyph alone, a 44px square named by its `label`; `none` keeps an arrow that leads nowhere as a quiet mark, no control | `label`, `children`, `href`, `type` (`button`), `none` |
| `Menu` | a button that opens a short list of actions (a toolbar's secondary entries on a phone), after the WAI-ARIA menu button pattern: the trigger an `IconButton` with `aria-haspopup` and `aria-expanded`; the list a manual popover in the top layer, placed by CSS anchor positioning on the side with more room; arrow keys, Home and End move, Escape shuts it and returns the focus, Tab and a press outside shut it, choosing shuts it, returns the focus and acts; items at least 44px high | `label`, `items` (`{ label, onselect?, href?, icon?, disabled? }`), `glyph` (an ellipsis) |
| `RowGroup` | rows that are one group under a head with their count (a chain's five Links): a `fieldset` whose `legend` is the head, or read only (`level`) a heading over the rows; the rows are `ListRow`s in a `List` | `title`, `kicker` (over the name: whose the group is), `count` (snippet: a `Pips` with its words, or words), `level`, `children` |
| `Fold` | a part of a panel that opens and shuts, a `details` whose `summary` is a row (its title and meta, a glyph at its end for each way); it holds a few lines in the panel's padding, or (`flush`) rows to the edges; `empty`: the row is an empty slot (the slots the catalog has nothing for, folded into one) | `title`, `level` (the title as a heading of that level), `meta`, `open` (bindable), `flush`, `lead`, `empty`, `children` |
| `Portrait` | a character's picture in a square, or the citizen glyph in a dashed square where there is none; a row's lead or a Plate's picture | `src`, `alt` (empty: decoration), `size` (`row`, `plate`) |
| `FieldRow` | a row of `Field`s with one action after them: labels share a top, controls a line and a height, each hint under its own control, the action level with the controls; wraps into lines (the action last) and stacks on a phone; the fields keep their order for Tab | `children` (the fields), `action` |
| `Picker` | where you are in a series as a boxed control with a caret ("09 / 13 Abilities"): a form's step picker in an `ActionBar`'s `grow`, which it fills; a link to the map of the steps, or a button that opens a list; under 30rem of bar its name is heard, not drawn | `label`, `count`, `href`, `onclick`, `expanded`, `controls`, `aria-label` |
| `Pips` | a small count you read at a glance, a pip for each of `max` with the first `value` lit; past the budget the pips over it are hatched after a gap (`tone="warning"`: in the warning colour); decoration, always beside its count in words | `value`, `max`, `first` (the pips that start a group), `tone`, `children` (the words) |
| `Slot`, `Slots` | a socket that holds one thing or nothing (an aug in a slot of the body, a line of an inventory): read, an entry of a list with its label, value and facts apart; with `options`, a `select` whose options say their label and facts, the chosen one's facts again under it. `Slots` lays them out: lines, a body read (`body`) or a body chosen (`controls`) | `Slot`: `label`, `index`, `value` (bindable), `meta`, `options` (`{ value, label, meta? }`), `name`, `error`, `wide`, `emptyLabel` (`Empty`), `onchange`. `Slots`: `children`, `layout`, `label` |
| `LinkTabs` | a row of links, one of them current, which wraps and never scrolls; `upright`, numbered steps one under another with a state each (done, to fix, a warning, changed), in groups | `items` (`{ href, label, index?, state?, stateLabel?, group?, meta? }`: `meta`, words seen after the state's mark, a done step's "3 learned"), `current`, `upright`, `label`, `doneLabel` (`Filled in`), `changedLabel` (`Changed`), `notSavedLabel` (`, not saved`) |
| `Plate` | the head of a record's screen: its picture (a `Portrait`), its name as the screen's heading with whose it is, a line, chips (or an operator's words in their place) and its actions, which go to two lines and then one as it narrows | `name`, `level` (1), `picture` (`{ src, alt }`), `kicker`, `line`, `chips` (`ChipProps[]`), `operator`, `actions` |
| `Doors`, `Door` | a section's destinations as a grid of links, each a box with its name, its counts each on a line, a sentence and a chevron; in groups with a name | `Doors`: `children`, `label`, `level` (3), `columns` (`auto`, or `one`: one door to a line at any width). `Door`: `href`, `title`, `meta` (a string or lines), `says`, `children` (its glyph) |
| `Table` | the rows of a record kind in a real table that stacks where it does not fit; a checkbox a row to choose them, a row's refusal under it, or plain with nothing to choose | `columns` (`key`, `label`; the first is the names'), `rows` (`name`, `href`, `value`, `checked`, `cells`: words, a link `{ text, href }` or a snippet), `selectable` (the name the checkboxes post), `refusals` (by a row's `value`), `plain`, `chooseLabel` (`Choose`) |
| `Loading` | a pulsing ring and a polite status | `label` (`Loading`) |
| `GameLayout` | the fixed, full-screen box a game plays in; the document does not scroll while it is in the page | `children` |
| `AmbientBackground` | a still grid and a slow drift of motes in `--dcg-ambient-1` and `-2`, filling its positioned parent. It pauses while a dialog or overlay covers the page, while the tab is hidden, and under reduced motion. Set its layer with `--dcg-z-ambient` (`<AmbientBackground --dcg-z-ambient="-1" />`) | none |
| `StaticPage` | a reading page: a back link, the title, one column. No background, no document title | `title`, `backHref`, `backLabel` (`Back to home`), `navLabel` (`Page`), `children` |
| `ErrorScreen` | the error layout, covering the viewport, with a way home (the shared `Button`). No document title | `message`, `homeHref`, `homeLabel` (`Back to home`), `title` (`Signal lost`) |
| `Toast` | one short line at the bottom centre; an error is an alert with a dismiss button. The caller owns the timer | `message` (empty hides it), `tone` (`'status'` or `'error'`), `ondismiss`, `dismissLabel` |

**The book's pieces.** `Sheet`, `Skill`, `Ability`, `ApChip`, `RollTheDie`, `SkillChain`, `SpecialtyIntro`, `SpecialtyCard`, `ClassTag`, `Outcomes`, `RollTable`, `Callout`, `Definition`, `Steps`, `StatBlock`, `StatStrip`, `GlanceTile`, `Entry`, `EntryField`, `FactionCard`, `ChoiceCard` and `Section` are the Dimm City books' print look as components: silhouettes, bands, rails and labels, in the colours of whichever look they stand in (the new `print` theme matches the books most closely). They work on their own; import `@dimm-city/ui/game/specialties.css` after `game/theme.css` to give them the ten specialties' colours and shapes, chosen by `data-dc-specialty` on the piece or any ancestor:

```svelte
<script lang="ts">
	import '@dimm-city/ui/game/specialties.css';
	import { SkillChain, Skill, Ability } from '@dimm-city/ui/game';
</script>

<div data-dc-theme="print" data-dc-specialty="augmerc">
	<SkillChain title="Cybernetic Commando" code="AM-1" steps={['Iron Reflex', 'Overclock']}>
		<Skill title="Iron Reflex" tier="Tier 1" flavor="Faster than the thought.">
			<Ability cost={1}>Act before the roll is called.</Ability>
			<Ability cost={2} kind="variable">Spend up to X more.</Ability>
		</Skill>
		<Skill title="Overclock" tier="Tier 2" kicker="Burns bright.">
			<Ability cost={0} kind="free">Reroll once.</Ability>
		</Skill>
	</SkillChain>
</div>
```

The names are `augmerc`, `proxy`, `streetwarden`, `gutterdruid`, `cybersurgeon`, `wirephreak`, `technosorcerer`, `etherlock`, `dualist` and `generalist`. Without the file, or without a specialty, a piece draws the book's near-black bar on a plain rectangle. Every piece is in the screen kit's Book group (`/game/kit?group=book`); the details are in [docs/design.md](docs/design.md) §5.2.

Library code cannot call SvelteKit's `resolve()`: pass `backHref` and `homeHref` already resolved.

While a `Dialog` is open, the page behind it is inert. A `Toast` shown then is drawn above the dialog, but a screen
reader does not hear it, and its dismiss button cannot be reached until the dialog closes. A message that arrives while
a dialog is fading out (a confirmation's "Save deleted") waits until it has closed, so it is heard.

### Button and ButtonRow

The website's buttons, the same pixel for pixel. A bundler keeps the CSS of the components you import, and no other.

```svelte
<script lang="ts">
	import { on } from 'svelte/events';
	import { Button, ButtonRow } from '@dimm-city/ui';

	const start = (node: HTMLElement) => on(node, 'click', () => console.log('start'));
</script>

<ButtonRow>
	<Button {@attach start}>Start</Button>
	<Button variant="secondary" href="/rules">Rules</Button>
</ButtonRow>
```

`Button` is a `<button>` (type `button` by default), or a link when it has an `href`. Its props: `variant`
(`'primary'` or `'secondary'`), `tone` (`'danger'`: the answer that destroys, in the danger colour), `type`, `form` (the id of the form a button outside it belongs to; never with `href`), `disabled`, `href`, `external` (opens a new tab, and says so), `download`,
`back` (the mark goes before the label). It takes no `onclick`, `class` or `style`: give it an action with
`{@attach}`, and change its look with the `--dc-button-*` tokens. It passes `aria-*` and `data-*` through. A disabled
link loses its address and ignores clicks. `ButtonRow` lays its buttons out in a row that wraps; `align="center"`
centres them.

`Pagination` is the way through a long list whose page is in the address:

```svelte
<Pagination page={2} pages={7} href={(page) => `?page=${page}`} label="Pages of people" />
```

It draws "Page 2 of 7" and the links "Previous" and "Next", and nothing for a list of one page. `compact` is the form
for a list in a panel: "Page 2 / 7" between two arrows, and at an end of the list a quiet mark that is no control, a span that says `noPrevious` or `noNext` to a
screen reader.

`Combobox` is a text field that offers suggestions and takes the visitor's own words:

```svelte
<Combobox label="Species" name="species" options={species} bind:value hint="One of the list, or your own." />
```

Without JavaScript it is a text field the form sends as typed. With it, typing shows the options that match (only
while the field has the focus: an input a script sends, to restore a kept copy, changes the value and opens nothing), the arrows
move, Enter or a tap takes one, and a line under the field says whether the value is from the list. Give it `keyOf` to
match the way your server compares values (the default trims and lowers the case).

`Field` with `type="file"` is the browser's file field, which takes a file chosen or dropped on it:

```svelte
<form method="POST" enctype="multipart/form-data">
	<Field
		label="Picture"
		type="file"
		name="picture"
		accept="image/jpeg,image/png"
		maxBytes={10 * 1024 * 1024}
		required
	/>
</form>
```

A page cannot fill in a file field, so it has no `value` binding: `onchange` gives the browser's value (the file's
name), and the form sends the file. Its button has the secondary `Button`'s look. `maxBytes` is the largest file it
takes: a larger one is refused as it is chosen, with "The file is over 10 MB. Choose a smaller one." on the field, and
the browser will not send the form while it holds it. Without `maxBytes` there is no limit. The check runs in the
browser only: check the size on the server too, with the same number, for a visitor without JavaScript.

A `Field` that stands outside its form (a side panel's, say) takes `form`, the form's id, as a `Button` does.

## The tokens

| Group | Tokens |
| --- | --- |
| Surfaces | `--dc-surface-page`, `-raised`, `-sunken`, `-overlay` |
| Text | `--dc-text-body`, `-strong`, `-muted`, `-title`, `-heading`, `-label`, `-on-accent` |
| Action | `--dc-accent`, `-accent-plate`, `-accent-alt`, `-accent-alt-plate`, `--dc-link`, `-link-hover`, `--dc-focus` |
| Lines and status | `--dc-border`, `-border-strong`, `--dc-rule-accent`, `--dc-danger`, `--dc-success` |
| Fonts | `--dc-font-title`, `-heading`, `-body`, `-label`, `-logo`, `-code` |
| Type (whole `font` values) | `--dc-type-title`, `-title-banner`, `-heading`, `-subheading`, `-lead`, `-body`, `-small`, `-label`, `-code`, with tracking and case tokens |
| Space and layout | `--dc-space-xs` (4px) to `-5xl` (128px); `--dc-frame-max`, `-frame-gutter`, `--dc-measure` (58ch), `--dc-target-min` (44px) |
| Motion | `--dc-dur-state` 120ms, `-enter` 200ms, `-overlay` 300ms, `-beat` 400ms; `--dc-ease-enter`, `-exit` |

## Development

```sh
npm install
npm run dev            # the demo: every token in the brand look and the three themes
npm test               # unit tests (tokens, fonts, motion)
npm run check          # svelte-check
npm run lint           # Prettier and ESLint
npm run package        # svelte-package, then publint --strict
npm run check:publish  # @arethetypeswrong/cli on the packed package
npm run test:browser   # Playwright: the tarball tests and axe on the demo (run npm run package first)
```

Until the Dimm City website reads its tokens from this package, the website's token file is the master. Before each
release, compare the two: `npm run compare-core -- <path to the website's tokens.css>`. The same holds for `Button`
and `ButtonRow`: run the website package's demo and this one, then `npm run compare-reference --
http://localhost:4330/reference/actions http://localhost:4331/reference/actions` compares every button pixel for
pixel at 375 and 1440 px (see the script's header). For `Card` and `Grid`, compare `/reference/containers` the same way,
after copying dimm-city-web's `static/images/districts` into `static/images/districts` (git ignores it).

The book's pieces, the `print` look's colours and `game/specialties.css` were ported from the Gutterpress print plugin
(`gp-dimm-city`), and the plugin stays the master of that look. `npm run compare-plugin -- <path to a checkout of
gp-dimm-city>` reports where the two have drifted: a colour or a specialty's value that differs, and any entry the
plugin's catalogue (`components.yaml`) has gained or lost. `scripts/plugin-map.json` records what was taken from where:
each of the plugin's entries and the piece that draws it here (or that it is print only, or not ported yet), the
differences kept on purpose with their reasons, and the plugin version last reconciled. Run it before a release and
whenever the plugin changes; for each line it prints, change the library to match or record the difference in the map.
Each ported piece's own comment names the plugin entries it draws (a test holds the two together).

Releases: bump `version`, add a CHANGELOG entry, merge, then push the tag `v<version>` on `main`. The `publish.yml`
workflow publishes to npm with trusted publishing and provenance; no token is stored anywhere.

This repository was called `dimm-city/game-components`; GitHub redirects the old address. Nothing was published under
that name. The old `@dimm-city/components` npm package is deprecated; use this one.

## Licence

The code is MIT ([LICENSE](LICENSE)). The fonts are shipped under their own licences, each beside its files:
Creaturepunk (CC BY 4.0), Titillium Web and Tomorrow (SIL Open Font License 1.1), and lixdu (its designer's licence).
