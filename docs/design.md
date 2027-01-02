# @dimm-city/ui: design

Status: 0.1.0 (the core, `Button`, `ButtonRow`, `Card`, `Grid`, the game fonts, `game/theme.css`, `Loading`, `Toast`, `Dialog`, `ConfirmDialog`, `Overlay`, `Caption`, `GameLayout`, `AmbientBackground`, `StaticPage` and `ErrorScreen`) implemented, December 2026, and the form controls `Field`, `Switch`, `Range`, `Meter` and `PickOne` (unreleased), and `GoogleSignIn`, `Pagination` and `Combobox` (unreleased), and the `print` look and the book's pieces (`Sheet`, `Skill`, `SkillChain`, `Outcomes`, `Callout`, `Entry`, `Section` and the rest of §5.2) with `game/specialties.css` (unreleased); the other components follow in
the steps of §8.

Svelte, SvelteKit, svelte-package, `package.json` and npm statements were checked on 2026-12-12 against these sources:

- svelte.dev `/llms-full.txt`: "Packaging", the `invalid_bundler_config` error, and custom properties on components;
- the versions current on 2026-12-12: svelte 5.60.2, @sveltejs/kit 3.5.2, @sveltejs/package 3.0.3, publint 0.3.25,
  @arethetypeswrong/cli 0.18.6, vite 8.4.2 (checked with `npm view`);
- docs.npmjs.com: `/trusted-publishers`, `/generating-provenance-statements`, `/cli/v11/commands/npm-trust`, `/cli/v11/configuring-npm/package-json`,
  `/creating-and-publishing-scoped-public-packages`, `npm-deprecate`;
- docs.github.com: "Renaming a repository".

## Summary

| Question | Answer |
| --- | --- |
| What is it? | The Dimm City design library: one public package with the brand's tokens, themes and fonts (plain CSS), Svelte 5 components shared by the site and the games, and game-only components |
| Who uses it? | The Solo RPG first; then dc-cyberwar (a card battle game), the Portal (the virtual tabletop), the Inkelos story template (CSS only), later mini games, and the Dimm City website |
| Whose values? | The Dimm City website's: its palette, type, space, themes and fonts. The motion scale comes from the Solo RPG |
| How does a game keep its look? | One small theme file in the game's repo that changes a few tokens and sets game-only ones (§4) |
| Where it lives | this repo, which publishes on a `v*` tag with npm trusted publishing |
| What it is not | The website's page layout components (page header, section, prose, menu, footer) and the Console's components stay in the website until another project needs them. The names `/web` and `/console` are reserved for them |

---

## 1. Layers

| Import | Layer | What it holds |
| --- | --- | --- |
| `@dimm-city/ui/core.css` | core | the whole core in one file: `@import './tokens.css'; @import './fonts.css';` (§3.3) |
| `@dimm-city/ui/tokens.css` | core | the brand's custom properties: primitives, semantic roles, motion, themes, and the shape tokens of the shared components (§2) |
| `@dimm-city/ui/fonts.css` | core | `@font-face` for the four brand families, by relative URL. Opt-in |
| `@dimm-city/ui/fonts/*` | core | the font files and their licence files |
| `@dimm-city/ui/focus.css` | core | the focus mark for an app's own controls (§3.4); the library's components load it themselves |
| `@dimm-city/ui` | shared components | Svelte components used by the site and the games: `Button`, `ButtonRow` first; `Card`, `Grid` next; and `motion` (durations and easings in JS) |
| `@dimm-city/ui/game` | game | game-only Svelte components (§5.2) |
| `@dimm-city/ui/game/theme.css` | game | game-only tokens (`--dcg-*`), built on core ones, and a relative import of the vendored augmented-ui sheet the game frames need |
| `@dimm-city/ui/game/night.css` | game | opt-in: the core's four surface roles mapped to the screen kit's night (`--dcg-surface-*`) and the danger plate, for a game interface that is dark only (the Console); `var()` values only. It applies on a root with no look (`:root:not([data-dc-theme])`): under a look on the root, paper's above all, it does nothing (paper makes the overlay the panel's surface, and night the panel's surface the overlay). The kit page shows it, and without it (`?night=off`), through axe |
| `@dimm-city/ui/game/base.css` | game | opt-in, after `game/theme.css` and `game/night.css`: the bare elements of a game interface that is dark only (the Console): headings in the core's type roles, links in `--dc-link`, `img` inside its box, border-box sizing. Every rule is in the cascade layer `dcg-base`: a rule in no layer, which is how every piece and `game/book.css` is written, always wins over it, so it only fills in what nothing else styles. `test/console-css.test.ts` holds it to that |
| `@dimm-city/ui/game/console.css` | game | opt-in, after `game/base.css`: the looks of a Console's frame, keyed on `data-dc="console-..."` hooks (the header names them: `console-frame`, `-strip`, `-up`, `-system`, `-menu`, `-decks`, `-screen`, `-title`, and the small pieces). The site writes the markup and keeps every layout declaration (grid, size, place, overflow, the queries and containers that move a part); this file holds colour, face, border, shadow, fill, cursor, list marks and motion, in the same order and weight as the site's own class rules it replaces. Properties are held to that list by `test/console-css.test.ts`; a class selector or a layout property fails it |
| `@dimm-city/ui/game/specialties.css` | game | opt-in, after `game/theme.css`: the ten specialties' colours, bands and silhouettes as `--dcg-spec-*` custom properties on `[data-dc-specialty]`, for the book's pieces (§5.2). Draws nothing itself |
| `@dimm-city/ui/game/book.css` | game | the book's look, keyed on the Gutterpress plugin's own classes: the rules the book's pieces draw with, and the same rules for the HTML the plugin writes when a site renders the authors' markdown (§5.2, "One set of rules"). After `game/theme.css` (and `game/specialties.css`); no scope needed. Each piece imports it itself |
| `@dimm-city/ui/game/fonts.css`, `@dimm-city/ui/game/fonts/*` | game | the games' number faces, Share Tech Mono (HUD numbers) and DSEG7 (the LED readout), with their licence files. Opt-in |
| `@dimm-city/ui/game/dice` | game, later | dice, with dice-box as an optional peer |

**Public file paths.** A CDN serves files by path, not through `exports`, so these paths in the package are public and
covered by semver like the `exports` entries (§7.2): `dist/core/core.css`, `dist/core/tokens.css`,
`dist/core/fonts.css`, `dist/core/fonts/**`, `dist/game/theme.css`, `dist/game/night.css`, `dist/game/base.css`, `dist/game/console.css`, `dist/game/specialties.css`, `dist/game/book.css`, `dist/game/fonts.css`, `dist/game/fonts/**`.

The dependency runs one way: shared components read only core tokens; game components read core tokens and `--dcg-*`.
Lint checks it (§6.3).

---

## 2. The token file

### 2.1 Format

One plain CSS file of custom properties, `src/lib/core/tokens.css`. No JSON token format and no build tool: every user
reads CSS, including a plain-HTML story template.

```css
/*
 * @dimm-city/ui core tokens
 * OWNS: the Dimm City brand's custom properties: primitives, semantic roles, motion, the shape
 *       tokens of the shared components, and the paper, neon, print and system themes.
 * MUST NOT CONTAIN: @import, @font-face, @layer, or any selector that styles an element. Only
 *       custom properties, inside :root, [data-dc-theme=...] and @media wrappers.
 */
:root {
	/* 1. PRIMITIVES (private: read only inside this file) */
	/* 2. SEMANTIC (public: the roles components read) */
	/* 3. MOTION (public) */
	/* 4. SHARED COMPONENTS (public) */
}
/* 5. THEMES */
[data-dc-theme='paper'], [data-dc-theme='system'] { /* roles */ }
[data-dc-theme='neon'] { /* roles */ }
[data-dc-theme='print'] { /* roles */ }
@media (prefers-color-scheme: dark) { [data-dc-theme='system'] { /* the neon roles again */ } }
```

Rules (a test enforces the first three):

- only custom properties, inside `:root`, `[data-dc-theme=…]` and `@media`;
- no `@import`, no `@font-face` (fonts are opt-in in `fonts.css`), no element selectors;
- unlayered: a project imports the library's CSS first and its own theme after it;
- every name starts `--dc-` (core and shared components) or `--dcg-` (game). A project defines no `--dc-` name of its
  own; it may only set the library's;
- primitives (`--dc-palette-*`, `--dc-family-*`, `--dc-size-*`) are private. Components and projects read roles.
  Renaming a primitive is not a breaking change; renaming a role or a shared-component token is;
- a type token is a whole `font` value: components write `font: var(--dc-type-body)`.

### 2.2 What the core holds

| Group | Tokens |
| --- | --- |
| Palette (primitive) | `--dc-palette-yellow` `#ffd700`, `-yellow-deep`, `-magenta` `#d946ef`, `-magenta-deep`, `-cyan` `#00ffff`, `-green` `#27fd65`, `-red` `#ff485a`, `-grey-0` to `-grey-9` |
| Families (primitive) | `--dc-family-creaturepunk`, `-lixdu`, `-tomorrow`, `-titillium` |
| Size ramp (primitive) | `--dc-size-1` to `-9`; the five largest grow with the screen (`clamp()`) |
| Surfaces | `--dc-surface-page`, `-raised`, `-sunken`, `-overlay`; `--dc-scrim` (`rgb(0 0 0 / 55%)`, what dims the page behind a menu or panel; every look); it sits only behind an opaque panel, and text never sits on it |
| Text | `--dc-text-body` `#c7c7cc`, `-strong`, `-muted`, `-title`, `-heading`, `-label`, `-on-accent`, `-on-danger` |
| Action | `--dc-accent`, `-accent-plate`, `-accent-alt`, `-accent-alt-plate`, `--dc-link`, `-link-hover`, `--dc-link-underline-offset` (0.18em: a project sets `text-underline-offset` to it on every underlined link; the library's components draw none), `--dc-focus`, and the focus mark's `-focus-width` (2px), `-focus-offset` (3px), `-focus-mark` (10px), `-focus-text-mark` (6px), `-focus-text-gap` (4px), `-focus-link-gap` (7px), `-focus-room` (5px), `-focus-link-marks`, `-focus-text-marks` (per theme), `-focus-layer`, `-focus-forced` (`Highlight`) |
| Lines | `--dc-border`, `-border-strong`, `--dc-rule-accent`, `--dc-hairline-width` (1px: a box's edge, a divider) |
| Status | `--dc-danger` `#ff485a` (a cool signal red, 6.0:1 on the page; paper `#ac1922`, the same hue deepened to a crimson, 5.8:1; neon `#ff485a`; print `#901a12`, the books' red, 5.2:1 on the wall; never the accent), `--dc-success` `#27fd65` (a spring green; paper `#046b25`, the same hue deepened, 5.4:1; print `#30461e`, the books' green, 6.0:1 on the wall). The two are tuned to the brand's yellow, magenta and cyan: the red stands clear of the yellow (so danger never reads as a deeper warning) and is as light as the magenta; the green is no more saturated than the magenta. Information takes the link colour, a warning the accent, an error `--dc-danger`; a destructive confirm takes the danger fill and the `--dc-text-on-danger` label (dark on neon's red, white on paper's and print's deep red) |
| Warning | `--dc-warning`: the accent's colour in every look, `#ffd700` (brand and neon, 12.4–14.1:1 on their surfaces), paper `#8a0a9a` (6.5–7.0:1) and print's amber `#5c3c10` (5.8:1 on the wall, 10.0:1 on the sheet); a test keeps it at 4.5:1 or more on the page and overlay surfaces of every look. A mark or a line beside the text (a toast's edge and triangle, a passage's left rule), never a fill, so it needs no on-colour and never stands in for a primary Button |
| Font roles | `--dc-font-title` and `-heading` (Creaturepunk), `-body` (Titillium Web), `-label` (Tomorrow), `-logo` (lixdu), `-code` (`monospace`) |
| Type roles | `--dc-type-title`, `-title-banner`, `-heading`, `-subheading`, `-lead`, `-body`, `-small`, `-label`, `-code`, with their tracking and case tokens. A title or heading takes the heading tracking, word-spacing and case tokens together, and no `text-shadow`: glow belongs to frames and borders, and to at most one display title on a game screen (one layer, at most `0 0 8px` at 35% alpha). A section heading inside a reading column is `--dc-type-subheading` in `--dc-text-heading`, never body size. A title that wraps keeps a clear gap between its lines: `--dc-type-title` and `--dc-type-title-banner` set line height 1.2, so Creaturepunk lines never touch |
| Space | `--dc-space-xs` (4px) to `-5xl` (128px) |
| Layout | `--dc-frame-max`, `-frame-gutter`, `--dc-measure` (52ch), `--dc-target-min` (44px) |
| Scheme | `--dc-color-scheme`: `dark`, `light` in `paper` and `print` (and light `system`); a `color-scheme` value for what the browser draws itself (a select's list, a scroll bar) |
| Motion | `--dc-dur-state` 120ms, `--dc-dur-enter` 200ms, `--dc-dur-overlay` 300ms (something opening: an `Overlay`, a `Dialog`, what a `Fold` holds, a `Combobox`'s list; and the focus marks arriving. What shuts takes `--dc-dur-enter`), `--dc-dur-beat` 400ms, `--dc-ease-enter` `cubic-bezier(0.22, 1, 0.36, 1)` (quint out: quick off the mark, then a long settle), `--dc-ease-exit` `cubic-bezier(0.32, 0, 0.67, 0)`. The same numbers are in `motion.ts`; a test keeps them equal |
| Shared components | `--dc-type-button` (and `-button-mark`, `-button-hint`), `--dc-button-*` (height, min-width, padding, border, radius, corner cut, fills, plates, stencil, marks, hint, disabled), `--dc-mark-out-*`, `--dc-button-row-gap`, `--dc-gap-actions`; `--dc-card-*`, `--dc-gap-grid-*`; the form controls' shapes: `--dc-field-*` (gap, row gap and bases, beside gap, padding, border width, error edge, chevron), `--dc-switch-*` (track, border, thumb inset, gap), `--dc-range-*` (track, border, thumb), `--dc-meter-*` (height, border, the fair and poor patterns), and `--dc-control-forced-*` (the system colours of a control's states in forced colours). Their colours are roles the components read themselves, so they follow a theme |

The values are the Dimm City website's, copied exactly from a named commit of its token file. Until the website reads
this file itself, a script compares the two before each release.

### 2.3 Breakpoints

Breakpoints are written in each `@media` or `@container` rule, never as tokens: CSS cannot read a custom property in a
media or container condition. This table is the one list of the package's own (the reference routes' demo blocks are
not listed); a new breakpoint, or a changed one, is added here in the same PR. A component's layout answers its own container (`@container`), so it fits wherever it is placed; only
the page frame, a full-screen game box, and input or window-height facts answer the viewport (`@media`).

| Value | Query | Where | What changes |
| --- | --- | --- | --- |
| 15rem | container `dcg-toasts`, under | `ToastCard` (in `ToastRegion`) | large text on a phone: a warning, error or dismissable toast puts its mark and dismiss button on the first row and its text across the whole width below |
| 16rem | container, under | `Field` (a select) | a narrow field, as on a phone with large text: the select's side padding drops to `--dc-space-xs`, so its value shows whole |
| 12rem | container, under | `PickOne` (its tile row) | large text on a phone: a tile's side padding and mark gap drop to `--dc-space-xs`, so its label's longest word fits beside the mark |
| 18rem | container, under | `Dialog` (compact) | large text only: the footer and its buttons narrow their padding, mark gap and tracking, so a word fits beside the mark |
| 26rem | container, from | `Card` (row layout) | a card with buttons and no picture puts the buttons beside its text |
| 29rem | container, under | `Dialog` (compact) | the answers fill their rows, as a `ButtonRow` does on a phone |
| 30rem | viewport width, up to | `ButtonRow` | on a phone the buttons stack and fill the row |
| 30rem | viewport width, from (with fine hover) | `Button` | a button shows its keyboard hint |
| 39.75rem | container `dc-lead`, from | `Card` (pictured lead) | the lead card puts its picture beside its text; it is Grid's 40rem less the card's edge, so both change at one width |
| 40rem | container, from | `Grid` | two columns (each at least 19rem); a three- or four-column set also shows two columns until its own width, with an odd first card across the row |
| 52rem | container, from | `Grid` (three, no picture) | an odd set of equal cards takes three columns from here (one to a row from 40rem) |
| 54rem | container, from | `Grid` (`roomy`) | two columns, each card at least 26rem |
| 60rem | container, from / under | `Card` | a wide card with buttons and no picture puts them beside its text; under it, three or more buttons stand one to a line |
| 64rem | container, from | `Grid` | three columns (six tracks, a card across two) |
| 72rem | container, from | `Grid` | four columns |
| 450px | viewport width, up to | `AmbientBackground`; `GameLayout` | the grid's cell is 25px; the game box lets toolbar elements stand out of it |
| 500px | viewport height, up to | `Dialog` | a short window: the dialog takes the height less 8px, its header and footer slim down |
| 600px | viewport height, up to | `GameLayout` | a short window: as at 450px wide |
| 640px | viewport width, up to | `Dialog` (default size) | on a phone the dialog takes the whole screen, without its frame |
| 768px | viewport width, from / up to | `tokens.css`; `AmbientBackground` | the frame's gutter is 24px from here; below it the ambient grid's cell is 30px |
| 1600px | viewport width, from | `tokens.css` | the frame is 1384px wide (1336px of page) |

Container values are in rem, so they follow the reader's text size; the viewport values in px come from the
website's frame (768px, 1600px) and the Solo RPG's game box and dialogs (450px to 640px).

**The website's breakpoints** (dimm-city-web `8da56c3`; they stay in its code until it moves to the library; `pkg/`
is its component package). Its container queries in `Card` and `Grid` are the ones above; `Facts` adds 13rem and
35rem. The old component folders in its package (`max-width` 768px seventeen times, 1024px and 400px) are left out:
the website's W2 step deletes them.

| Value | Query | Where | What changes |
| --- | --- | --- | --- |
| 359px (22.4375rem) | width, up to | `pkg/` Footer, Navigation, Prose | the footer groups; the Menu toggle shows its icon alone; table cells closer still |
| 480px (30rem, 30em) | width, up to / from | `pkg/` ButtonRow; PageEnd | buttons stack and fill the row; Previous and Next as wide as the wider one |
| 600px | width, from | tokens.css; `pkg/` Contents (600–899px) | the menu panel narrower than the screen; the contents list in two columns |
| 640px (40rem, 40em) | width, up to / from | `pkg/` Prose; HeroSignals; PageEnd | table cells closer; the hero chips wrap from the left; Previous and Next on one line |
| 688px (43rem) | width, from | shop page | the row of jump links hides once the cards stand two to a row |
| 700px | width, up to | InkPlayer | the story text takes the width, the cover is fainter, the facts stack |
| 720px | width, from | `pkg/` PageHeader; the Spore page | the feature header's picture stands beside the text (below it, an upright 3/4 picture) |
| 768px | width, from | tokens.css; `pkg/` PageHeader, Navigation, Footer | the frame's gutter is 24px; the header's spacing; the bar's row; the footer's groups in columns |
| 900px | width, from | `pkg/` Contents, Split, SiteMap, PageHeader; MarkdownPage; StoryLibrary | the contents beside the text; two columns (11fr/9fr); the site map in columns; the banner's title beside its introduction; related pages as buttons |
| 1100px | width, from | `pkg/` Section (`beside`) | a section's heading and its text side by side |
| 1160px | width, from | ToolDownloads | the download channels side by side |
| 1280px (80em) | width, from | `pkg/` Navigation | the bar's own links show in the bar |
| 1600px | width, from | tokens.css | the wider frame (1336px of page) |
| 30em | height, over / up to | `pkg/` Navigation; tokens.css | the bar sticks to the top and the menu's title stays put; below it, the scroll offset for a bar that scrolls away |
| 42rem / 44rem | height (from 900px wide) | `pkg/` Contents; Split | the contents stand closer in a short window; the side column stays in view |
| 43.75em | width and height, up to | InkPlayer | a short phone: the picture's caption is for screen readers only |

The same width is written in several units today (640px is `40rem` and `40em`; 359px is also `22.4375rem`). When the
website moves to the library, a width the two share takes the library's rem value.

---

## 3. Themes and fonts

### 3.1 Themes

An element with `data-dc-theme` and everything inside it takes that look, by redefining the **same** semantic roles.

| Theme | What it is |
| --- | --- |
| (none) | the brand's dark look, on `:root` |
| `paper` | light: paper `#e9e6e0`, ink `#1e1d1c`, purple and blue accents |
| `neon` | dark, for reading: `#0d0e12`, grey text `#c7c7cc`, yellow headings, cyan links, magenta rules |
| `print` | light, the Dimm City books' own palette: a white sheet (`#ffffff`) on a grey wall (`#c8c5bf`), ink `#1e1d1c`, deep magenta `#690045` titles and accent, blue `#14516e` headings and links, yellow `#ffd700` second fill. Its own look: `system` never picks it |
| `system` | `paper`, or `neon` where the device asks for a dark look |

A theme block sets only the roles its readers read; any other role keeps the brand's value. A new theme is a release of
this library. `print` is the colours of the Dimm City print plugin (`styles/dc-palette.css`) through the same roles; its text stands on the wall as well as on the sheet, so every text role holds 4.5:1 on `#c8c5bf` and on white. Its primary button is the deep magenta with a white label (12.4:1), with the near-black magenta plate `#2a001c`; its secondary is yellow with an ink label (12.0:1) on the deep yellow plate `#7a6600`. Every theme sets `--dc-link-hover`, because the brand's white would vanish on paper: a hovered link is
white in the brand's look and in `neon`, and paper's strong text, ink `#1e1d1c`, on `paper`; at least 4.5:1 on the page
and never the resting link colour. A button's fills are set again by each theme (`--dc-button-fill`, `--dc-button-alt-fill`), so a button takes the look wherever `data-dc-theme` sits: purple with a white label on `paper` (8.11:1), the secondary's magenta with a dark label (`--dc-button-alt-text`, `#0a0a0a`, 5.73:1), and on hover a black label (`--dc-button-text-hover`) on the white fill (21:1) in the dark looks, a white label on the ink in `paper` and `print` (`--dc-button-fill-hover`, `--dc-button-alt-fill-hover`), where white would vanish on the light surfaces; a test holds the hover fill at 3:1 or more against the look's page and raised surfaces; a test checks every look with the theme on `:root` and inside the page, at least 4.5:1. A game's own look is not a theme here; it lives in the game's repo (§4).

### 3.2 Fonts

`fonts.css` declares the four brand families with relative URLs to `./fonts/`, which svelte-package copies as they are
and the bundler fingerprints:

| Family | Role | Licence (shipped beside the files) |
| --- | --- | --- |
| Creaturepunk | titles and headings; one weight, 400: ask for 400 and set `font-synthesis-weight: none` on the root, so no browser fakes a bold; a second face from Tomorrow Bold supplies the glyphs it lacks | CC BY 4.0 |
| Titillium Web | body text; basic-Latin and Latin-ext subsets, 400, 600, 700 and 400 italic | SIL OFL 1.1 |
| Tomorrow | labels and buttons; 400, 500, 700 | SIL OFL 1.1 |
| lixdu | the logo only; Tomorrow Bold fills the glyphs it lacks | its designer's licence |

Display faces and typed text. A title made of text a user types (a session name, a player name) is set in Tomorrow
(the label role, or the dialog-title role), never in Creaturepunk or lixdu: neither has accented letters, and a fill-in
glyph from Tomorrow Bold inside brush lettering reads as a fault ("SEÑOR CAFÉ"). Titles the brand or a game's author
writes keep the display face. `Dialog` and `ConfirmDialog` set their `title` in the dialog-title role (Tomorrow), so a
typed name is safe there; `Card`, `GameCard`, `StaticPage` and `ErrorScreen` titles are display titles, for written
titles only.

No absolute `/fonts/` URLs and no Google Fonts requests. A project that hosts the fonts itself skips `fonts.css`.

### 3.3 Using the core without Svelte

The core is plain CSS and font files: no build step, no JavaScript, no Svelte. `svelte` is an optional peer, so
installing the package in a project without Svelte installs no Svelte.

| Way | What the project writes |
| --- | --- |
| `<link>` from a CDN, pinned to an exact version | `https://cdn.jsdelivr.net/npm/@dimm-city/ui@<version>/dist/core/core.css`, or `https://unpkg.com/@dimm-city/ui@<version>/dist/core/core.css` |
| `<link>` to a copy | copy `dist/core/` (the CSS and the `fonts/` folder together: font URLs are relative to `fonts.css`) |
| a bundler's CSS import | `import '@dimm-city/ui/core.css';`, or `@import '@dimm-city/ui/core.css';` in a processed CSS file |

The core ships no element rules: it defines roles and faces, and the page applies them
(`body { background: var(--dc-surface-page); color: var(--dc-text-body); font: var(--dc-type-body); }`). A
`data-dc-theme` of `paper`, `neon`, `print` or `system` on any element gives it that theme. A test of the packed tarball proves
all of this in a browser (§7.1).

---

### 3.4 Focus: target marks

Keyboard focus shows only at a control's four corners, like a HUD lock-on. The line is 2px of `--dc-focus` (yellow),
`--dc-focus-offset` (3px) outside the control. Top-left and bottom-right get 10px L-brackets (`--dc-focus-mark`). Top-right and bottom-left always show a 45° edge with short stubs: the host's own cut carried out to the line, or on a square box a small cut that clears its corner, so the marks still spell out the plate's silhouette. A link never takes an
outline. A standalone link (a nav or bar item, a footer list, a menu, a back link) gets the four brackets: 3px clear above and below its box and 5px clear at each side (the image stands out `--dc-focus-room` and `--dc-focus-link-gap`, 7px), because a bare link has no padding and its letters would
otherwise touch the brackets. A link drawn as a bordered tag or pill is a host instead and drops any outline rule of its own; its marks stand 3px off its box (for a small chip, the 44px target round it). A card title is marked by its card: a link inside a `data-dc-focus="within"` host takes no marks of its own, so
one focus never shows two sets. A link in running text gets ticks at top-left and bottom-right (the plate's two square corners) on every line
it covers: 6px ticks (`--dc-focus-text-mark`) whose outer edges stand 4px to each side (`--dc-focus-text-gap`, inside a word space), 1px above the line and 4px below it, so the link's underline and a comma or full stop after it stay 1.5px clear and lines never collide. Nothing shifts. There is no glow, `filter`
or `box-shadow`. Hover changes a control's fill or text; focus adds the marks outside it.

Construction: one pseudo-element per control, a filled box clipped to a ring with `clip-path: polygon(evenodd, …)`
whose outer and inner edges take the control's cut, then masked to the four corners. `focus.css` holds the one copy.
A host is any element with `data-dc-focus` (the control itself), `data-dc-focus="within"` (a wrapper round an input, a
select, a radio in a segment, or a card round its link: the marks show while something inside has focus; a host
inside a `within` host marks itself and the wrapper stays dark, so one focus never shows two sets) or
`data-dc-focus="text"` (a link in running text, or one that can wrap among words). A host cut at top-right and bottom-left says so with
`--dc-focus-host-cut`; a host with its own border says so with `--dc-focus-host-edge` (its border width), because the
offset is measured from the border's outer edge. Both describe one element and do not inherit, so a host inside a cut
or bordered host starts square. `Button` sets the cut to its corner cut plus its plate, so the marks
follow the face and the hard shadow together.

Links need no attribute: `focus.css` gives every `a[href]` and `[role=link]` that is not a host the marks, as a border
image (`--dc-focus-link-marks`, outset by `--dc-focus-room` above and below and `--dc-focus-link-gap` to each side) with `box-decoration-break: clone`, so each line box of a
wrapped link gets its own and no layout moves. A link inside a `p`, `blockquote`, `figcaption`, `caption`, `dd` or `td`,
or marked `data-dc-focus="text"`, takes the running-text ticks (`--dc-focus-text-marks`). An image cannot read
`--dc-focus`, so each theme sets both images in its own focus colour beside it, and a test keeps them equal. Loading
`focus.css` applies this to every link on the page; an app's own link outline rule of higher specificity still wins and
should go.

The marks need `--dc-focus-room` (5px) of unclipped room round each control: a container that clips (`overflow:
hidden`) cuts them. Every host and link keeps `scroll-margin: var(--dc-focus-room)`, so focus never scrolls a control
flush to an edge with its marks outside. A scroller that holds controls or links (a menu, a list) takes `data-dc-focus-room`: it then keeps `--dc-focus-room` plus 3px (8px) of `scroll-padding-block` and of `padding-block`, so a focused item, or the frame of a wrapper round a field, stops with its marks 3px clear of the scroller's edge, at the ends too. A scroll container that fades its edges keeps a `scroll-padding` at least as deep as the fade, unless the fade turns off while focus is inside it; then a focused item needs only `--dc-focus-room`. A scroll container cannot host its own marks: its overflow clips them and they scroll with its
content. Mark a non-scrolling wrapper round it, and frame its clip edge, never its padding, which scrolls with the
text. A scroller that holds controls or links takes `data-dc-focus="scroll"` on that wrapper: it marks only
when the scroller itself has focus (Firefox makes every scroll container a Tab stop), never for what is inside it. The frame takes the scroller's whole box (its negative margins move to the frame), so its marks never lie over the content. Where the frame's edge is the screen's, or a panel's border, a negative `--dc-focus-host-edge` stands the marks 3px inside it, clear of that border. `Card` clips with `overflow: clip` and an `overflow-clip-margin` of that room from its border box, and
stands its start marks off its bar (`--dc-card-edge-width`); a browser without
`overflow-clip-margin` or `:has()` (Safari) marks the card's title link with the standalone link's brackets instead,
never an outline. An input or a select cannot hold a
pseudo-element, so it needs a wrapper host.

A bar or toolbar whose last row ends at a rule keeps `--dc-focus-room` plus 3px (8px) between that row and the rule, so the bottom marks stop 3px above it. Its rows paint no background of their own (the bar carries it), so a row never covers the marks of the row under it. The bar takes `data-dc-focus-bar`: `--dc-focus-room` above its first row, 8px under its last, and transparent rows.

Over a drawing, a map or a picture (a canvas field, a text box on a canvas) the marks take a backing line: 1px of `--dc-surface-page` on each side of the 2px line, on the same corners and drawn under them, so they stay readable over any stroke. It is a flat line and part of the mark, not a glow or a shadow; in forced colours it is dropped. The host takes `data-dc-focus-backing` beside `data-dc-focus`; the line is its `::before`, so a host that draws its own `::before` cannot take it. All three attributes are opt-in, and their rules have zero specificity (`:where()`), so an app's own padding, `scroll-padding` or background wins without a bump. A demo at `/reference/focus-room`.

Where the visitor's own colours replace the site's (`forced-colors: active`), the marks paint in the system
`Highlight` colour (`--dc-focus-forced`) with `forced-color-adjust: none`; `clip-path` and `mask` keep their shape.
An app's own selected, on and pressed states follow the same system colours: a `Highlight` fill with `HighlightText` on
it (`forced-color-adjust: none`); off stays `Canvas` with a `CanvasText` line. A frame alone, a 1px border colour, or
`Highlight` text on `Canvas` is not a state.
Links never take an outline there either. The system colours do not reach inside an image, so a link's marks are redrawn
in `Highlight` (`forced-color-adjust: none`), the same size and gap as elsewhere. A standalone link draws its four
brackets on its own `::after`, round its box, and takes `position: relative` while it has focus. A link in running text,
or marked `data-dc-focus="text"`, draws its ticks on every line as backgrounds over a transparent border that an equal
negative margin takes back, keeps its own padding, and takes the system `LinkText` colour on `Canvas`, whatever the
app's own colour rules say. A current link (`aria-current`) takes a `Highlight` fill with `HighlightText` instead,
inside its padding, with the ticks just outside it.
Nothing moves, with three limits:

- A standalone link's box is one rectangle, so one that wraps is marked from the start of its first line to the end of
  its last. A link that can wrap among words outside a `p`, `blockquote`, `figcaption`, `caption`, `dd` or `td` (a list
  item that is a sentence) takes `data-dc-focus="text"`, and gets ticks in every look.
- A standalone link's own `::after` is hidden while it has focus, and the words after it close up. An icon goes in the
  link's markup or on `::before`.
- A running-text link's own side margin and border are set aside while it has focus, and a fixed size loses room to the
  ticks. The words after it shift (by twice a side margin), and a border or fixed size also moves the lines below by a
  few pixels. Keep them off links in running text: a link that needs them (a button-look link) is a host
  (`data-dc-focus`) or a `Button`.

A `Button`'s plate takes `ButtonText` there, never a palette colour, so a primary and a secondary look alike; a disabled button stays flat.
A `Card` keeps its left edge and takes a 1px `CanvasText` line all round (an inset outline: nothing moves), so it
stays a box when its fill is taken away.

Contrast against the page, panels and dialogs is 11.8 to 14.1:1. This meets WCAG 2.4.7, 1.4.11 and 2.4.11 (AA), not
2.4.13 (AAA): the marks cover about 30–50% of the perimeter.

**The marks arrive from where the focus was** (`focus.css`, CSS alone, no script). While something has focus, every host
after it in the document carries `--dc-focus-from: -1` and every host before it `1`; the focused host carries
neither. Each other host holds its marks ready, undrawn, `--dc-focus-travel` (10px) off their place on that side, so a
host that takes the focus settles them from there over `--dc-dur-overlay` (on `--dc-ease-enter`: most of the way in the
first 100ms, then a long settle) and fades them in over `--dc-dur-state`, so they are seen while they still move: down
from above after the control before it (Tab), up from below after the one after it (Shift+Tab, an arrow key back).
The direction is the document's order, so it is the same for an arrow key in a group and for focus a script moves.
The first focus on a page has nothing to come from and arrives in place. A link's marks (a border image, or ticks on
each line) do not move, since moving them would move the words. For the first 100ms or so the marks stand up to 10px past
`--dc-focus-room` on one side; `--dc-focus-travel: 0px` keeps them in place. Reduced motion: no travel and no fade.

In forced colours, decorative art behind text is not drawn (`display: none`), so text sits on `Canvas`. Chromium
(Edge, Chrome) paints a solid `Canvas` backplate behind text there, and over a picture those plates read as patched
blocks. Decorative art is cover art, ambient or animated backgrounds (`AmbientBackground`), a hero or scene image
that text sits on, and the shades and grain laid over them. Pictures that are content stay: card art, figures, story
and blog images, game boards, a drawing canvas. The browser already drops a gradient `background-image`; a `canvas`,
`img`, `video` or `url()` background is hidden by whatever draws it (the library hides `AmbientBackground`; an app
hides its own art). A mark drawn as a background colour (an accent bar, a dash, a diamond) is forced to `Canvas`
there and vanishes, and one laid over a border cuts it: it takes `CanvasText` instead.

## 4. How a game adds its look

```svelte
<!-- src/routes/+layout.svelte of a game -->
<script lang="ts">
	import '@dimm-city/ui/tokens.css';
	import '@dimm-city/ui/fonts.css';
	import '@dimm-city/ui/game/theme.css';
	import '../heist-theme.css';
	let { children } = $props();
</script>

{@render children()}
```

The theme file holds only where the game differs from the brand:

```css
/* src/heist-theme.css: a game called "Heist" */
:root {
	--dc-accent: #ff6a00;
	--dc-danger: #ff4d6d;
	--dc-type-title: 400 3rem / 1.2 var(--dc-font-title); /* a game screen is a fixed box: a fixed size */
	--dc-button-corner-cut: 0px; /* square plates */
	--dcg-ambient-1: #ff6a00;
	--dcg-ambient-2: #00e0a0;
}
```

| A game may set | How |
| --- | --- |
| a core role | on `:root`, or on its own root element (the Portal scopes to `.portal-container`) |
| fixed type sizes | by redefining `--dc-type-*` roles, not the `--dc-size-*` primitives |
| the shared components' look | `--dc-button-*` (later `--dc-card-*`), globally or on one instance: `<Button --dc-button-height="48px">`. Svelte wraps that instance in `<svelte-css-wrapper style="display: contents">` |
| game-only values | `--dcg-*` (§5.2) |
| light and dark | `data-dc-theme="system"` (or `paper`, `neon`, `print`) on its root |

```svelte
<!-- src/routes/play/+page.svelte -->
<script lang="ts">
	import { on } from 'svelte/events';
	import { Button, ButtonRow } from '@dimm-city/ui';
	import { GameLayout, AmbientBackground, Dialog, Toast } from '@dimm-city/ui/game';
	let rulesOpen = $state(false);
	let toast = $state('');
	// A Button takes no onclick: what it does comes in as an attachment
	const crack = (button: HTMLElement) => on(button, 'click', () => (toast = 'Vault cracked'));
	const openRules = (button: HTMLElement) => on(button, 'click', () => (rulesOpen = true));
</script>

<GameLayout>
	<AmbientBackground />
	<ButtonRow>
		<Button {@attach crack}>Crack the vault</Button>
		<Button variant="secondary" {@attach openRules}>Rules</Button>
	</ButtonRow>
	<Dialog bind:open={rulesOpen} title="Rules">Grab the loot, avoid the guards.</Dialog>
	<Toast message={toast} ondismiss={() => (toast = '')} />
</GameLayout>
```

---

## 5. Components

### 5.1 Shared: `@dimm-city/ui`

Components that the site and the games both use. Each starts as an exact copy of the Dimm City website's component of
the same name, with its API and its tokens, so the website can later import it from here without a visible change.

| Component | Replaces in the Solo RPG | When |
| --- | --- | --- |
| `Button` | `AugmentedButton`, `ContinueButton` | 0.2 |
| `ButtonRow` | `ButtonBar` | 0.2 |
| `Card`, `Grid` | (dc-cyberwar's Card and Grid) | 0.6 |
| `Field`, `Switch`, `Range`, `Meter` | the settings rows, `.cm-control`, `.cm-switch` and `.cm-range` (and the Portal's and dc-cyberwar's fields, switches, sliders and HP bars) | unreleased |
| `PickOne` | dc-cyberwar's hand-built selection tiles (the Start screen's kit size, deck strategy, target system and difficulty, and every variant's rival, level, kit and preset pickers), and the Inkelos template's `.choice` tiles | unreleased |
| `GoogleSignIn` | the Solo RPG's `.google-signin-btn` (SignIn.svelte) | unreleased |
| `Pagination` | (the Console's `Pagination`: the pages of a long list on the site) | unreleased |
| `Combobox` | (the Console's character form on the site: a suggested value or the player's own words) | unreleased |

`Card`, `Grid` and `Field` are size containers with no width of their own: their parent must give them one. A flex item centred
with `margin: auto`, or a grid's `auto` column, shrinks them to their other content. Give the wrapper `width: 100%`, or
the grid `grid-template-columns: minmax(0, 1fr)`.

`Button`: `variant: 'primary' | 'secondary' | 'outline'`; `tone: 'danger'` (the answer that destroys: `--dc-danger` fill, `--dc-text-on-danger` label, its plate 55% of the danger over black, read where it stands; a game sets `--dc-button-danger-fill` and `--dc-button-danger-plate` above it; `ConfirmDialog` uses it, and a site sets no button colour itself; a `secondary` danger keeps its face and the secondary's own label colour, an `outline` danger is the danger colour, its words and its line, on the page: every variant reads 4.5:1 for its words and 3:1 for its line in night, paper and neon); with `href` it is a link, without one a `button`; `type`, `form` (the id of the form a button outside it belongs to; never with `href`), `disabled`,
`external` (opens a new tab, shown and announced), `download`, `back`, `busy`, `hint`, `crossfade`, `children`. It passes through only `aria-*`,
`data-*` and attachments; no `class`, no `style`, and no `onclick`: what a button does comes in as an attachment
(`{@attach}` with `on` from `svelte/events`). Its whole look comes from `--dc-button-*` tokens. This is a deliberate
departure from the Svelte 5 norm of callback props, recorded in §6.5. It stays accessible because the element is a
native `<button>` or `<a>`; a disabled link drops its `href` and ignores clicks.

- **Roles.** At most one primary (yellow) per screen or per group: the action most people take next, even when it is the
  only button. Secondary (magenta) is an alternative beside a primary, or the repeated action of a set of equal items
  (cards, saves, pledge tiers), even when the set shows one item. Among saves, the most recent one's Continue is the
  screen's one primary, and its card comes first when the screen opens; every other save's Continue is secondary. A
  destructive action is never primary: its confirming answer takes the danger fill (§2.2). A
  setting that is on or off is a switch, not a Button whose variant swaps: turning settings on must never add a second
  primary. A button that returns the player to where they were (Back, Quit to the start, a dialog's safe answer) takes
  `back`, so its mark points back.
- **Tones are not actions.** A status tone (a warning toast's line and mark, a HUD cell in warning or danger) shows a
  state. It does not count toward the one primary (yellow) per screen, and a yellow heading beside a warning toast is
  allowed.
- **Outline.** `variant="outline"` is the quiet action of a tool panel that lies over a canvas (the Portal's dice and
  fog panels): several equal actions that must not cover the work or compete with the screen's primary. A 1px line and
  the label in the link colour of the look (`--dc-link`, at least 3:1 on the panel), no fill, no plate, no cut corner and
  no stencil line; the label face, sizes, mark, hover (the look's hover fill and label), focus marks and 44px target are
  the Button's own. Disabled is a dashed line and muted text; in forced colours it is a 1px line in the system's text
  colour. Never for a page's main actions, and never beside a primary as its alternative: that is secondary. The one
  exception is a question's safe answer: `ConfirmDialog`'s Cancel is an outline, so the confirming answer carries the
  emphasis (the Portal's UX review, Minor 13). A toast's action (`ToastQueue`'s `action`) is an outline too, so it
  does not outweigh the screen behind the toast.
- **One width for a label that changes.** A button that stays in one place while its label changes (a step, next or
  continue action) keeps one width from label to label: set `--dc-button-min-width: min(100%, 30rem)` on it. On a phone
  it fills its row like every ButtonRow. Never place a ButtonRow in a layout that shrinks it to its content
  (`justify-items: center`, `width: fit-content`); centre it with `align="center"`.
- **A label that changes: `crossfade`.** `<Button crossfade={label}>{label}</Button>`: an opt-in string that must change
  whenever the label does (a `Button` cannot see a snippet change, so the caller's own text is the key). The old label
  stays for `--dc-dur-state` (120ms), lifted out of the line and held where it was (centred over the face, its lines
  as they were), and fades out over half of it on `--dc-ease-exit`, then the new one fades in over the other half on `--dc-ease-enter` (in sequence, never both at once, so the two never overlap into unreadable text); the mark and the key-cap
  stay put. The face keeps its height until the fade ends, so a shorter new label never cuts the old one off. The width:
  give the button the one width above; with it nothing moves. Without it the button takes the new label's width at the start of
  the fade. Reduced motion: no fade, no animation; the label swaps at once. Accessibility: the old label is `aria-hidden`
  (and inert) from the first frame, so the name is the new label alone and is never read twice; it is no live region, so a
  screen reader announces nothing on its own: the new name is read when the button takes focus, and an app that needs
  the change announced writes it to its own live region. The first label and an unchanged label never animate. The "changed"
  highlight of Solo's step button (a brightness bump and a press lock for a beat) is the game's own rule and stays there.
- **Busy.** While an action runs, the button keeps its width, shows a present-participle label ("Rolling…"), hides its
  mark, and is `aria-busy="true"`. It stays focusable and keeps its fill under the pointer; a press still shows on the plate, because the press reaches the app. A busy button still passes
  clicks to the app, which decides what a press does (a game skips the wait). The `busy` prop does this.
- **Keyboard hint.** A keyboard hint (key-cap) sits in the label's line after the mark,
  `margin-inline-start: var(--dc-button-mark-gap)`, in `--dc-type-button-hint` (the label type at line-height 1, so it never makes the button
  taller), outlined in `currentColor` (1px, radius 4px); shown only under `(hover: hover) and (pointer: fine) and
  (min-width: 30rem)` (narrower, where a ButtonRow stacks, it would push the mark to a line of its own); it adds nothing to the button's
  padding and is `aria-hidden`. The `hint` prop draws it.
- **Mark.** The mark follows the label's last word with no breakable space between them, so it never takes a line of its
  own. A caller's label must end in no whitespace or in `&nbsp;`: Svelte keeps one space between a closing tag and a
  following block, and the line may break there. The last word and the mark then cannot part, so the row must be at least as
  wide as the longest last word, the mark and, where it shows, the key-cap; where a row can be narrower, the button runs past
  it. Where a phone row with large text cannot fit them, narrow the row's gaps in a container query on that row that never
  matches at the default text size (Solo's step button, under 15rem: `--dc-button-padding-inline: var(--dc-space-xs)`,
  `--dc-button-mark-gap: 0.25em`, `--dc-button-padding-block: 0.625rem 0.5rem`). Where a row at the default size cannot fit
  the last word, the mark and the key-cap, use a breakable space there and the no-break space only inside that query, as
  Solo's step button does. A game whose buttons all need it may set the same values once on `:root` in `@media (width < 20rem)`: rem in a media query is the reader's own text size, so on a 320px or wider screen it matches only with large text.

**Form controls.** Each is the native element (`input`, `select`, `textarea`, `input type=checkbox role=switch`,
`input type=range`, `meter`) with its label always shown, in `--dc-type-label` and `--dc-text-label`. A control
cannot hold a pseudo-element, so a wrapper is its focus host (`data-dc-focus="within"`); the Switch's host is its
whole label, which is also its target. Every control is at least `--dc-target-min` high.

- `Field`: `label`, `hint` (text or a snippet with a link), `error`, `control` (`input`, `select` with its
  `<option>`s as children, `textarea`), `type` (the kind of text, or `file`), `accept` (a file field's types),
  `maxBytes` (the largest file a file field takes), `value` (bindable; a select's option chosen before the page's scripts ran is kept as they hydrate, and `onchange` hears it, as a text typed then is), `oninput` and `onchange` (with the value),
  `layout` (`stack`, or `row` for a settings row: the label and hint at the start, the control at the end; it goes
  under them where both don't fit), `beside` (a button beside the control), `id`, and the native attributes
  (`name`, `form` (the id of the form a control outside it belongs to), `placeholder`, `required`, `disabled`, `readonly`, `autocomplete`, `autocapitalize`, `spellcheck`,
  `inputmode`, `maxlength`, `minlength`, `pattern`, `rows`). The hint and the error describe the control
  (`aria-describedby`); an error sets `aria-invalid`, is announced (`role="alert"`), and gives the control the
  danger line and a 4px bar at its start, so it is a shape too. A select draws its own chevron in the text colour.
  A file field (`type="file"`) is the browser's control, which takes a file chosen or dropped on it, in a text
  input's box with the smallest padding; its button (`::file-selector-button`) has the secondary `Button`'s look
  from the button tokens, and in forced colours the system's colours with the Button's line. A page cannot set a
  file field's value, so it is a branch of its own with no `value` binding: the callbacks get the browser's value
  (the file's name), and the form sends the file. With `maxBytes` a larger file is refused as it is chosen: the
  field shows "The file is over 10 MB. Choose a smaller one." (the limit in MB, KB or bytes) as its error, before
  the page's own, and sets it as the control's custom validity, so the browser does not send the form and puts the
  keyboard in the field; a file that fits clears it. There is no limit without it, and nothing is checked without
  scripts: the page's server checks the same number.
- `Switch`: `label`, `hint`, `checked` (bindable), `onchange` (with the state), `disabled`, `layout` (`inline`: the
  track then the label; `row`: the label and hint at the start, the track at the end), `id`, `name`, `value`. On is
  the link colour with the thumb at the end, off the sunken surface with the thumb at the start: never yellow, so
  settings never add a second primary.
- `Range`: `label`, `hint`, `value` (bindable), `min`, `max`, `step`, `format` (the value in words, shown and read as
  `aria-valuetext`), `showValue`, `minLabel` and `maxLabel` (words under the ends, shown only), `oninput` and
  `onchange` (with the number), `disabled`, `layout`, `id`, `name`. The track is filled in the link colour up to
  the thumb.
- `Meter`: `label`, `value`, `min`, `max`, `low`, `high`, `optimum`, `valueText` (shown and read as
  `aria-valuetext`), `id`. Not focusable. The region `optimum` lies in is good (`--dc-success`, solid), the next
  fair (`--dc-link`, in segments; not `--dc-warning`, which is never a fill), the far one poor (`--dc-danger`, hatched): the pattern says the state without
  colour. A change slides the fill over `--dc-dur-beat`.
- `PickOne`: `legend` (the group's name), `options` (`{ value, label, hint?, disabled? }`, in order), `hint` (one line
  under the tiles about the whole choice, in the small muted face at the measure, which describes the group; a label's
  word longer than its tile breaks inside it, and only then), `value` (bindable;
  empty while none is chosen), `onchange` (with the chosen value), `name`, `id`. One component with an `options`
  prop, not a group with tile children: the tiles share the group's value and name, and the library has no context
  (§5.3), so one component keeps the radios, their shared name and the hint ids in one place; the app gives data, as it
  does for a select's options. It is a `<fieldset>` and `<legend>` round real radio inputs, so the arrow keys move
  within the group, Tab enters and leaves it, and a screen reader says "1 of 3". A tile is a raised surface in a
  `--dc-hairline-width` `--dc-border` line, square, its label in `--dc-type-label` and an optional hint in
  `--dc-type-small`, at least `--dc-target-min` high; the tile is the focus host (`data-dc-focus="within"`). The
  chosen tile takes the `--dc-rule-accent` line (the card's edge: magenta, paper's purple) and a tint of it (`--dc-pick-tint` over the raised surface), a bar at
  its start (the card's edge) and a check in its square mark: shape as well as colour, so it shows in forced colours
  (a Highlight line and bar, and a Highlight mark with a HighlightText check; chosen and disabled, GrayText with a Canvas check). A pick is a choice, not an action: it never takes a Button's role, and
  a choice that starts something (Begin) is a Button beside it. Tiles share a row and wrap from `--dc-pick-tile-min`
  (11rem), so two that don't fit side by side stack, one to a row, with no breakpoint of their own; the only
  container query is the 12rem one in §2.3 for large text. Text on a tile, chosen or not, is 4.5:1 or more in every look.
- `PickOne` `preview` (optional snippet, given the option): a picture above the label in each tile, in a `<span aria-hidden="true">`, so it is decoration and never part of the radio's name. A tile with one is a one-column grid: the picture and the label centred under it, the square mark moved to the tile's top corner at the end (`--dc-space-xs` in), so the tile is no taller than its picture and name. The picture's size is the caller's (`DiceThemePicker` sets `--dcg-dice-preview-size`); the tile's least width stays `--dc-pick-tile-min`, which a caller sets smaller where its pictures are small. In forced colours the picture is `display: none` (decorative art is hidden).
- `GoogleSignIn`: `scheme` (`light`, `dark`, `neutral`), `label` (default "Sign in with Google"), `href`, `type`,
  `disabled`, and only `aria-*`, `data-*` and attachments, as `Button`; no `onclick` (an attachment) and no `class`
  or `style`. It is presentational: a button or a link, with no Google script, no sign-in and no state of its own.
  **Google's branding rules decide its look, so the brand gives way** (developers.google.com/identity/branding-guidelines):
  the fill, line and label colours of Google's three looks (light `#FFFFFF`, `#747775`, `#1F1F1F`; dark `#131314`,
  `#8E918F`, `#E3E3E3`; neutral `#F2F2F2`, no line, `#1F1F1F`), the full-colour G at 20px, 12px before the G, 10px
  after it, 12px after the text, Google Sans Medium 14/20 (the font stack falls back to the body face where it is not
  installed; the library ships no Google Sans), sentence case with no tracking, and the wording "Sign in with
  Google" (or "Sign up with" or "Continue with", or a translation; never "Google" alone). They are the `--dc-gsignin-*`
  tokens below, the one place raw colours stand for a brand that is not ours, and they do not change with the page's look. The
  G is Google's current full-colour mark, taken unchanged from Google's sign-in assets (`signin-assets.zip`, the G of the
  Android + Web button; the same in all three schemes), never a library colour; each button's copy carries ids of its own. It is `aria-hidden`, so the label is the name. Google
  names no states, sizes or focus, so the library decides them: the 44px target (`--dc-target-min`, above Google's
  40px: the button grows with its label, which wraps, and fits 320px at 200% text); the 4px rectangular shape, with
  no plate, cut corner or lift; hover and press as a layer of the label colour over the fill (8% and 12%, Google's
  own state layers) over `--dc-dur-state`, none under reduced motion; keyboard focus as the target marks (§3.4) on
  the page, round the line (`--dc-focus-host-edge` 1px); disabled as a dimmed fill and label and a dashed line. In
  forced colours the visitor's colours replace Google's: a `ButtonText` line (`GrayText` when disabled) and the
  system face; the G is decorative art and is not drawn, so the label alone is the button (it still reads "Sign in
  with Google"). Choose the scheme by the page: `light` and `dark` keep a 3:1 line against the fill, and `light` and `dark` keep a 3:1
  edge against every look's page (the dark one on a light page by its fill). `neutral` has no line and a near-white fill
  (Google's rule, which the library does not override), so it has no 3:1 edge on a light page (`paper`, or `system` on
  a light device): put it on a dark page, or use `light` there. Width is `auto`;
  `--dc-gsignin-width: 100%` fills a column. At most one per sign-in screen unless there are other providers, which
  Google asks to be similar in size and weight; it takes no variant, because it is never a `Button` role.
  Tokens (`tokens.css`): `--dc-gsignin-light-fill`, `-light-line`, `-light-text`, `-dark-fill`, `-dark-line`,
  `-dark-text`, `-neutral-fill`, `-neutral-text` (Google's colours); `--dc-type-gsignin` (Google Sans 500 14/20, then the
  body face); `--dc-gsignin-line-width` (1px), `-line-style` (solid), `-radius` (4px), `-width` (auto), `-mark-size`
  (1.25rem), `-mark-gap` (0.625rem), `-padding-start` and `-padding-end` (0.75rem), `-padding-block` (0.5rem),
  `-hover-layer` (8%), `-press-layer` (12%), `-disabled-fill` (12%), `-disabled-text` (38%), `-g-gradient` (the G's colour wheel; Google's mark: never theme or override it), `-forced-line`
  (`ButtonText`) and `-forced-disabled` (`GrayText`). The font is Google Sans Medium 14/20 as the branding page
  says; the library ships no Google Sans, so where it is not installed the body face stands in.
- Disabled: a dashed line and muted text, and nothing answers the pointer (a `PickOne` tile is skipped by the arrow keys). Reduced motion: no slide, fade or colour change.
- Forced colours: on, a filled part and a meter's fill are `Highlight` (a switch's thumb `HighlightText`), off and
  a track are `Canvas` in a `CanvasText` line, disabled is `GrayText`; the shapes (thumb position, error bar,
  dashes, patterns) still tell the states apart.
- Large text: a label never breaks inside a word; where a label's longest word and its control don't fit side by
  side, the control goes under it. Only a word wider than the whole row breaks (a Switch's label and hint), so it
  cannot push the page sideways.

`Pagination`: the way from one page of a long list to the next. `page` (counted from 1), `pages`, `href` (a function
from a page's number to its address, used as given), `label` (the `nav`'s name, "Pages"; say which list where a screen
has two), `previous`, `next` and `status` (the words, for another language), and only `aria-*` and `data-*`. The
list's page is in the address, so a page can be linked, reloaded and reached without JavaScript: the component has no
state and no callback. It is a `nav` with where the reader is ("Page 2 of 7") and then two secondary `Button`s,
"Previous" (`back`) and "Next". At an end of the list the link there stays, disabled (no address, out of the tab
order), so the other keeps its place; a list of one page draws nothing; a `page` outside the list is read as its
nearest end. It has no page numbers and no page-size choice: a list long enough to need them needs a search. Layout
has no breakpoint: the status and the links share a line with the links at its end, and the links go under the status
where they do not fit (a phone, a narrow column); at 200% text on a 320px screen a button wraps its label. It has no
tokens of its own (`--dc-button-row-gap`, `--dc-gap-actions`, `--dc-type-small`, `--dc-text-body`).

`compact` is the form for a list in a panel (the game screen kit's, the Console's every list): where the reader is
("Page 2 / 7" by default, in the code face with tabular figures) between two arrows, each a 44px link with its focus
marks inside it, named by `previous` and `next` (words a screen reader hears, not seen). At an end of the list the
arrow there is a quiet mark (`--dc-border-strong`; `GrayText` in forced colours) and no control, a span whose words
are for a screen reader alone (`noPrevious`, `noNext`: "No page before this one", review 16): nothing is reached
that leads nowhere, and no `aria-label` sits on an element without a role. The arrows are the select's chevron
(`--dc-field-chevron-shape`) turned to point the way. Under 15rem of its own width (large text on a phone) the status
takes a line and the arrows the next. The core face is the code face, not the game's mono: a shared component reads no
`--dcg-*`. The default form is unchanged to the pixel.

`Combobox`: a text field that offers suggestions and takes the visitor's own words. Its list opens for an input
only while the field has the focus: a form that restores a kept copy by sending each field an input opens none. `label`, `name`, `value`
(bindable: always the text in the field; an option only fills it in), `options` (strings, in the order offered),
`keyOf` (a text's key, trimmed and in lower case by default; give the key your server compares, so that the field and
the server agree on what matches), `hint`, `error`, `maxlength`, `required` and `id`. It is built on `Field`, whose
input it is. On the server, and where scripts do not run, it is that labelled
text input with its hint and error, and a form sends what was typed: the server decides what matches. Once the page's
scripts run (a flag set in `onMount`), the input is the WAI-ARIA APG editable combobox with list autocomplete and
manual selection: `role="combobox"` (set by an attachment, which the server never runs), `aria-autocomplete="list"`,
`aria-expanded`, `aria-controls` naming a `role="listbox"` of `role="option"`s, and `aria-activedescendant` on the
highlighted one, while the focus stays in the input. Typing shows the options whose key holds the typed text's key,
with none highlighted; Down Arrow opens the list at its first option and moves down, Up Arrow opens it at its last and
moves up, Alt+Down opens it with none highlighted; Enter takes the highlighted option and does not send the form; Escape closes the list; a click or a tap takes
an option (a press on the list keeps the focus in the input); leaving the field closes it. The typed text is replaced
only when an option is taken, and Enter with nothing highlighted sends the form as a text field does. A line under the
field, a polite live region that also describes the input, says "From the list." when the value's key is an option's,
"Your own words." when it is not, and nothing for an empty field. Not `<datalist>`: screen readers and page zoom
handle it differently from browser to browser. The list hangs from the input's lower edge, over what follows (the line
under the field included), as wide as the component and above the next field (`--dc-combobox-layer`): nothing moves
when it opens or closes, so a press on the next control, which closes it, lands on that control. It scrolls inside
`--dc-combobox-list-max` (five and a half options: the half says there is more), keeping the highlighted option in
view. An option is at least
`--dc-target-min` high, in the body type, and wraps inside any word; the highlighted one has a bar at its start
(`--dc-combobox-edge`) in the link colour and a tint of it (`--dc-combobox-tint`), so it is a shape too, and in forced
colours it is `Highlight` with `HighlightText`. The list is the overlay surface in the field's strong line.

A component moves into the shared entry the day a second project needs it. Components with a twin on the site start
here, so no game ever sees their import path change.

### 5.2 Game: `@dimm-city/ui/game`

Built from the Solo RPG's game-generic components:

| Solo source (bytes) | Component | Change needed |
| --- | --- | --- |
| ContentModal (24,601) | `Dialog` | a native `<dialog>` opened with `showModal()`, which gives the top layer, an inert background, focus containment and Escape. `open = $bindable(false)`, `onclose`, `footer?: Snippet`, `closeLabel = 'Done'`. Its `.cm-*` row rules move to one Solo stylesheet for settings rows. The title takes no text shadow, so a game's own heading glow stays off it. Under 18rem (large text only) the default dialog narrows like the compact one: the close button goes above the title only when the title's longest word and the button do not fit side by side, and the header, content and footer narrow their side padding, the footer also its mark gap and tracking, so Done stays on one line. Done |
| ConfirmModal (1,748) | `ConfirmDialog` | `open`, `title`, `message` (optional when `children` carry the subject), `confirmLabel`, `cancelLabel`, `destructive`, `onconfirm`, `oncancel`, an optional second way to say yes (`alternateLabel`, `onalternate`: both or neither, the button is drawn only with both; a `secondary` Button between Cancel and the confirming answer, as in Cancel, Save and end, End without saving), and an optional `children` snippet shown above the message (what the answer acts on: a card, a save); its buttons are the shared `Button`, the safe answer a quiet `outline` with the `back` mark, which takes the focus on opening (`data-dcg-autofocus`, which any `Dialog` honours; without one a `Dialog` focuses itself), the confirming one primary (the danger tone when `destructive`). On a narrow panel (under 29rem) the answers fill their rows, and the compact panel scrolls as one, so large text never squeezes the message out. Under 18rem (large text only) the close button goes above the title, inside the panel; the content and header narrow their side padding, and the footer its padding, mark gap and tracking. Done |
| OverlayModal (7,674) | `Overlay` | **not** `showModal()`: a fixed layer that keeps its stacking prop, because the Solo RPG's game-over screen opens under the card overlay on purpose. `isVisible` becomes `open`; `label` and `tone` stay. Done |
| NeuralBackground (5,225) + ambientMotes (2,077) | `AmbientBackground` | colours from `--dcg-ambient-1/2`; pauses while a modal is open (`document.querySelector(':modal')`), in a hidden tab, under reduced motion and in forced colours (where it is not drawn); no `paused` prop. Done |
| LoadScreen (1,042) | `Loading` | `label = 'Loading'`; its label reads `--dcg-type-mono`. Done |
| ErrorScreen (2,461) | `ErrorScreen` | `homeHref`, `homeLabel` props replace `$app/paths`. Done |
| StaticPage (2,648) | `StaticPage` | `backHref`; no built-in background. Its title is the reading-page title (`--dcg-type-page-title`, which is the app's `--dc-type-title` unless an app sets it), with no glow; its text links take `--dc-link`, the shared underline offset and `--dc-link-hover` at zero specificity. Done |
| app/GameLayout (1,271) | `GameLayout` | a `position: fixed; inset: 0` box; an attachment locks the document's scroll while it is mounted. Done |
| home/Toast (3,143) | `Toast` | `ondismiss`; `tone: 'status' \| 'warning' \| 'error'`; `dismissLabel = 'Dismiss'`, `warningLabel = 'Warning'`, `errorLabel = 'Error'`. A warning is polite like a status and can be dismissed like an error; a warning and an error show a mark (triangle, octagon) and a hidden word, so the tone is not told by colour alone. Done |
| (the Portal's svelte-toast) | `ToastRegion`, `ToastQueue` | several toasts at once. `new ToastQueue()` holds the list (`push(message, { tone, timeout })` returns an id, `dismiss(id)`, `clear()`, `items`); the app shares it from a module of its own. `<ToastRegion toasts max={3} placement="bottom" \| "top" />` shows the oldest `max`, the rest wait in order; each timer (status 4 s, warning 6 s, error 10 s, `0` until dismissed) starts when its toast is shown and every timer stops while the pointer is over a toast's button or focus is in a toast; a toast lets presses through (its words and box are no target, so a press reaches the app under it, a board) and only its buttons take them; every toast has a dismiss button; `push(message, { action: { label, onaction } })` adds an outline `Button` before it that answers the toast (it calls `onaction`, then dismisses the toast), and under 15rem it takes a row of its own under the text; a toast with an action has no timeout unless one is given (WCAG 2.2.1); a toast never takes focus, and a dismiss that removes the focused toast sends focus to the next toast or back where it came from. One polite region (status, warning) and one alert region (error) announce each toast once (`aria-atomic="false"`); errors stack after the others. A popover in the top layer, like `Toast`, with the same wait for a closing Dialog. A stack taller than the screen scrolls. Done |
| status/StatusHUD + StabilityCell, KingsCell, RollCell, CardsCell, AcesCell, TokensCell | `Hud`, `HudCell` | `<Hud label="Game status">` holds `<HudCell label value max? digits? tone? toneLabel? valueText? fraction? foot? />` cells. **What Solo's cells share, and the library takes:** a label (the label role), a value on the LED face over faint unlit digits (the `88` field), `/` and a max, one foot row (a bar, or the game's own icons), and a tier that changes colour. **What stays in Solo:** the tier ladders (`hudTiers.js`: what a number means), the damage flash, the skulls, suits and lock, the Kings finale and every other animation; they are the game's, passed in as `foot` and as `tone`. `tone: 'neutral' \| 'success' \| 'warning' \| 'danger'` colours the label, value and bar from `--dc-success`, `--dc-warning` and `--dc-danger`, tints the cell (6% warning, 10% danger) and shows a mark (check, triangle, octagon, as `Toast`'s) and a hidden word (`toneLabel`: "Good", "Warning", "Danger"), so a tone reads without colour and in forced colours. The value has no text glow (§2.2). The cells wrap: each is at least `--dcg-hud-cell-min` (6.5rem) wide, as many as fit share a row, large text puts them one to a row; a game that must keep one row at 360px sets the token smaller, but that alone does not fit labels in the label role (700, 0.16em tracking) into six cells of a 360px row: Solo's fitted labels (B75) are its own type, so it keeps its tighter label type outside the library or accepts two rows. `--dcg-hud-label-color` (optional, set on a cell or the row) replaces the neutral label colour (`--dc-text-body`); a toned label always takes its tone. **Accessibility:** a `role="group"` named by `label` round a `<dl>`; each cell is a `<dt>` (the label) and a `<dd>` that reads "9 of 20. Danger" (`valueText` replaces "9 of 20"); the LED digits, the bar and the foot are `aria-hidden`. Neither component is a live region: Solo announces a changed value once, in the game's one polite region (GameScreen), so six cells never speak together; a game that wants it adds its own. Forced colours: the row draws a `--dcg-dialog-forced-border` edge, the unlit digits are hidden (still holding the width) and the bar is an outline. Inside a `data-dc-theme` the row takes `--dc-surface-overlay` and the cells' lines `--dc-border`. Done |
| home/HomeGameCard (`GameKeyArt`, `HomeGameCard`) and browse/GameCard, as they stood on the Solo RPG's main branch before its PR #76 | `GameCard` | **A move, not a redesign:** the two cards draw one framed card, so one component with `variant: 'poster' \| 'entry'` (default `poster`). **Poster** (the home card, an `<article>`): `title` (a heading, `headingLevel` 3 by default), `description`, `meta` (the mono line) with an optional `badge` (`badgeVerbatim` for a repository's own spelling: no capitals, one line, an ellipsis; `badgeTitle`), `art?: Snippet` (the 16:9 band, full bleed under the clipped frame; decorative: `aria-hidden`), `actions?: Snippet<[titleId]>` (the main action, a library `Button`, with `--dc-button-height="60px"` to match a row) and `secondary?: Snippet<[titleId]>` (a row under it: a second `Button`, and a small danger text button the game gives the class `dcg-game-card__link` and `data-dc-focus`), `onremove` and `removeLabel` (a round 44px remove button in the top-right corner), `index` (which of five frame gradients and corner cuts, in turn). Both snippets receive the heading's id, so each button can say `aria-describedby`: a screen reader hears which game a "Play" belongs to. **Entry** (the Story Library's card, an `<li>`: put entries in a `<ul>`): the whole card is one `<button>` (`onopen`) holding `title`, `status` (with `icon?: Snippet`, a stroked `<svg>`), `detail` and a decorative `actionLabel` prompt ("Read story", with a chevron); `tone: 'danger' \| 'accent'` (the status colour, and for `accent` a gold frame and tint: Solo's "won"); `menu?: { label, onselect, danger? }[]` opens an overflow menu (a `role="menu"`, opened with the keyboard it moves focus to its first item; Escape closes and returns focus; a press outside closes) the button named by `menuLabel` ("More options for {title}"), the menu "Options for {title}"; `index` staggers the entrance by 50ms. **Lining up:** a poster spans five grid rows (art, title, description, meta, actions) with `subgrid`, so in a grid every description and button stands on one line; the game puts posters in any `display: grid` (Solo: two up, one under 640px, a gap of `clamp(--dc-space-md, 3vw, --dc-space-xl)`). The card sets no outer space: a game that wants more between rows adds padding to the card in its own grid. **What stays in Solo:** the key art (`keyArt.js`, `GameKeyArt`: a generated skyline from the game's slug, drawn into `art`), the save line on Continue, the confirmations, and every string. **Focus:** an entry is a `data-dc-focus="within"` host on its `<li>` (outside the clipped frame, so the marks are never cut): the marks stand round the whole card while the open button has focus, the overflow button and each menu item mark themselves, and a poster's own buttons carry theirs; the card draws no outline (Solo's entry used a 3px inset outline and a ring on menu items). **Forced colours:** the art is `display: none`, the frame's clip goes and the card takes a 1px `CanvasText` line all round (an inset outline: nothing moves). Reduced motion: no entrance, no transition. No glow: titles take no text shadow. Done |
| RuleCaption (3,389) | `Caption` | `open`, `children`, `ondismiss`, `label = 'Rule'`; callers wrap it in `{#key id}` to replay the fade. Done |
| StepAction, AudioPlayer, VoiceNote, AutoJournalTimer, ContextBackground, GameKeyArt | later | each waits for a second user |
| DiceThemePicker | `DiceThemePicker` | `<DiceThemePicker themes={[{ key, name, preview? }]} bind:value onchange? legend? name? id? />`. **Composed from `PickOne`, not a new control:** a choice of one of several named things is what `PickOne` is (fieldset, legend, real radios, the arrow keys and "1 of 11" for free, the focus marks on the tile, the chosen tile's bar and check), and the only thing a dice theme adds is a picture, so `PickOne` gains one optional `preview` snippet (below) and this component is the dice-shaped wrapper: it maps `themes` to options and draws each `preview` URL, or a d20 outline in the muted text colour (`--dc-text-muted`) where a theme has none. **What the library takes from Solo's picker:** the group, the picture over the name, the 64px square render per theme, choosing at once (`onchange` with the key; the game applies it). **What stays in Solo:** the `Dialog` round it, the theme list and its names, the previews (renders made once with its dice-box; the library ships no dice art, the demo carries ten of them as a sample), the settings store and the live dice box. **What changes:** Solo's `.theme-card` was a button with `role="radio"` and a 3px outline of its own (the focus deviation, now the tile's target marks), a gold frame and corner check (now the chosen tile's `--dc-rule-accent` edge, bar and check mark), raw colours and `120ms` (now tokens) (no arrow keys: now native radios). The picture is decorative (`alt=""`, `aria-hidden`): the name is the label, so a screen reader hears "Fire, 5 of 11", and in forced colours the picture is hidden (the mark and bar carry the state). Tiles are at least `--dcg-dice-tile-min` (5rem) wide with `--dc-space-xs` side padding, so a phone at 375px and at 320px shows three to a row (as Solo's) and 320px at 200% text one; the picture is `--dcg-dice-preview-size` (4rem) square and transparent renders read on every look. At rest a tile's hairline is `--dc-border`, as `PickOne`'s: the square mark (`--dc-border-strong`, 3:1 or more in every look) is the control's line, so no new rest edge is asserted. Done |
| (the screen kit, `kit.html`) | `Panel` | the titled surface every list, record and form of a game's screen stands on. `title` (a heading of `level`, 2 by default), `index` ("01", the mono face, a real space before the title), `meta` (one line at the head's end), `tools` (a place right after the title for a quiet link the few who may see, "Edit in Ops": drawn whenever the snippet is given, empty or not, one target square, so nothing moves when the link arrives; a `QuietLink` there is its glyph alone where the place has under 9rem, and under 15rem of panel the place is a target square at the end of the first line with room for it, after the meta: a title that does not fit beside it takes a line of its own, whole), `action` (at the band's end: the one button that makes a new thing of the list, or a close `IconButton`, which takes the band's whole height), `children`, `foot` (pinned to the panel's end however short the body), `flush` (a body without padding, for rows that run to the edges), `lit` (`data-dc-lit` on the `section` beside `data-dc="panel"`, present only then, for a caller to find it by; the game frame: the cyan-to-magenta edge cut at two corners, drawn on two layers behind the content so nothing inside is clipped; the one panel a screen is about, so one at most). A `section` named by its title; with `labelledby` a heading inside (a `Name`) names it and the title is a label (`p`); with `labelledby` the `title` may be left out (a type error without it): the panel then draws no title of its own, and its head only for an index, a meta, tools or an action (a `Plate` with `panel`). Without it nothing changes. `region={false}` (true by default) makes a panel no landmark: an unnamed `section`, still titled by its heading for the eye and for heading navigation. Use it for a panel that repeats many times on a screen (a specialty's page has one for each ability, 31), so a screen reader's list of landmarks keeps the few that matter. `metaLive` makes the meta a polite status (`role="status"`), its element always in the page (empty while there is no meta) so a change of its words is heard: for a count that changes while the reader stays on the screen (a list's count after a filter applied with scripts, WCAG 4.1.3); never with a second, unseen status for the same words. Without it the meta is as it was. `id` is the panel's own element's (the `section`), an anchor a link can open, so a caller needs no wrapper for it; the title's id stays derived as before, and the panel's name with it. The band keeps its block padding when it wraps: a target in it (a tool, a quiet action) takes the padding back with a negative margin, so a band of one line is a target high, as before, and a band with a target has `--dc-space-xs` of it. Under 18rem the title's tracking is 0, so a word of it breaks only where no line of the band can hold it (`overflow-wrap: break-word`, the last resort for a long typed name). Under 15rem the padding gives way to the words, a button in the head, body or foot draws no mark (`--dc-button-mark-display` set to `--dcg-button-mark-none`; the Button does not change) and the action takes its line. Forced colours: the frame is a `--dcg-dialog-forced-border` line, 2px on top for the lit one. `above` (the finish round): a band of the head over the title's, the head's height and inset, its words in the tab face, its first part at the start and its last at the end: a form's chapter and its pips inside the step's panel; on a lit panel the band takes the frame's cut corner. `busy`: `aria-busy` on the panel while its content changes (a pane loading the next). Done |
| (the screen kit, `kit.html`) | `Name` | a screen's or a pane's title when it is a name someone typed: the label face in capitals (`--dcg-type-name`), never the display face, balanced and broken where a word is wider than its line. `name`, `level` (1 to 4, 2 by default; 1 on the screen it names), `kicker` (a line over the name in the mono face, written inside the heading with a space after it, so the heading reads "Edit Mox Ashgrin"), `id` (for a `Panel`'s `labelledby`). `tabindex="-1"`, so a screen or a pane that opens can send the focus to it, with no ring: it is no control. No tokens of its own. Done |
| (the screen kit, `kit.html`) | `Reading` | long text inside a game's screen (a description, a journal entry): `children` only. The body face at the measure, its opening paragraph in the lead's face, headings in the panel title's face, lists, quotes, links with their underline, code. A wide table scrolls sideways in its own box, never the page, as the site's `Prose` does: the caller puts it in `<div data-dc-focus="scroll"><div data-dc-scroll role="region" aria-label>` (Reading cannot add the box round its children), and Reading draws the box with an edge on each side that has more, and makes it a keyboard stop while it has something to scroll (a `ResizeObserver`, and a `MutationObserver` that follows the boxes as the text changes); a code block and a bare table are each their own box on the same terms. Its rules for the elements of the text weigh an element selector's (the class in `:where`), so a piece with a class of its own in the text (a book's sheet, `game/book.css`) keeps its look there. Forced colours: the system draws the box's line, and the edges go. Done |
| (the screen kit, `kit.html`) | `Chip` | a state in a word or two in a small box: `label`, `tone` (none: the muted text; `info`: the strong text, neutral (a state, never the colour of what can be pressed; a pressable chip takes the link colour); `chosen`: strong text, the `--dc-rule-accent` edge and the `--dc-pick-tint` tint, as `PickOne`'s chosen tile; `warning`; `danger`; `draft`: a dashed line, not out in the open yet). The mono face in capitals, on one line, the line in the text's colour; never wider than its place, where its words wrap and a word no line can hold breaks (its words in a `minmax(0, max-content)` track: a chip that fits is drawn as before, and a list of chips in a flex row gives its item `min-inline-size: 0` for a chip narrower than its longest word). `chosen`, `warning` and `danger` draw their own mark (a check, a triangle, an octagon: `HudCell`'s), `aria-hidden`, so the state is not colour alone; the words say it. Forced colours: the system draws the words, line and mark, and a draft stays dashed. Without `onclick` it cannot be pressed: a state is never a control. With `onclick` it is a `button` (`type="button"`, always) in the same look: a suggestion a press puts in a field (the book's rows under a Combobox, the Builder's deck: "a tap fills the field and marks its chip"). Its box is a whole target, `--dc-target-min` high and wide at least (the draft's chips are 44px high; the state chip keeps its size), a focus host (`data-dc-focus`), a `--dcg-hover-tint` of the link colour on hover. `pressed` makes it a toggle (`aria-pressed`): pressed, it is drawn chosen, with the check; a chip without `onclick` takes no `pressed` (a type error). A long word breaks in it as in the state's. `data-*` pass through. Done |
| (the screen kit, `kit.html`) | `Readout` | facts as keys and values: `items` of `{ term, value, href? }`, the value a text or a snippet the game draws (a count with its pips). A `div` round a `dl` (the site's facts hook reads `[data-dc="readout"] dl > div`), on two columns that line up through every fact (`subgrid`, 2 to 3): the key grey in the label role, the value in `--dcg-type-value`, a dotted `--dc-border-strong` line between facts, each at least a target high. A key is a readout, never a control; a text value with `href` is a link a whole target high (a focus host) and its fact is no taller for it. By default links use the value face. `smallLinks` sets links directly inside a value to `--dc-type-small`, including links supplied by a snippet. A value's word no line can hold breaks inside its column, a linked one too (the link an inline grid no wider than its place); a key or a value that fits is drawn as before. Under 16rem of its own width the key goes over its value. No tokens of its own. Done |
| (the screen kit, `kit.html`) | `List`, `ListRow` | rows that open, rows you choose. `List`: `children` (`ListRow`s), `label`, `columns` (rows side by side where two fit: `field`, each `--dcg-field-min` wide, a list you choose from; `wide`, each `--dc-measure` wide, the Roster; every row keeps its hairline, the last one too). A group of rows that are one choice is RowGroup's (15.1b). A size container, so a row follows the list's width. `ListRow` (an `li`): `title` (the value face, a word broken only where its line cannot hold it, review 7), `meta` (facts in mono capitals), `line` (a short description, whole), `says` (a sentence in the reading face, review 10), `lead` and `trail` snippets (a glyph or portrait; a chip, a number), `tone` (`warning`, `refused`: a tint and a mark of its own, a triangle or an octagon). By what it is given: `href`, a link and focus host ending with a chevron, named by its title, meta and trail and described by its `line` and `says`, so a reader who moves from link to link hears the name and not the row's whole text (`current`: `aria-current`, the chosen bar and tint, a diamond; `out`: the out mark and `outLabel`, "Leaves the app"); `name`, a label round a checkbox (`value`, `checked` bindable, `onchange` called with the new state once `checked` has changed) with PickOne's square mark, named by its title and meta and described by `says` (review 19), `aria-invalid` when refused; neither, a still row (`dcg-row--still`: no hover, no mark); `locked`, a dashed line and muted words, no control; `locked` with a `name`, a checkbox row a rule keeps: its choice in a disabled box, and `checked`, drawn chosen and still posting its `value` (a hidden input). `data-*` go on the link or the checkbox (`data-sveltekit-reload`). The focus marks stand inside the row. Under 15rem the glyph lead goes and chips take a line under the name, as does a tone's mark (a checkbox row's square keeps its column, the words the line beside it). A piece's rules for another piece find it by its `data-dc` (`[data-dc='chip']`), never its class. Forced colours: a current or chosen row is the selection, every word of it in `HighlightText` (review 6), the marks drawn in the text's colour, the octagon kept. `ListRowProps` is one of three kinds, a link (`href`), a checkbox (`name`) or a still row, and a row of one kind takes none of another's props (a type error). `List`'s `brief`: each row its title, meta and marks, its `line` not drawn (still its description): a narrow list beside the pane that shows it. `handle` (a link row's or a still row's): a control at the row's start, outside its link, in the middle of the row's height (a `Grip`), its glyph's first column on the row's own edge, in `--dc-text-muted` as the end mark is; `lifted`, the row is being moved and takes the link wash at `--dcg-hover-tint`, its handle the strong text's colour. Without `handle` nothing changes. Done |
| (the screen kit, `kit.html`) | `Notice` | news in a panel. A line: the tone's mark and a `--dc-field-error-edge` edge in the tone's colour at its start, the words (`children`, a sentence that may hold a link: phrasing content, in a `p`) in the small face, strong. `tone`: `info` (the link colour, the default), `success`, `warning`, `danger`, each with a mark of its own (a circled i, a check, a triangle, an octagon), the last two tinting the line. With `block`: a block that fills an empty panel, its mark large over a `title` in the panel title's face and its words at the measure, inside a dashed `--dc-border-strong` line, centred, with words alone: the button that makes the first thing stands in the panel's head (Panel's `action`, addendum b). `mark` puts the game's glyph in place of the drawn one. Not a live region unless `role` says so (R14): `status` for news of what was done, `alert` for a refusal. Forced colours: the system draws the edge and the mark. No tokens of its own. Done |
| (the screen kit, `kit.html`) | `ActionBar` | the row of a form's buttons, or with `bulk` a selection's: snippets `start` (the way back), `grow` (a count, a picker; it takes the room, in the mono face) and `end` (the main action, at the row's end). One row of two to five targets on the panel's band (`--dcg-surface-panel-raised`, a `--dcg-line` hairline), at least `--dcg-menu-bar-height` high; with large text a second row, never a cut word (a `Button` keeps its words on its line). A `QuietLink` in it takes the tab face, and keeps its words whole as a button does (`--dcg-quiet-link-words-max: none`). Under 30rem of its own width its buttons sit closer, its end group's gap closes and a Picker in `grow` takes the room that is left (basis 0, its count cut with an ellipsis, padding `--dc-space-sm`), so the builder's row (Back, picker, Next, the main action) stays one row down to 320px (`e2e/kit.test.ts`); a `QuietLink` first or last in the bar or its end group takes its target padding back so its words start on the inset; under 15rem they draw no mark (`--dc-button-mark-display` set to `--dcg-button-mark-none`; the Button does not change). It draws itself: where it stands (sticky at the window's foot, in the menu's place on a phone) and the space above it are the frame's (15.2). A bar sticks only where its one row fits (accessibility review 1): it works out `--dcg-actionbar-foot`, the frame's `inset-block-end` for it, `min(0, (--dcg-window - --dcg-actionbar-beside - --dcg-actionbar-needs) * --dcg-far)`, where `--dcg-actionbar-beside` is what the frame takes beside the bar (a rail; 0 until the frame sets it): 0 where the row fits, far below the window where not, which leaves the bar in the flow. Its row is `--dcg-actionbar-needs`, a `bulk` bar's `-needs-bulk`, or `needs` (a CSS length: the Builder's bar with its picker gives `-needs-steps`, 15.8b). A `Picker` in `grow` fills it; under 30rem of bar it keeps its count and caret, its name heard and not drawn (the rule the site wrote against the bar's container, which is the library's own name and not for a site's styles). Done |
| (the screen kit, `kit.html`) | `Picker` | where you are in a series as a boxed control with a caret at its end: `count` ("09 / 13", the meta face), `label` (the step's name, the tab face), a link (`href`, the map of the steps) or a button (`onclick`, `expanded`, `controls`), `aria-label` where the words shown are not enough. A field's well and border, a button's face high (K2); it fills its row; `data-dc="picker"`, a focus host, the caret a `data-dc-mark`. Done |
| (the screen kit, `kit.html`) | `FieldRow` | a row of `Field`s with one action after them (a Find panel: a text field, two selects, Search). Children are the fields, in page order and Tab order; `action` the one trailing control, last in both. A grid of auto-fit columns at least `--dcg-fieldrow-min` (12rem) wide that grow; each `Field` and the action join its rows (label, control, hint, error) by a subgrid, inside this piece only (`Field` is unchanged elsewhere; its size container is switched off there, so its narrow rules read the row's width, which is the field's where the row is one column). Where they fit one line the labels share a top, the controls a line and a height, each hint stands under its own control, and the action is on the controls' row (the label's and the hint's rows empty); where not, they wrap into lines with the action last; one column (a phone): each field the row's width with its hint under it, then the action at the row's width (`--dc-button-min-width: 100%`). The label, control, hint order a screen reader hears is the Field's. No script. Checked by `e2e/field-row.test.ts` (`finishOf` K2 and K3, the action's top and height, the Tab order, seen failing without the subgrid). Done |
| (the screen kit, `kit.html`) | `QuietLink` | a link that stands alone (not in a sentence), or a form's quiet button, in the link's colour with its underline, a whole target high: All characters, Cancel, a selection's Publish. `href` makes it a link; without one a `button` of `type` (submit by default) with its `name` and `value`, and `form` (the id of the form it belongs to where it stands outside it, as `Button`'s; a link takes none, a type error). An attachment (`{@attach}`) goes on the link or the button, as on `Button`. `tone="danger"`: the danger colour and the octagon before its word. `out`: the out mark after its words and `outLabel` ("Leaves the app") for a screen reader. `children` are its words, `glyph` an app's Icon before them, in its own part (`dcg-quiet-link__glyph`, `aria-hidden`): in a Panel's tools under 9rem a link with a glyph is its glyph alone, one without keeps its words; `data-*` and `aria-*` pass through. In an `ActionBar` it takes the tab face. Forced colours: the out mark in `LinkText`. The proto's `con-link` (D6). `QuietLinkProps` is a link (`href`) or a button (`type`, `name`, `value`), never both (a type error). A word no line can hold breaks, and only that: the link is never wider than its place, and its words never wider than the link less its mark (`max-inline-size`), so a word longer than its place breaks inside it, while a link whose words fit is drawn as before and a row of links still wraps a whole link before it splits a word. Its box is its 44px target (min height), so links stacked in a column keep a 44px pitch and never cover one another (`finishOf` K1 counts only the part of a target no later target covers); a place where a link stands alone against a surface's edge takes the extra back with `--dcg-quiet-link-trim` (a Panel's foot with one link does). Three hooks for a place: `--dcg-quiet-link-trim`, `--dcg-quiet-link-words-min`, the words' least width (their own longest word by default; a stacked `Table`'s cell sets 0, where its words then break at the cell), and `--dcg-quiet-link-words-max`, their most (the link less its mark by default; an `ActionBar` sets `none`, as its verbs are kept whole as its buttons' words are). Done |
| (the screen kit, `kit.html`) | `IconButton` | a control that is a glyph alone (Close, Edit, an arrow): a 44px square in the strong text's colour, the link colour on hover, its focus marks inside it. `label` (required) is its name (`aria-label`); the glyph is its child, `aria-hidden`, at `--dcg-icon-size`. `href` makes it a link; without one a `button` of `type` (button by default). An attachment (`{@attach}`) goes on the control, as on `Button`. `none`: an arrow that leads nowhere keeps its place, in `--dc-border-strong` (`GrayText` in forced colours), as a `span` whose `label` is words for a screen reader alone: no `aria-disabled` link (review 16). `data-*` and `aria-*` pass through. The proto's `con-iconbutton` (D6). No tokens of its own. `IconButtonProps` is a control (`href`, `type`) or `none`, never both (a type error). Done |
| (the Portal's phone toolbar) | `Menu` | a toolbar's secondary entries behind one button, after the WAI-ARIA menu button pattern. `label` names the trigger and the list, `items` are `{ label, onselect?, href?, icon?, disabled? }` (a button or a link; `icon` a snippet, decoration; `disabled` stays in the list and takes the focus, `aria-disabled`, muted, and does nothing), `glyph` the trigger's glyph (an ellipsis), `align` the end of the trigger the list's own end stands on (`end` by default; `start`, for a trigger at a row's start, opens it the other way: `position-area: block-end span-inline-end`). The trigger is an `IconButton` with `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`. The list is a `popover="manual"` `role="menu"` named by `label`, so no box round the trigger clips it, placed by CSS anchor positioning: under the trigger with its end on the trigger's end (`position-area: block-end span-inline-start`), on the side with more room (`position-try-order: most-block-size`), turned where it does not fit, scrolling in the room it has (a browser without anchor positioning shows it in the middle of the screen). Keys: Enter, Space or Down on the trigger open it on the first item, Up on the last; Down and Up go round, Home and End to the ends; Escape shuts it and returns the focus to the trigger; Tab shuts it and goes on. Choosing shuts it, returns the focus to the trigger, then calls `onselect`; a press outside shuts it. Looks from the game tokens: `--dcg-dialog-surface`, a `--dc-border-strong` hairline, `--dcg-dialog-shadow`, items in the body face, at least `--dc-target-min` high, the link wash at `--dcg-hover-tint` and `--dcg-press-tint` (C6), disabled in `--dc-text-muted`. Nothing moves, so reduced motion has nothing to stop. Forced colours: the list keeps its line, a disabled item is GrayText. No token of its own. Done |
| (the Console's Scenes) | `Grip` | the handle that moves a row of a list, a `ListRow`'s `handle`: an `IconButton` with the grip glyph (six dots, Lucide's `grip-vertical`, drawn by `Icon`) under a grab cursor. Dragged, it moves its row as the pointer passes the rows round it (`onmove(to, done)`: `done` false while the drag passes a row, true where the row ends up); pressed, it opens a `Menu` of the same moves (to the top, up, down, to the bottom; one that leads nowhere disabled), which is the keyboard's way and the way without dragging (WCAG 2.5.7). `label` names it ("Move The toll"), `at` and `count` are the row's place and the list's length, `onlift` says a drag began or ended (the row's `lifted`), `words` the menu's. It takes no touch scrolling (`touch-action: none`), so a finger drags the row. No token of its own. Done |
| (the screen kit, `kit.html`) | `RowGroup` | rows that are one group under a head (the proto's `con-rowgroup`): `title`, `kicker` (on a line of its own over the name, in the mono face, as `Name`'s: "Wirephreak" over a chain's name; heard before it), `count` (a snippet at the head's end: a `Pips` with its words, or words), `children` (`ListRow`s, drawn in a `List`). Rows you choose are one `fieldset`, its `legend` the head (the name in the tab face on the panel's band, the count in the mono face at its end), so a screen reader hears the group before each row; with `level`, read only, the head is a heading of that level over a plain group. A row a rule keeps is a `locked` `ListRow` with its `name`, which still posts when checked. A single choice among rows is `PickOne`'s. Inside `data-dc-specialty` (§5.2, `game/specialties.css`) the head takes the specialty's band and its type (`--dcg-spec-band`, `-on-band`, the kicker and the meta too); with none, the panel's raised band as before. Only the head's count sets `--dcg-pip-on-band` from `--dcg-spec-on-band`, so pips in the rows keep their usual colours. Done |
| (the screen kit, `kit.html`) | `Fold` | a part of a panel that opens and shuts (the proto's `con-fold`; with `empty`, its summary is an empty slot, as `builder-augs.html` draws "8 slots with nothing in the catalog": a `Slot`'s dashed `--dcg-slot-empty-line` and `--dcg-surface-well`, `lead` in the number's column, a whole line of a body of `Slots`): a `details`, so it works without scripts, whose `summary` is a row in a `ListRow`'s look (`title` in the value face, `meta` in mono capitals, the focus marks inside it) with two glyphs in its trail, `dcg-fold__when-shut` (a chevron to the side) and `dcg-fold__when-open` (down by default, up with `openChevron="up"`), one shown at a time. `level` (2 to 6): the title is a heading of that level inside the summary, margin reset, the look unchanged; `open` (shut by default; bindable, so `bind:open` follows the reader's presses and the app can open or shut it); `children` in the panel's padding, or with `flush` running to its edges (rows, a `RowGroup`); `lead`, the game's glyph at the row's start (beyond the brief: the sheet's specialty folds have one). Under 15rem the lead goes and the padding narrows. No token of its own. Done |
| (the screen kit, `kit.html`) | `Portrait` | a character's picture (the proto's `con-portrait`): `src` fills the square (`object-fit: cover`), whatever its shape (a character's 3:4 picture, a wide one: the grid's one cell is the box, `grid-template: 100% / 100%`, so the box never holds more than itself), `alt` empty by default (in a row it is decoration beside the name) and the owner's description on a Plate. Without `src`, the citizen glyph in a dashed square on the well (`dcg-portrait--empty`). `size`: `row` (`--dcg-portrait-size`, 2.75rem, a `ListRow`'s `lead`) or `plate` (`--dcg-portrait-size-plate`, 6rem), both squares that crop; or `whole`, the picture as it is, for the picture's own page and an upload's preview, where its owner sees it to describe it: drawn at its own shape (`object-fit: contain`), not cut, no wider than its place and no taller than `--dcg-portrait-whole-max` (24rem, so a very tall picture does not fill the screen), in the same line and well; without `src`, the glyph at a Plate's size. Forced colours: the system draws its line, still dashed where empty. Done |
| (the screen kit, `kit.html`) | `Pips` | a small count you read at a glance (the proto's `con-pips`): a pip (`--dcg-pip-size`, cut at two corners by `--dcg-pip-shape`) for each of `max`, the first `value` lit in the strong text's colour, the rest at `--dcg-pip-off` of it. Past the budget each pip over it is hatched (`is-over`, the core's poor-meter pattern), the first after a gap, so too many is not colour alone; `tone="warning"` draws those in the warning colour (a limit rather than a budget). `first`: the pips that start a group, each after a gap (`is-first`). The pips are `aria-hidden`: they always stand beside the count in words, `children`, in a `dcg-count` in the mono face; without words the pips are for a place that says the count itself. Drawn by value only: the sheet's pattern of gaps (a chain's Links with one missing) is a `RowGroup`'s rows. Forced colours: each pip a box in the line colour, filled when lit or over. Done |
| (the screen kit, `kit.html`) | `Slot`, `Slots` | a socket that holds one thing, or nothing (the proto's `con-slot`): its number (`index`, `aria-hidden`) in a column of `--dcg-slot-index-width`, its `label`, its `value` and the value's facts (`meta`), at least `--dcg-slot-min-height` high on the panel's band in `--dcg-slot-line`. Filled, a key in its corner (`--dcg-mark-key`, `--dcg-slot-key`); empty, cut into the panel (the well, `--dcg-slot-empty-line`) and saying so (`emptyLabel`, "Empty"). Read (no `options`), it is an `li`, its label, value and facts heard apart (review 17); with `href` (a read slot's alone: with `options` it is a type error) what it holds is a link to it, its `value` the link's words and its label plain text before it, the link stretched over the slot (its number, label and facts are the link's target too), the slot a `within` focus host with its marks inside its edge, as a `ListRow`'s, and a link's tint and underline under a pointer; its `data-*` go on the link (`data-sveltekit-reload`), and an empty slot links nowhere. Without `href` nothing changes. With `options` (`{ value, label, meta? }`, the first `''` for nothing) it is a control: a label round a `select` of `name`, `value` bindable and `onchange` after it changes, a glyph at its end (down where it holds a thing, a plus where empty), a choice made in its select before the page's scripts ran kept as they do (the bound value takes it and `onchange` hears it; where the select says the server's choice nothing happens), `none` the value that means it holds nothing ('' by default; a form that posts the slot's key for nothing, `left-eye:`, gives that key, so the slot is drawn empty), an option's text its `label` and its `meta` ("Neurolink · 1 EP · 2 Mod Slots", as `builder-augs.html` has it), the chosen option's `meta` again under the select, a repeat hidden from a screen reader (review 8), and `error`: the danger line, a bar at its start and the octagon and words, which describe the select (`aria-invalid`). `wide` takes a whole line of `Slots`. Under 13rem the number and the glyph give their room to the words. `Slots`: a size container round a `ul` (read) or a `div` (controls, a `group` named by `label`); by default as many field-wide lines to a row as fit; `layout="body"` two to a line (one under 20rem), a `wide` slot a line of its own; `layout="controls"` one a line, two from 50rem. The brief's `con-slots` classes are the library's `dcg-slots`, and its `__wide` the Slot's `wide`. Forced colours: the key and the plus in the line colour. Done |
| (the screen kit, `kit.html`) | `LinkTabs` | a row of links, one of them current (the proto's `con-tabs`): a `nav` named by `label`, links and never `role="tab"` (each leads to its own address), `aria-current="page"` on the `current` one, which takes the chosen tint and an edge under it. The row wraps and never scrolls, and a tab wider than the row wraps its words (review 9). `upright`: one under another, numbered (`index`), the current `aria-current="step"` with the edge at its start, each with its `state` at its end: `done` (a check, `doneLabel` "Filled in" unseen), `error` and `warning` (an octagon, a triangle, and `stateLabel`, "To fix 1"), `changed` (a diamond, `changedLabel` "Changed", and `notSavedLabel` ", not saved" unseen); with no state, `stateLabel` is unseen words ("Empty"). The current tab's state keeps its tone. Items with a `group` stand in a list named by that group's name, shown over them. Under 16rem an upright tab's state takes a line of its own under its number and name. `data-*` of an item go on its link. Forced colours: the current tab in the selection colours. No token of its own. An item's `meta`: words seen after its state's mark, in the tab's words (a done step's "3 learned", "Shared"), part of its name. Done |
| (the screen kit, `kit.html`) | `Plate` | the head of a record's screen (the proto's `dcg-plate`, the Sheet's): a `Portrait` at the plate's size (`picture`: `{ src, alt }`; none, the citizen glyph), the name as a `Name` of `level` (1 by default; `id`, the heading's, which a `Panel` round the plate takes as its `labelledby`, so the name is written once; or `panel`: the plate is its own `Panel`, lit unless `lit={false}`, one region named by its name heading with no other title drawn or heard, its `children` after it inside, so a caller writes no title and no copy of the name; without `panel` the plate is as it was) with its `kicker` inside the heading (whose it is: the prototype sets it as a line of its own; inside the heading a screen reader hears it with the name), one `line` of facts in the value face, its `chips` (`ChipProps[]`, a list), or `operator` (a string: the words that stand in the chips' place for a reader who sees it as its owner does, so the plate never says Yours to an operator; a word of it no line can hold breaks, as the name's, kicker's and line's do). The operator label is plain by default. `operatorBadge` gives it a border and chip padding. `actions` is a snippet of buttons. Below 30rem the buttons form two columns. The first spans both columns if it is filled or the action count is odd. Buttons on the same row stay equally tall when a label wraps. Below 16rem each button takes a row. Under 18rem the picture stands over the words. A size container. No token of its own. Done |
| (the screen kit, `kit.html`) | `Doors`, `Door` | a section's destinations as a grid of links (the proto's `con-doors`, D6; the brief's `con-` classes are the library's `dcg-doors`, `dcg-doorgroup`, `dcg-door`). `Doors`: a `ul`, as many doors to a line as fit, each at least `--dcg-door-min` wide; with `columns="one"` one door to a line at any width, no door taking two places (the doors that fit a line are the default, `auto`); with `label`, a group: a heading of `level` (3) in the mono face over the list, which it names. `Door` (an `li` round a link and focus host): `title` in the value face, `meta` a count ("42 rows") or counts (an array, each a line of its own so every door of a grid reads the same), `says` a sentence in the reading face, its glyph as `children` at its start (`aria-hidden`), and a chevron at its end; unseen stops after the title and each line, so a screen reader hears them apart. One row, a grid of the glyph, the words and the chevron: the chevron and the glyph never take a line of their own, and a word breaks only where the row cannot hold it; a door with a glyph under 9.75em of its own width (about ten letters beside the glyph: a phone with large text) drops the glyph, as the prototype's phone doors have none, and takes `--dc-space-sm` of padding and `--dc-space-xs` of gap. A wider door, and a door without a glyph, is drawn as before. Its line is `--dc-border-strong`, the link colour on hover. Forced colours: the chevron in the line colour. Done |
| (the screen kit, `kit.html`) | `Spread` | how a screen's body uses the screen's width (from the Console's `Spread`, where it was written first): `layout` `fill` (panels one under another), `columns` (side by side, as many as fit, each at least `--dcg-spread-column-width`: a grid, not CSS columns, since a `Panel` asks its own width in a container query, which a column that breaks its content does not answer), `split` (from 64em the body and `beside`, a list's width, before it with `side="start"` or after it; `sticky` keeps the body in view where the window is 34em high or more) and `read` (one column at `--dcg-spread-read-width`). Layout only, tokens above. Also `scrollTables(html)`, from `@dimm-city/ui/game/scroll-tables` (plain TypeScript, no Svelte, so server code imports it): puts each `<table>` of rendered Markdown in the box `Reading` scrolls, named by its columns, so a site need not write the wrapper. Done |
| (the screen kit, `kit.html`) | `Table` | an operator's table (the proto's `con-ledger`, D6; the brief's `con-` classes are the library's `dcg-ledger-frame`, `dcg-ledger`, `--plain`, `__name`, `__pick`, `__says`, `__refusal` and `dcg-check`). A real `table`: a `th scope="col"` a column, a row's name a `th scope="row"` (a link with `href`, a target at least 44 by 44 however short its words, which stay at its start; or its first cell); a cell is words, a `QuietLink` (`{ text, href }`) or a snippet (a `Chip`, a `time`), given its row (`Snippet<[row: TableRow]>`), so one snippet draws a column's cell for every row, reading what it needs by the row's `value`; a snippet that takes nothing is one still. Rows are `--dcg-row-min-height-dense` high and kept by their `value`. A row's `checked` is the box's default (`defaultChecked`, what the server draws): a tick made before the page's scripts run is kept, and the person's choice stands while the rows are the same; new rows (an answer's) or a changed `checked` set the box to what the row says, so a caller needs no `{#key}` round the table. `data-dc="table"` is on the frame (the container the narrow place is measured on); `data-*` and `aria-*` go on the `table`. Under 40rem of its own width (a container query) the head is hidden and each row stacks: the box, a small space, the name, then each cell with its column's name before it (`td[data-key]`), a long value wrapping and a word no line can hold breaking (in the name, its link, a cell's words or its `QuietLink`; never hyphenated). Drawn as a table too, a word no line of the table can hold breaks: an auto table's column is never narrower than its longest word, so a cell's words (an inline block), a name's link and a cell's `QuietLink` are never wider than 40% of the table's place (`40cqi`) and break a word only past that, so a 300-letter word never makes the page scroll sideways; a word shorter than that is drawn as before, and the columns as before. `selectable`: a checkbox a row (`dcg-check`, PickOne's square and tick, a 44px target; the drawn square lets the pointer through to the box, so a click lands on the input itself) named "Choose <name>", posting `selectable` and the row's `value`; a chosen row takes the pick tint and edge. `refusals`: a row's reason, by its `value`, in a row of its own under it with the octagon, in the danger colour, which describes the row's checkbox; the two read as one row. `plain`: no checkbox column, and a stacked row keeps its inset. Forced colours: a box and its tick in the system's line colour, a chosen row outlined in the highlight. Done |
| (the Gutterpress print plugin) | `Sheet` | the book's sheet, the one surface the other pieces stand on: a fill, an outline one line wide that follows the box's shape, and a hard offset shadow behind it (transparent outside the print look). `children`; `shape` (a CSS `clip-path` value that cuts the box, a polygon: none, a rectangle, by default; the outline and the fill follow it), `fill` (a CSS colour value; `var(--dcg-surface-panel)` by default), `line` (a CSS colour value; `var(--dcg-sheet-line)` by default), `flat` (no shadow, for a sheet inside another). Pass token expressions, not colour literals. The sheet pads by the line's width only: the padding round the words is the caller's. The three layers are drawn behind the words, inside the sheet's own box (`--dcg-z-sheet-*`); only the shadow reaches outside it. Forced colours: the layers are dropped for a plain edge. The other pieces of the book are built on it. Done |
| (the Gutterpress print plugin) | `Skill` | a skill card (the plugin's "skill card"): a tab with the skill's name and tier over a body with the flavor line, the abilities and the closing line. `title` (the tab's heading, of `level`, 4 by default), `tier` (the pill at the tab's end, "Tier 2"), `flavor` (the italic line, with its quote mark), `kicker` (the closing line, stuck at the foot like a sticker), `children` (`Ability` lines and paragraphs). In `data-dc-specialty` the tab takes the specialty's mid fill and shape, the pill its chip colours, the body its silhouette and outline, the closing line its band colour; with none the tab is the near-black bar (`--dcg-fill-ink`) and the body a rectangle. Done |
| (the Gutterpress print plugin) | `Ability` | one line of a skill's abilities: an `ApChip`, then what the ability does, in two columns (the chip's is `--dcg-skill-ability-column`) so the words start at one place in every line. `cost` (`string \| number`), `kind` and `label` (both go to the chip), `children` (phrasing content only: it stands in a paragraph; may hold a bold name and a `RollTheDie`). Done |
| (the Gutterpress print plugin) | `ApChip` | what an ability costs in action points, a small chip a hair askew. `cost` (`string \| number`: `2`, `0`, `X`), `kind` (`standard` by default, a deep blue fill; `free`, an unlit lamp, outline only; `variable`, deep magenta; `reduced`, cyan and a down arrow; `increased`, red and an up arrow; `special`, amber), `label` (the chip's name for a screen reader; by default "2 AP", "Free", "X AP, variable", "1 AP, reduced"). An image with that name; the drawn text is decoration, and the lamp and the arrows are drawn, so a kind is not colour alone. Done |
| (the Gutterpress print plugin) | `RollTheDie` | the instruction ROLL THE DIE!. By default a mark in a sentence: bold, in the specialty's ink (or the palette's magenta), a dotted line under it, never broken across lines. `call`: the die call, a paragraph that is only these words, a chip with a pointed end and the die drawn in it, tipped over a hard shadow. `children` (the words). Use the call alone on its line. Done |
| (the Gutterpress print plugin) | `SkillChain` | the plugin's "learning path": a shaped shell holding a title band, a line of intro, the skills' names as a numbered chain of stickers with a » between them, then the skill cards (`children`). `title` (the path's name, a heading of `level`, 3 by default), `code` (the sticker at the band's start, "AM-1"), `intro` (one line in italics), `steps` (`string[]`: the skills' names in order, an ordered list, numbered, so the order is told by the numbers and the », not by colour), `children`. In `data-dc-specialty` the shell takes the specialty's silhouette, the band its colour, rule, ticks and facet, the stickers its dark chip; with none a rectangle and the near-black bar. Done |
| (the Gutterpress print plugin) | `SpecialtyIntro` | a specialty's opening block: a shaped sheet with the title band across its top, the tagline in italics under it, then the introduction (`children`: paragraphs, lists, and `h3`/`h4` sub-headings that take the specialty's ink with a line under them). `title` (the band's heading, of `level`, 2 by default), `tagline`. Specialty as for `SkillChain`. Done |
| (the Gutterpress print plugin) | `SpecialtyCard` | the catalog card for one specialty: a shaped sheet with the name as a band, the tagline in capitals under it over a line in the specialty's colour, and the summary (`children`) beside a small portrait. `title` (the band's heading, of `level`, 3 by default), `tagline` (the specialty in two words), `portrait` (a snippet: an `img` with its own alternative text), `children`. Specialty as for `SkillChain`. Done |
| (the Gutterpress print plugin) | `ClassTag` | the small tag that names a specialty or class: a square dot in the specialty's colour and the name in capitals, on a boxed chip. `children` (a word or two). The dot takes the accent where no `data-dc-specialty` is set. The name is always written, so the colour is never the whole message. Done |
| (the Gutterpress print plugin) | `Outcomes` | the outcome ladder every roll resolves against: a cut plate with a dark head over one band per row, a coloured key cell (the roll and the band's name) then the band's words. `outcomes` (`{ kind, roll?, label?, text }[]`, best first; `kind` is `crit`, `hit`, `mixed`, `miss` or `fail`, which sets the colour and, unless `roll` and `label` replace them for another die, the name and roll: Triumph 20, Success 11-19, Hard Choice 6-10, Failure 2-5, Catastrophe 1, a d20's), `title` (`Outcomes`), `level` (3). A band is told by its name and place, not colour alone. The plugin's rows (`div.dc-outcome-row`) in a group named by the heading, not a list. A band's words stand beside its key while they have `--dcg-outcomes-words-min` of room, else under it, so no word leaves the window with the text doubled. Done |
| (the Gutterpress print plugin) | `RollTable` | a random table, one die and equal-weight rows: a real table in a cut plate, a caption bar holding the die chip and the name, a head row (Roll, Result), one ruled row a result, the roll in the mono face set off by a rule. `caption`, `die` (`"d20"`, a chip in the caption bar; none by default), `resultHead` (`Result`), `rows` (`{ roll, result }[]`). Done |
| (the Gutterpress print plugin) | `Callout` | the book's editorial aside, a `role="note"`: one shell, nine kinds told by silhouette, edge and label before a word is read. `kind`: `note` (the default; chamfered, a blue rail), `warning` (a sign plate, a hazard-stripe rail, a yellow tape label), `dm` (a file folder under a dark bar: for the Dream Master only), `vibe` (the narrator's voice; long diagonals, violet), `origin` (a torn foot and a rubber stamp), `location` (the same document in teal), `visit` (a wobbling outline ending in a signpost point), `example` (a ticket with a V cut from its edge), `read-aloud` (a speech bubble with a tail, in upright type). `label` (the word on the kind's sticker, the kind's own by default), `title` (a heading under the label, of `level`, 3 by default), `children`. Done |
| (the Gutterpress print plugin) | `Definition` | a term and its meaning as a `dl` of one `dt` (`term`) and one `dd` (`children`). `kind`: `plain` (default; a rule over a white block, the meaning in italic), `lucid` (the roll's sharp state: chamfered corners, a blue outline with a cyan hairline inside), `surreal` (reality pushing back: a dark sheet with light type, a skewed outline torn along its foot, the headword leaning). Lucid and surreal differ in value, edge and type, so they stay opposites in greyscale; only the headword leans, the text is never rotated. Done |
| (the Gutterpress print plugin) | `Steps` | a numbered procedure: an `ol` on a sheet with a solid number strip down its start edge (`--dcg-steps-strip-width`), each step a ruled row beside its number. `children`: one `li` each, which may carry a bold lead, a link or a `RollTheDie`. The numbers are drawn, two figures each (01, 02), and not read twice. Done |
| (the Gutterpress print plugin) | `StatBlock` | a creature or an NPC read at one glance: a sheet with both right corners cut and a rail down its start; the name under a rule, a line of what it is, the stats, then the traits. `title` (the heading, of `level`, 4 by default), `meta` (the line of what it is), `stats` (`StatStripItem[]`, drawn as a `StatStrip`), `children` (an `h4` to `h6` in it is a section label with a pip and a rule under it; an `Entry` in it sits in the block flat, ruled off rather than boxed). Done |
| (the Gutterpress print plugin) | `StatStrip` | a row of labelled values as the plugin's one-row `table.dc-stat-strip` (a label heading each value), the bands sharing one frame; nothing for no stats. `stats` (`{ label, value: string \| number }[]`); a long word breaks rather than overflowing. Done |
| (the Gutterpress print plugin) | `GlanceTile` | one fact to read at a glance, a big value under a small label: a frame, a label band with its top-right corner cut, a hard shadow behind in the print look. `label`, `value` (`string \| number`: a figure is drawn in the readout's digits, words in the name face). Several sit in a grid the caller makes. Done |
| (the Gutterpress print plugin) | `Entry` | one item of a catalogue; the six kinds are told apart by silhouette and by a badge with the kind's word, and each has its own hue for rail, rule and name. `kind`: `gear` (default; a hang tag), `augment` (a spec chip), `treasure` (a gem), `vehicle` (a plate), `drug` (a prescription label), `program` (a cartridge). `title` (the heading, of `level`, 4 by default), `label` (the badge's word, drawn from `data-kind-label`), `tagline` (one italic line), `cost` (stamped as a tag), `children` (the description and `EntryField`s). In a `StatBlock` it is drawn flat. Done |
| (the Gutterpress print plugin) | `EntryField` | one labelled fact in an entry: a small slanted label chip with its words after it, on a line with a rail at its start. `label`, `kind` (`note` default, a plain line; `specs`, the dark strip with a yellow rail; `effect`, a solid frame and a + on the chip; `side-effect`, a dashed frame and a minus), `children` (phrasing content only). Kinds differ in shape and mark, not in colour alone. Done |
| (the Gutterpress print plugin) | `FactionCard` | an organization's profile, a sheet whose silhouette, top band and badge say its kind. `kind`: `megacorp` (default; a stepped outline under a blue band with a cyan edge), `cabal` (long slashes, violet), `cult` (torn top and foot under a blood band), `enforcer` (an octagon in a heavy frame, a hazard-tape band, the name on a yellow label); the badge says the kind in a word. `title` (the heading, of `level`, 3 by default), `tagline`, `children`. Done |
| (the Gutterpress print plugin) | `ChoiceCard` | one choice made at creation, a sheet whose silhouette and edge say which. `kind` (required): `flaw` (cracked, a ragged foot, a red band), `ideal` (a ticket stub with a V notched in both sides, a rule under the name, blue), `dream` (rising steeply to the right, a double edge, perforated tears along the foot, violet); the kind's word is a label over the title. `title` (the heading, of `level`, 3 by default), `children` (a `blockquote` in it is the one line of voice, ruled down its start). Done |
| (the Gutterpress print plugin) | `Section` | a titled section of a book, one of eight `kind`s, told by silhouette, title bar and edge: `panel` (default; rules and procedure, a solid blue bar), `reference` (a look-up, a pale bar ruled in ink), `lore` (the world, a deep violet bar, a torn top), `dm` (behind the screen: an ink head with the Dream Master's sign, in a cyan frame), `choose` (a form to fill in: no bar, a ticket's notches, a yellow "Choose" stamp), `challenge` (an ink title bar in yellow, a heavy frame), `slate` (a binding ruling: an ink body under a red band, a "Binding" tag), `shard` (fiction: plain paper under a grey strip, a torn foot). `title` (the heading, of `level`, 2 by default; it names the section), `label` (the kicker word by the title, where a kind has one: `Binding`, `Choose`, `Dream Master`; any kind takes one), `children`. Done |

Game components read core roles for colour, type, space and motion. `game/theme.css` holds only what the core has no
role for, each built from a core token where one exists:

| Group | `--dcg-*` tokens |
| --- | --- |
| Dialog | `--dcg-dialog-surface`, `-dialog-surface-raised`, `-dialog-divider`, `--dcg-scrim` |
| Toast | `--dcg-toast-surface`, `-toast-border`, `-toast-shadow`, `-toast-padding-block`, `-toast-inset` (from the screen's edge), `-toast-forced-border`, `--dcg-z-toast` (the Toast's own values, which no core role holds). Inside a `data-dc-theme` a toast takes that theme's `--dc-surface-overlay` instead of the night surface, and a status edge that theme's link colour, so it reads in paper |
| Layouts (L5) | `--dcg-ambient-grid-line`, `--dcg-z-ambient`, `--dcg-page-max-width`, `-page-surface`, `-page-border`, `--dcg-z-page`, `--dcg-error-surface`, `-error-max-width` |
| Dialogs (L4) | `--dcg-dialog-shadow`, `-dialog-divider-width`, `-dialog-close-hover-border`, `--dcg-type-dialog-title` and its tracking; `--dcg-button-danger-fill`, `-button-danger-plate` (optional: a game sets them to override `ConfirmDialog`'s destructive button; unset, it takes `--dc-danger` where it stands); `--dcg-overlay-scrim`, `-overlay-scrim-loss`, `-overlay-scrim-victory`; `--dcg-caption-border`, `-caption-surface`, `-caption-offset`, `-caption-max-width`, `-caption-gap`, `-caption-padding-inline`; `--dcg-z-caption`, `--dcg-z-behind`; `--dcg-type-mono-small` and its tracking |
| Hud | `--dcg-hud-surface` (the caption's), `-hud-shadow`, `-hud-corner`, `-hud-max-width` (960px), `-hud-cell-min` (6.5rem: where the cells wrap), `-hud-foot-height`, `-hud-bar-width`, `-hud-frame-line` and `-hud-frame-width` (the frame's line and width; set by a screen, declared nowhere: unset, the Hud reads `--dcg-frame-border` and `--dcg-dialog-border-width` where it stands); `--dcg-type-hud-value`, `-hud-max`, `-hud-slash` (the LED face for the number and its max, the mono face for the slash) |
| GameCard | the Solo RPG's values, in night; paper and light `system` redeclare the ones that are colours of a night surface. Shape: `--dcg-gamecard-corner` (14px chamfer), `-gamecard-border-width` (2px, the poster's frame), `-gamecard-blur` (12px: the glass blur behind the poster and entry fills), `-gamecard-forced-border` (`1px solid CanvasText`). Poster: `-gamecard-surface` (the glass fill), `-gamecard-art-surface` (`#05070d`, behind the art) and `-gamecard-art-line` (the line under it), `-gamecard-frame-1` to `-5` (five gradients from `--dc-link`, `--dc-accent-alt` and `--dc-accent`, one per card in turn; one `--dc-rule-accent` in paper), `-gamecard-remove-surface`. Text: `-gamecard-text` (`#d5dfeb`: the description, and the overflow icon), `-gamecard-meta` (`#9fb3c8`), `-gamecard-badge` (`#f0abfc`), `-gamecard-entry-meta` (`#b8c5d6`). Entry: `-gamecard-entry-surface`, `-entry-surface-accent` (the tint of a good ending), `-entry-hover`, `-entry-frame` (`--dc-accent-alt` at 72%), `-entry-frame-accent` (gold at 55%); the menu: `-gamecard-menu-line`, `-menu-hover-line`, `-menu-hover-surface`, `-menu-shadow` (the one drop shadow, as a menu is a plain box; `none` in paper) and `--dcg-dialog-surface` for its fill. Values the core has a role for use it: the title `--dc-accent` in `--dc-font-title` (28px) with the heading tracking, the entry title `--dc-text-strong`, the danger colour `--dc-danger`, the prompt `--dc-link`, the motion takes the core's scale, in `-gamecard-dur-enter` (`--dc-dur-enter`, ease-out), `-gamecard-dur-entry` (`--dc-dur-overlay`) with `-gamecard-ease-entry` (Solo's quint out, 20px rise, 50ms apart by index) and `-gamecard-dur-hover` (`--dc-dur-state`), and `-gamecard-menu-padding` (4px); reduced motion makes every change instant. The entry's purple frame is `--dc-accent-alt` at 72% (3.2:1 against the night and neon page; the owner chose 3:1 over Solo's 55% purple, 2.2:1); the gold frame of a good ending is 4.7:1, paper's edge is `--dc-rule-accent` |
| DiceThemePicker | `--dcg-dice-tile-min` (5rem: the least width of a tile, which sets `--dc-pick-tile-min` for the picker; three to a row at 320px, as Solo's), `-dice-preview-size` (4rem) |
| Frame | `--dcg-frame-border`: a gradient from `--dc-link` to `--dc-accent-alt`. The tokens built from a `--dc-*` role resolve on `:root`, so `game/theme.css` declares them again in `[data-dc-theme='paper']` and light `system`: the frame and caption edge `--dc-rule-accent`, the Dialog, Caption, Hud, page and error surfaces `--dc-surface-overlay` (or raised), the divider the muted text colour (3:1), and the shadows `none` (a `box-shadow` draws the rectangle, not a clipped corner); also the toast's edge (`--dc-rule-accent`) and shadow, and the scrims (`--dcg-scrim`, `--dcg-overlay-scrim` and its two tints) as a paper fill. Inside any theme the toast's surface is `--dc-surface-overlay` and its edge the link colour at 55% |
| Glow | `--dcg-glow-accent`, `-glow-accent-alt`; `--dcg-glow-title`; `--dcg-atmosphere-primary`, `-secondary` |
| Shape | `--dcg-dialog-corner`, `-caption-corner`, `--dcg-dialog-border-width`, `-caption-border-width`; `--dcg-dialog-forced-border` (the panel edge in forced colours); `--dcg-caption-forced-border` (the caption's edge in forced colours, 1px) |
| Type | `--dcg-font-mono` (numbers): `'Share Tech Mono', var(--dc-font-code)`; `--dcg-font-led` (the LED readout): `'DSEG7 Classic', var(--dc-font-code)`; `--dcg-type-mono` (a whole `font` value in `--dcg-font-mono`, 14px) and its tracking. Stacks, so without `game/fonts.css` they fall back to `monospace` (owner, 2026-12-12: "Add them to ui library as part of the game styles") |
| Motion | `--dcg-dur-ambient` 8s, `--dcg-dur-pulse` 1.6s (one pulse of a `Loading`'s ring) |
| Atmosphere | `--dcg-ambient-1`, `-ambient-2` |
| Screen kit: surfaces | `--dcg-surface-void` (the night behind the panels, the GameCard's art surface), `-surface-panel` (the Dialog's), `-surface-panel-raised` (a panel's band), `-surface-well` (`--dc-surface-sunken`: a field, a picture with none), `--dcg-line` (the hairline: the Dialog's divider); `--dcg-void-grid`, `-void-grid-size`, `-void-grid-strength` (the still grid on the void); paper and light `system` declare the colour ones again. `--dcg-night-sunken` and `--dcg-night-shade`, the two raw values `game/night.css` reads |
| Screen kit: type | `--dcg-type-screen-title` (a screen's fixed name: the title face, never larger than its line allows eleven letters), `-strip-title`, `-name` (a name someone typed: the label face, never the display face) and its tracking, `-panel-title` and its tracking, `-value` (a value in words, a row's title), `-tab` and its tracking, `-logo`, `-stat` (the LED face, large) |
| Screen kit: marks | `--dcg-mark-size`, `-mark-chevron`, `-mark-diamond`, `-mark-plus`, `-mark-key` (shapes drawn in the text's colour, as `--dc-mark-out-shape`); `--dcg-icon-size` and `-icon-stroke` (a glyph of an app's sprite); `--dcg-tone-mark-size` (a tone's glyph, the HudCell's size); `--dcg-tone-tint-warning` (6%) and `-danger` (10%), `--dcg-hover-tint` (8%) |
| Panel | `--dcg-panel-corner` (12px, the Button's cut), `-panel-border-width` (the Dialog's), `-panel-padding`, `-panel-gap` (between panels), `-panel-rise` (8px: how far a panel rises as it arrives); `--dcg-stagger` (50ms between panels arriving); `--dcg-button-mark-none` (`none`) and `--dcg-here` (0px), what a Panel or an ActionBar under 15rem sets a Button's mark and its gap to |
| Reading | `--dcg-reading-scroll-cover` (3rem, the cover where a scroll box's content ends) and `-reading-scroll-edge` (1rem, the edge that says there is more) |
| Spread | `--dcg-spread-list-width` (22rem: a split's narrow column), `-spread-column-width` (40rem: the least width of a column of `columns`), `-spread-read-width` (the measure, a 20rem side column and four panel gaps: `read`), `-spread-sticky-top` (`--dc-space-lg`: where a `sticky` body stands; an app with a bar at the top adds the bar's height) |
| Chip | `--dcg-chip-padding` (the GameCard badge's), `-chip-mark-stroke` (2.5, the HudCell mark's line); the mark is `--dcg-tone-mark-size` |
| Rows | `--dcg-row-min-height` (3.5rem: a title and its meta), `--dcg-row-padding-inline` (0.75rem), `--dcg-field-min` (16rem: a row of a `List` with `columns="field"`, as wide as a form's field); the chosen bar, tint and square are `PickOne`'s (`--dc-pick-*`), the refused bar the field's error edge |
| FieldRow | `--dcg-fieldrow-min` (12rem: a column's least width, a field's or the action's) |
| ActionBar | `--dcg-menu-bar-height` (3.5rem: the menu bar on a phone, whose place the bar takes); `--dcg-actionbar-needs` (14rem: Cancel and Save), `-needs-steps` (22rem: Back, the picker, Next, Save), `-needs-bulk` (22.5rem: a selection's count and three actions), the least width of each one row, measured in the prototype's words; `--dcg-window` (100vw) and `--dcg-far` (9999), from which the bar works out `--dcg-actionbar-foot`; `--dcg-actionbar-beside` (`--dcg-here`, 0: what the frame takes beside the bar, which the frame sets), `--dcg-actionbar-foot` (the frame's `inset-block-end` for the bar, worked out on the bar from its needs; declared on `:root` with the same value so a frame's stylesheet may read it) |
| Portrait | `--dcg-portrait-size` (2.75rem, a row's lead) and `-portrait-size-plate` (6rem, a Plate's picture); `--dcg-portrait-whole-max` (24rem: the height a `whole` picture stays under) |
| Pips | `--dcg-pip-size` (0.625rem), `-pip-gap` (0.1875rem, twice it before a group), `-pip-shape` (the cut corners), `-pip-off` (22%: how much of its colour an unlit pip keeps). On a specialty band, `--dcg-pip-on-band` colours the count text and lit marks. Without it the text uses `--dc-text-muted` and the marks use `--dc-text-strong`. |
| Slot | `--dcg-slot-min-height` (3.5rem), `-slot-index-width` (2.5rem), `-slot-key` (0.75rem: the key in a filled slot's corner), `-slot-line` and `-slot-empty-line` (a hairline of `--dc-border-strong`, solid, or dashed where it is empty; paper and light `system` declare both again) |
| Doors | `--dcg-door-min` (14rem: a door's least width in its grid, wide enough for a name of some 18 letters on one line) |
| Table | `--dcg-row-min-height-dense` (2.75rem: a table's row, denser than a list's) |
| Sheet | `--dcg-sheet-line` (`--dc-border-strong`; paper and print: `--dc-text-strong`), `-sheet-line-width` (2px), `-sheet-shadow` (transparent; print: the ink at 28%), `-sheet-shadow-x` (3px), `-sheet-shadow-y` (4px), `--dcg-z-sheet-fill`, `-z-sheet-line`, `-z-sheet-shadow` (−1, −2, −3: the three layers inside the sheet's own context). §5.2, "The book's pieces" |
| Hue | `--dcg-hue-<hue>`, `-<hue>-fill`, `-<hue>-on`, for the thirteen hues; `--dcg-fill-ink` and `-on-fill-ink` (the near-black bar and its type). §5.2, "The hue palette" |
| Book pieces | one group a piece, each its cuts, rails, rules, widths and silhouettes (a `polygon()` per shape): `--dcg-band-*` (the title band of `SkillChain`, `SpecialtyIntro` and `SpecialtyCard`: its padding and rim), `--dcg-chain-*` (`SkillChain`, `SpecialtyIntro`: the stickers' tilt, the » and the rail; `--dcg-type-chain-chip`), `--dcg-classtag-*` (`ClassTag`'s dot), `--dcg-speccard-*` (`SpecialtyCard`'s portrait), `--dcg-skill-*` (`Skill`, `Ability`, `ApChip`, `RollTheDie`: the chip's width, the ability column, the tilts, the die call's cut; `--dcg-type-skill-ap`), `--dcg-outcomes-*`, `--dcg-rolltable-*`, `--dcg-callout-*` (the rail widths, the cuts, one `-shape-<kind>` a kind), `--dcg-definition-*`, `--dcg-steps-strip-width`, `--dcg-stat-*` (`StatBlock`, `StatStrip`, `GlanceTile`), `--dcg-entry-*` (`Entry`: a `-shape` a kind, the badges' shapes), `--dcg-card-*`, `--dcg-faction-*`, `--dcg-choice-*` (`FactionCard`, `ChoiceCard`) and `--dcg-section-*` (`Section`: a `-shape` and `-bar-shape` a kind). Colours come from the core roles, the hue palette and `--dcg-spec-*`, not from these |

`--dcg-glow-title` is the one title glow (the rule in §2.2: one layer, at most `0 0 8px` at 35% alpha, in the title's own colour, since `currentColor` resolves on the element that sets `text-shadow`). A game screen sets `text-shadow: var(--dcg-glow-title)` on its main display title only, one per screen. It is never set on a reading page's title, a label, an LED or other value, or a link (hover included); a test keeps the token within 8px and 35%.

`game/theme.css` also imports augmented-ui (167 kB minified, every rule attribute-scoped), because `Dialog` and
`Caption` draw their frames with it. The sheet is vendored beside it (`augmented-ui.min.css`, 2.0.0, with its
BSD-2-Clause licence) and imported by a relative path, so it works from a CDN too and is not a dependency. A project
that imports no game CSS never loads it.

`game/fonts.css` holds only the `@font-face` rules for Share Tech Mono (HUD numbers) and DSEG7 (the LED readout),
with their licence files beside them; the tokens that name them live in `game/theme.css`, so import order does not
matter.

**The print look in the game layer.** `[data-dc-theme='print']` in `game/theme.css` is the `paper` block's tokens again, with the same values except where white would land on white (the comment in the file says so): the wall (`--dc-surface-page`) lies behind the sheets, so `--dcg-surface-void` is the page (`--dc-surface-page`), not a sheet; a band on a white sheet (`--dcg-dialog-surface-raised`, so `--dcg-surface-panel-raised`) is the pale concrete `--dc-surface-sunken` where paper's is `--dc-surface-raised`; a card's picture well (`--dcg-gamecard-art-surface`), an entry under the pointer (`--dcg-gamecard-entry-hover`) and a menu row under it (`--dcg-gamecard-menu-hover-surface`) are pale concrete too, so each reads on its white card. The page (`--dcg-page-surface`) stays white: it is a sheet on the wall. A sheet casts the book's hard offset shadow here only (`--dcg-sheet-shadow`, the ink at 28%; transparent in every other look).

**The book's pieces.** `Sheet` is the surface the other pieces of the plugin's book stand on; each takes the plugin's construction (silhouette, band, rail, label) and reads its colours from the core roles, the hue palette and the specialty tokens, so it holds in every look; print is the one that matches the plugin's pictures most closely. What does not port is the page: no break rules, no `@page`, no print units. Each piece has a `/* <Piece>: … */` token block in `game/theme.css` (the "Book pieces" row above). The specimens are the screen kit's Book group (`/game/kit?group=book`), one a piece, held to the same checks as the rest of the kit. Vocabulary: the plugin's "learning path" is `SkillChain` here, and its "skill card" is `Skill`.

**One set of rules: the pieces and the plugin's HTML.** A site that renders the authors' markdown with the plugin (`md.use(gp)`, raw HTML off) gets the plugin's DOM; a site that draws a record with the pieces gets a piece. They must look the same, so they are the same: each piece emits the plugin's own elements and classes (`Skill` is `div.dc-skill-card > .dc-card-tab + .dc-card-body > .dc-card-inner`, `Callout` is `div.dc-alert.dc-note`, and so on; the CHANGELOG lists them all) and has no style of its own, and `game/book.css` styles those classes, unscoped and unlayered, for both. A piece keeps its `data-dc` hook (tests and sites select by it) and its props; what it adds to the plugin's DOM is the accessible part (an `aria-labelledby`, a `role`, a `th scope`). Rules key on classes and structure, never on a heading's level (`:is(h1, h2, h3, h4, h5, h6)` or the plugin's class: `.dc-tab-title`, `.dc-card-heading`, `.dc-block-title`), so a site may set a title to its page's outline. The plugin's own stylesheets are not loaded: they are print CSS (pt sizes, `@page`, break rules, the plugin's palette), and book.css takes its colours from the core roles, the hue palette and the specialty tokens, so the plugin's HTML holds in night, `paper`, `system` and `print` as the pieces do. What the screen ignores: `@page`, chapters, the walls and paste-up, neon signs, `@columns`, continuation cards, the break rules (`dc-lead-in`, `dc-flush`, `dc-npc-compact`'s density). A sheet (fill, line that follows the shape, hard shadow in print) is drawn by two pseudo layers on the host, as `Sheet` draws it with spans. `.dc-field` is also ui's form `Field` class, so book.css keys an entry's field as `.dc-field:has(> .dc-field-label)`. The drift guard is `test/book-css.test.ts`, over `test/plugin-html/` (the plugin's HTML for each fixture, written by `npm run plugin-html`); `/game/book` shows the fixtures in any look.

**The hue palette.** Thirteen hues give a kind its identity (a callout's violet, a flaw's red): `blue`, `cyan`, `magenta`, `violet`, `indigo`, `teal`, `green`, `lime`, `yellow`, `amber`, `orange`, `red`, `slate`. Each has three tokens:

| Token | Use | Contrast |
| --- | --- | --- |
| `--dcg-hue-<hue>` | the hue as text, rail or frame colour on a sheet | 4.5:1 or more on `--dcg-surface-panel` and its raised band, in every look. `:root` holds night's (the bright end); `paper`, light `system` and `print` each declare their own (the same values in the three, a test keeps them equal); `neon` declares none and keeps night's |
| `--dcg-hue-<hue>-fill` | a solid label's fill | with `-on`, 4.5:1 or more |
| `--dcg-hue-<hue>-on` | the type on that fill | the same in every look: raw colours, declared once on `:root`, not again per look |

`--dcg-fill-ink` (`#2f2622`) and `--dcg-on-fill-ink` (`#ffffff`) are the near-black bar and its type.

**`game/specialties.css`** (`@dimm-city/ui/game/specialties.css`, opt-in, imported after `game/theme.css`). Custom properties only: it draws nothing. An element with `data-dc-specialty="<name>"`, and everything inside it, takes that specialty; the ten names are `augmerc`, `proxy`, `streetwarden`, `gutterdruid`, `cybersurgeon`, `wirephreak`, `technosorcerer`, `etherlock`, `dualist`, `generalist`. Every block declares the same list of properties (a test compares them). The book's pieces and `RowGroup`'s head read the public `--dcg-spec-*` tokens; only accent and ink come as a `-dark` and a `-light` pair, which the look picks from, and a reader takes the unsuffixed ones.

| Token | What it is |
| --- | --- |
| `--dcg-spec-accent` | the signal colour (a rail, a frame, a mark) |
| `--dcg-spec-ink` | the colour for text on a sheet, 4.5:1 or more on the sheets' surfaces |
| `--dcg-spec-mid`, `-on-mid` | the tab's fill, the same in every look, and its type (white, shared) |
| `--dcg-spec-dark` | a chain chip's fill, the same in every look; its type is `-on-mid` |
| `--dcg-spec-band`, `-on-band` | the title band's fill and its type |
| `--dcg-spec-chip-fill`, `-chip-text`, `-chip-edge` | the tier pill |
| `--dcg-spec-line` | a specialty sheet's outline: its accent in the dark looks, `--dc-text-strong` in the light |
| `--dcg-spec-band-rule`, `-rule-height`, `-tick`, `-tick-style`, `-tick-width`, `-rule-skew`, `-rule-bleed` | the band's rule and the ticks laid on it |
| `--dcg-spec-band-facet`, `-facet-width`, `-facet-shape` | the band's lighter or darker plane |
| `--dcg-spec-band-rim`, `-band-reg` | an inner rim light, and a second ink printed 2px off (`box-shadow` values) |
| `--dcg-spec-edge-top`, `-edge-rest`, `-edge-title` | polygon point lists: the top edge with its two corners, the rest of the outline, the band's foot |
| `--dcg-spec-shell-shape`, `-title-shape` | the whole polygons built from them: a chain's shell, a band |
| `--dcg-spec-tab-shape`, `-body-shape` | the tab's and a card body's silhouettes (Proxy's top-centre gate and Gutterdruid's cut top corners are part of the body's top edge) |

Ink and accent come as a `-light` and a `-dark` value, picked by the look: `paper` and `print`, and `system` on a light device, take the `-light` one; the brand's dark look and `neon` the `-dark` one. The band and chip colours are the same in every look. A look set on the specialty's own element wins over one above it. **Fallbacks:** without the file every `--dcg-spec-*` token is unset, and a piece writes the fallback beside it: ink `--dc-link`, accent `--dc-accent` (`ClassTag`), band and tab `--dcg-fill-ink` with `--dcg-on-fill-ink` type, line `--dcg-sheet-line`, shapes `none`. So the pieces work without a specialty, as the near-black bar on a rectangle. `RowGroup`'s head takes the specialty's band and its type inside `data-dc-specialty` (`--dcg-spec-band`, `-on-band`), and with none the panel's band as before. A new specialty is a block of its own with the accent and ink pairs and the band and chip colours, added to the list in `test/book-tokens.test.ts` (see the head of the file).

### 5.3 API conventions

| Convention | Rule |
| --- | --- |
| Mode | every component calls `$props()`, so it is in runes mode |
| Props | a typed, exported `interface XProps`. Closed: no `class` or `style` props; the look comes only from tokens, including per-instance custom properties. Wrappers of a native element pass through only `aria-*`, `data-*` and attachments |
| Content | `children: Snippet`; named snippets for regions (`footer`). Never slots |
| Events | lower-case callback props: `onclose`, `onconfirm`, `oncancel`, `ondismiss`. Never `createEventDispatcher`. `Button` takes no `onclick`; its action comes by `{@attach}` (§5.1) |
| Binding | `$bindable` only for `open`, and for a form control's `value` (`Field`, `Range`, `PickOne`) and `checked` (`Switch`), so an app writes `bind:value` as it does on the native element. Every bindable also has its callback (`onchange`, `oninput`), which fires after the bound value has updated, so it reads the new value. No other prop becomes bindable without a new owner decision |
| Text | every visible string is a prop with an English default |
| IDs | `$props.id()` |
| Accessibility | native elements first (`<button>`, `<a>`, `<dialog>`); 44px targets (`--dc-target-min`); a visible focus mark (§3.4); `prefers-reduced-motion` honoured in every transition; live regions for `Toast` and `Loading`; dialogs labelled by their title |
| Framework | no `$app/*`, no stores, no context; hrefs come in as props. `ToastQueue` is a class with `$state` inside, which the app makes and passes to `ToastRegion` as a prop: not a store, and no global the library owns |

Two exceptions: per-instance sizing tokens on `Button`, and `Overlay`'s stacking prop.

---

### 5.4 Icons: `@dimm-city/ui/icons`

The icons the components draw, one Svelte component each, for a project's own use too: `Check`, `TriangleAlert`,
`OctagonAlert`, `Info`, `X`, `ChevronDown`, `ChevronRight`, `ChevronLeft`, `ChevronsRight`, `ChevronsLeft`, `Ellipsis`.
Each is a [Lucide](https://lucide.dev) icon, its SVG copied in (no dependency; Lucide's licence is
`icons/LICENSE.txt`), drawn by `Icon`: Lucide's 24 by 24 grid, in strokes.

An icon is styled by where it stands. Its colour is the text's (`currentColor`) and its size the text's (`1em`; `size`
sets another, a CSS length or a number of pixels). A class, a `style` and `data-*` go to the `<svg>` (the one exception to
§5.3's closed props: an icon has no look of its own to protect), and a CSS rule on it wins over every attribute, so a
component sets `inline-size`, `block-size`, `stroke-width` and `color` from its own tokens. It is decoration
(`aria-hidden`) unless it has a `label`: it is then an image with that name. A new icon is Lucide's file copied the
same way: a component of the icon's name that hands Lucide's paths to `Icon`.

The components draw every mark that is a picture with these: a tone's mark (`Chip`, `HudCell`, `LinkTabs`, `ListRow`,
`Notice`, `QuietLink`, `Slot`, `Table`, `ToastCard`), a cross (`Dialog`, `GameCard`, `ToastCard`), a chevron (`Dialog`,
`GameCard`, `Slot`, `StaticPage`), the menu's dots (`GameCard`), and the `Button`'s and the `Card`'s mark, two chevrons
(`ChevronsRight`; `ChevronsLeft` on a button that goes `back`), which were the characters `»` and `«`. No component
draws an emoji or a symbol character as an icon. What stays a CSS shape (a `clip-path` in the text's colour) is geometry
a token holds, not a picture: the out arrow, the select's chevron, the diamond, the plus, the key, PickOne's check.

## 6. Package

### 6.1 Layout

```
src/lib/
  index.ts                 shared entry: Button, ButtonRow, motion, prop types
  motion.ts                durations and easings, equal to tokens.css
  core/core.css            @import './tokens.css'; @import './fonts.css';
  core/tokens.css
  core/fonts.css
  core/fonts/              font files and licence files
  core/focus.css           the focus mark: hosts marked data-dc-focus (§3.4)
  components/              Button.svelte, ButtonRow.svelte
  game/index.ts            the game components and their prop types
  game/theme.css           --dcg-* tokens and the relative import of the vendored augmented-ui sheet
  game/augmented-ui.min.css, game/augmented-ui-LICENSE.txt
  game/specialties.css     --dcg-spec-* tokens on [data-dc-specialty] and .dc-specialty.<name>: opt-in, after theme.css (§5.2)
  game/book.css            the book's look on the plugin's classes: the pieces' and the plugin's HTML (§5.2)
  game/fonts.css, game/fonts/   Share Tech Mono, DSEG7 and their licence files
  game/*.svelte
  icons/                   Icon.svelte, one component per icon (Lucide's SVG, copied in), LICENSE.txt
  internal/                helpers; not exported
  **/*.test.ts             beside what they test
src/routes/+page.svelte    demo: every component in the brand look, one game theme, and the paper, neon and print themes
.github/workflows/         ci.yml, publish.yml
test/plain/index.html      the plain-HTML page of the tarball test: no bundler, no Svelte
e2e/                       Playwright: the tarball test, axe scans, dialog keyboard and focus
LICENSE
```

### 6.2 package.json

```json
{
	"name": "@dimm-city/ui",
	"type": "module",
	"license": "MIT",
	"repository": { "type": "git", "url": "git+https://github.com/dimm-city/ui.git" },
	"exports": {
		".": {
			"types": "./dist/index.d.ts",
			"svelte": "./dist/index.js",
			"default": "./dist/index.js"
		},
		"./core.css": "./dist/core/core.css",
		"./tokens.css": "./dist/core/tokens.css",
		"./fonts.css": "./dist/core/fonts.css",
		"./fonts/*": "./dist/core/fonts/*",
		"./game": {
			"types": "./dist/game/index.d.ts",
			"svelte": "./dist/game/index.js",
			"default": "./dist/game/index.js"
		},
		"./game/theme.css": "./dist/game/theme.css",
		"./game/specialties.css": "./dist/game/specialties.css",
		"./game/book.css": "./dist/game/book.css",
		"./game/fonts.css": "./dist/game/fonts.css",
		"./game/fonts/*": "./dist/game/fonts/*"
	},
	"svelte": "./dist/index.js",
	"types": "./dist/index.d.ts",
	"files": ["dist", "!dist/**/*.test.*", "!dist/**/*.spec.*"],
	"sideEffects": ["**/*.css"],
	"peerDependencies": { "svelte": "^5.57.1" },
	"peerDependenciesMeta": { "svelte": { "optional": true } },
	"imports": { "#lib": "./src/lib/index.ts", "#lib/*": "./src/lib/*" },
	"publishConfig": { "access": "public" },
	"scripts": {
		"package": "svelte-kit sync && svelte-package && publint --strict",
		"check:publish": "attw --pack . --profile esm-only --exclude-entrypoints core.css tokens.css fonts.css game/theme.css game/specialties.css game/book.css game/fonts.css --ignore-rules internal-resolution-error",
		"test:tarball": "playwright test e2e/tarball.test.ts",
		"prepublishOnly": "npm run package && npm run check:publish"
	}
}
```

| Rule | Why (source) |
| --- | --- |
| subpath exports | the packaging docs: "You can adjust `exports` to your liking and provide more entry points". `types` and `svelte` conditions per Svelte entry; `default` lets Node and Vitest resolve it |
| subpath types | the supported consumer setting is `moduleResolution: "bundler"`, which SvelteKit projects use. Under `node16`/`nodenext` the generated `.d.ts` re-exports `.svelte` files TypeScript cannot resolve, so those settings are not supported for component entries |
| CSS entries also public by file path | a CDN serves files by path; the `exports` entry and the file path name the same file |
| `sideEffects: ["**/*.css"]` | a CSS import is never dropped, and JS stays tree-shakable. Svelte's `invalid_bundler_config` warning concerns libraries that bundle Svelte; svelte-package does not |
| `svelte` an optional peer, and only a peer | npm installs peers by default, but "will not automatically install optional peer dependencies", so a CSS-only project does not get Svelte. `^5.57.1` is SvelteKit 3's own floor and the Solo RPG's range |
| `check:publish` (attw) | `--profile esm-only`: the package is ESM only. `--exclude-entrypoints` the CSS entries, which have no types. `--ignore-rules internal-resolution-error`: the `.d.ts` re-exports `.svelte` files, which only `bundler` resolution reads. Each new CSS entry joins the exclude list |
| no `dependencies` | augmented-ui is vendored into `dist/game/` |
| no `@sveltejs/kit`, no `$app/*` | the packaging docs' best practices |
| `#lib` imports | svelte-package "rewrites `#`-prefixed imports … to relative paths" |
| `publishConfig.access: public` | "By default, scoped packages are published with private visibility" |
| `repository.url` | trusted publishing from GitHub needs it to "exactly match your GitHub repository" |
| no `engines` | `engines` constrains consumers, and a CSS-only consumer has no Node floor. Trusted publishing's Node 22.14.0 / npm 11.5.1 floor applies to the publishing runner (§7.3) |

### 6.3 CSS and import rules

| Rule | Enforced by |
| --- | --- |
| `tokens.css` holds custom properties only | a test that parses the file |
| no colour literals, fonts or sizes in components; only known `--dc-*` and `--dcg-*` tokens; shared components read no `--dcg-*` | Stylelint (`stylelint-declaration-strict-value`, `stylelint-value-no-unknown-custom-properties`) |
| no element selectors, `html`/`body` rules, utilities, global keyframes or `:global` | Stylelint |
| `components/` never imports from `game/` | ESLint `no-restricted-imports` |

### 6.4 SSR

No `window`, `document` or `matchMedia` at module or script top level. DOM work runs in `$effect` or `{@attach}`. No
module-level mutable state. Each component has a test that renders it with `render` from `svelte/server`.

### 6.5 Packaging checklist

Svelte library practice, each item with its source, how it is enforced, and what was verified. Verified on the real
package at 0.1.0 (2026-12-12) with svelte 5.60.2, @sveltejs/kit 3.5.2, @sveltejs/package 3.0.3, publint 0.3.25,
@arethetypeswrong/cli 0.18.6, Vite 8.4.2, Playwright 1.66 (Chromium); re-verified at each minor release. Rows marked
"from 0.2" apply once there are components.

| # | Practice | Source | Enforced by | Verified |
| --- | --- | --- | --- | --- |
| 1 | Svelte 5 runes and snippets only; callback props, no `createEventDispatcher`; `$bindable` only for `open` and a form control's `value` (`Field`, `Range`, `PickOne`) or `checked` (owner decision: its callback fires after the bound value has updated); no other prop without a new owner decision | svelte.dev `/llms-full.txt` | ESLint (`eslint-plugin-svelte`), runes mode | L2: `Button` and `ButtonRow` use `$props` and snippets; no `export let`, `createEventDispatcher` or `$bindable` in `src/lib` (grep); ESLint clean |
| 2 | Typed props (`interface XProps`); `.d.ts` generated by svelte-package | the packaging docs | `svelte-check`; attw | L2: `ButtonProps` and `ButtonRowProps` exported; svelte-package emitted `Button.svelte.d.ts` and `ButtonRow.svelte.d.ts`; `svelte-check` 0 errors |
| 3 | `exports` with `types`, `svelte` and `default` per Svelte entry; CSS entries as plain paths; top-level `svelte` kept | the packaging docs ("good to keep it around") | `publint --strict` | 0.1.0: `publint --strict` "All good!" |
| 4 | `svelte` a peer only (optional); no `@sveltejs/kit` peer | the packaging docs; npm `package.json` docs | publint; the tarball test | 0.1.0: the tarball test installs the tarball in an empty project; `node_modules` holds only `@dimm-city` |
| 5 | `files` limited to `dist` (tests excluded) | the packaging docs | `npm pack --dry-run` in CI | L2: 36 files, `dist/`, `package.json`, `README.md`, `LICENSE`; no test file (CI step) |
| 6 | `sideEffects: ["**/*.css"]` | svelte.dev `invalid_bundler_config` (about libraries that bundle Svelte; this one does not) | the Vite cases of the tarball test | L1: Vite 8.4.2 build of `import '@dimm-city/ui/core.css'` renders the brand. L2: a Svelte consumer that imports `Button` builds CSS with `.dc-button` and no `dc-button-row`; importing `ButtonRow` as well adds it |
| 7 | No `$app/*` or `$env/*` in `src/lib`; `#lib` imports | the packaging docs; SvelteKit 3 ("`$lib` alias is no longer generated") | ESLint `no-restricted-imports` | 0.1.0: ESLint rule in place; `@sveltejs/package` 3.0.3 rewrites `#` imports (its `src/index.js`) |
| 8 | publint clean | publint | `npm run package`, CI, `prepublishOnly` | L2: clean |
| 9 | attw clean | attw | `npm run check:publish`, CI, `prepublishOnly` | L2: exit 0 (`.` green under `bundler` and node16-from-ESM) |
| 10 | Accessible components (WCAG 2.2 AA): native elements, 44px targets, visible focus, reduced motion, labels | WCAG 2.2 | axe in CI; component tests | L2: axe finds no violation on the demo or on `/reference/actions` (every `Button` and `ButtonRow` state), light and dark; component tests check native `<button>`/`<a>`, the new-tab and disabled announcements |
| 11 | Deliberate deviation: `Button` takes no `onclick` and no `id`; actions by `{@attach}`; a disabled link ignores clicks | the website's rule | component test | L2: tests pass only `aria-*`/`data-*` through and run an attached action; the disabled-link test fails without the capture guard |
| 12 | npm trusted publishing with provenance; tokens disallowed | docs.npmjs.com `/trusted-publishers`, `/generating-provenance-statements` | `publish.yml`; npm settings | at L1: provenance shown for 0.1.1 |
| 13 | Core usable without Svelte, from npm, a CDN and a bundler | the owner's requirement | the tarball test | 0.1.0: the tarball test passes for a plain page and a Vite build (fonts loaded, brand, `paper`, `neon` and `system` colours); a broken font URL makes it fail |
| 14 | Supported consumer setting `moduleResolution: "bundler"` | the packaging docs | attw `--profile esm-only` | L2: `bundler` green with the component entry |

---

## 7. Quality and release

### 7.1 Tests

| Kind | How | In CI |
| --- | --- | --- |
| Component | Vitest, jsdom, `@testing-library/svelte`: props, callbacks, keyboard (Escape, Tab, focus return), live regions | yes |
| SSR | `render()` from `svelte/server`, per component | yes |
| Tokens | custom properties only; `motion.ts` equals `tokens.css`; core values equal to the website's named commit (by hand before each release, until the website reads this file) | yes, except the last |
| Static | `svelte-check`, ESLint, Prettier, Stylelint, `svelte-package`, `publint --strict`, attw (`check:publish`) | yes |
| Tarball | `npm pack`; installing the tarball into an empty project installs no `svelte`; a plain HTML page (no bundler, no Svelte) links the extracted `dist/core/core.css` as §3.3 shows, and headless Chromium checks that the four brand faces load, that no font request fails, and that the brand, `paper` and `neon` colours (and `system` under an emulated colour scheme) compute as expected; the same page through Vite with `import '@dimm-city/ui/core.css'` | yes (browser) |
| Accessibility and behaviour | Playwright on the demo: an axe scan in the brand, `paper`, `neon` and `print` looks; dialog keyboard, focus and top-layer checks | yes (browser) |
| Visual | the demo route at 375, 768 and 1440 px; shared components compared with the website's own; before and after screenshots of each migration step | by hand |

CI on each PR, no matrix: a jsdom job (npm ci, lint, check, Vitest, package, publint, attw) and a browser job
(Playwright with Chromium only: the tarball test, axe, dialog checks). Publishing runs only on tags.

### 7.4 The finish

The rules a screen built from the library is judged by (spacing, type, colour, controls), each with
an id, and where each is checked. The library holds them so that every site gets them; a site
holds only what is its own (which pieces a screen has, their columns and order), placed with the
library's layout tokens.

**Space**

| Id | Rule | Checked by |
| --- | --- | --- |
| S1 | Every padding, gap and margin is a step of 4, 8, 12, 16, 24, 32, 48, 64 px (in rem), except a named optical nudge | `test/finish-tokens.test.ts` (every space, padding, gap, margin and inset token resolves to a step; each exception is listed with its reason); Stylelint (a padding, gap, margin or inset in a component is a token, never a literal) |
| S2 | One inset: inside a surface the head, the body, each row, a table's first and last cell and the foot start and end on one line | `finishOf` |
| S3 | One head: every panel head one height and padding, with an action or none; an action inside its head; a head does not wrap where its title and action fit one line, and a wrapped action stands under the title at the left | `finishOf` |
| S4 | A screen's lead and its surfaces share a left edge; columns start on one top | by eye (the site's layout) |
| S5 | Rhythm: 24 between surfaces (16 on a phone), 16 between groups, 8 between a label and its control, 4 between a title and its meta | the tokens `--dcg-gap-panels`, `--dcg-gap-group`, `--dcg-gap-label`, `--dcg-gap-meta`; by eye |
| S6 | A surface ends one inset after its last content (to 6px, a table's or pre's edge counts as the content) | `finishOf` |
| S7 | Running text at most 75ch | `finishOf` (`measure` option) |
| S8 | Readouts side by side stand on one baseline; a row's lead glyph and end mark stand beside its title's first line | `finishOf` |
| S9 | No item alone on the last row of a set; a door's title on one line (`--dcg-door-min` 14rem) | `finishOf`; Hud and Doors choose their columns for it; `e2e/finish.test.ts` (nine widths) |

Limits of the checker (known, to be tightened): S2's `packedToEnd` counts any leaf inside an item of a flex row as packed to the end, so a box offset at its start inside a flex row that ends on the inset passes (review 4, later). What `ignore` names is not measured but still stands where it stands, so a row whose first item is ignored (the current tab) does not make the next one a start. K1 decides that a box covers another by hit-testing the middle of what they share, and a fixed or sticky box covers only a box in the same fixed or sticky box (a bar at the window's foot covers nothing the page scrolls under it); what is left of a target is its largest uncovered rectangle (an overlap across its width takes from its height, one across its height from its width). K2 holds a select to the text fields (`input`) of its own form or panel. Later: K1's fallback for a box outside the window is still a geometric rule, and K2 does not compare a select whose form has no text field (a fallback to the panel would).

**Type**

| Id | Rule | Checked by |
| --- | --- | --- |
| T1 | No size under 12px | `test/finish-tokens.test.ts` (the size tokens); Stylelint (a font size is a token); `finishOf` (every computed size) |
| T2 | A row's title, a cell, a value, a tab and a pressable word are 14 or 16; 12 is for meta | `finishOf` (`data-dc-meta` marks meta inside content) |
| T3, T4 | Three faces in fixed roles; three weights | the type tokens; by eye |
| T5 | One caps tracking (`--dcg-tracking-caps`) and one mono tracking (`--dcg-tracking-mono`) | `finishOf` (one tracking per face); Stylelint (letter-spacing is one of the two); `test/finish-tokens.test.ts` |

**Colour**

| Id | Rule | Checked by |
| --- | --- | --- |
| C1 | Yellow the one filled action; the second action an outline; cyan links and focus; magenta current or chosen; labels and headings neutral | the game theme (`theme.css`, `night.css`): `--dcg-text-label`, `--dcg-button-second-*`, `--dcg-focus`; by eye |
| C2, C5 | Budget, never colour alone | by eye |
| C3 | A readout's facts divided one way (a rule between, none after the last) | `finishOf` |
| C6 | One hover and one pressed state: the link colour wash at `--dcg-hover-tint` and `--dcg-press-tint`, on `--dc-dur-state`, none under reduced motion | `statesOf(page)` (`e2e/states.test.ts`); `--dcg-wash-shape` draws it on a box-shadow |
| C4 | Text 4.5:1 (3:1 large); a control's line or fill against its ground 3:1 (PickOne's tile: `--dc-pick-border`) | `finishOf` (reads oklab, oklch, lab, lch and color() through a canvas); the axe scans |

**Controls**

| Id | Rule | Checked by |
| --- | --- | --- |
| K1 | Targets 44px where a finger presses (a viewport under 48rem), never under 24 | `finishOf` (`touch` option) |
| K2 | A field, a select and a button on one row share a height; a select's padding is a field's, on the scale | `finishOf`; `--dc-pick-padding-block` is 8 in the game |
| K3 | Labels of controls on one row share a top: a Field's hint stands under its control | `finishOf` |
| K4 | One mark size (`--dcg-mark-size`): chevron, out-arrow, diamond, tone, plus | `finishOf` (every `data-dc-mark`) |
| K5 | One primary a region, an outline second, a quiet link third | by eye |

The structure tokens every game piece reads: `--dcg-inset` (16, 8 in a narrow surface:
`--dcg-inset-narrow`), `--dcg-head-height`, `--dcg-head-padding-block`, `--dcg-head-button-height`,
the S5 gaps above, `--dcg-mark-size`, and `--dcg-hud-columns` (a game that changes
`--dcg-hud-cell-min` sets its columns with it).

**How a site runs the checks.** `@dimm-city/ui/testing` exports `finishOf(page, options?)` for
Playwright: it measures the page in the browser and returns the violations, each with its rule
id, the `data-dc` piece, where, and the numbers. `describeFinish(violations)` makes them lines a
test prints.

`statesOf(page, { root })` checks C6 apart from `finishOf`: it hovers and presses each row, door, tab,
chip and picker and reports one that changes no fill or border, or has no transition.

```ts
import { expect, test } from '@playwright/test';
import { describeFinish, finishOf } from '@dimm-city/ui/testing';

for (const width of [375, 1280]) {
	test(`the character page keeps the finish at ${width}`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/console/characters/1');
		expect(describeFinish(await finishOf(page, { root: 'main' }))).toEqual([]);
	});
}
```

Options: `root` (a selector, the whole page by default), `rules` (the ids to run), `ignore`
(selectors left out), `touch` (44px targets; by default under a 48rem viewport), `measure` (75)
and `skip`, rules left out each with its reason in words (`{ S7: 'the licence is set as its
publisher sent it' }`; a skip without one throws). A failure prints a line a place:
`S2 [panel] p in panel "Abilities": starts off the panel's inset (inset=16 starts=13)`.
A piece of a site's own says what it is with `data-dc-lead` (a lead that keeps its own place),
`data-dc-meta` (meta inside content), `data-dc-mark` (a mark), `data-dc-set` (a set held to S9) and
`data-dc-atomic` (measured as one box). The library's own check is `e2e/finish.test.ts`: every
specimen of `/game/kit` at 375 and 1280 has no violation.

What the checks cannot see: S4, S5, C1, C2, C3, C5, C6, T3 to T5 and K5 are by eye; a baseline
inside a control; the end of a wrapped line; a set drawn in one column that could have had more.

### 7.2 Versions

| Range | Meaning |
| --- | --- |
| 0.x | while the Solo RPG migrates; a minor may break |
| 1.0.0 | only when the owner decides; not tied to a plan step |
| after 1.0 | **major**: an export path, a public file path (§1), condition, component, prop, role token or shared-component token removed or renamed. **minor**: something added, or a deliberate brand value change, listed under "Visible changes" in the CHANGELOG. **patch**: a fix with no intended visible change |

### 7.3 Publishing

| Item | Detail |
| --- | --- |
| Workflow | `publish.yml` on a `v*` tag; `permissions: contents: read, id-token: write`; a GitHub-hosted runner; `actions/setup-node` with Node 24, `registry-url: 'https://registry.npmjs.org'` and `package-manager-cache: false` (trusted publishing needs npm 11.5.1 and Node 22.14.0 or later on the runner). It checks that the tag equals `v` plus the `package.json` version, then runs `npm ci`, lint, check, `vitest run`, the tarball test and `npm publish` (which runs publint and attw first). No token is stored anywhere |
| First publish | npm requires the package to exist before a trusted publisher can be set. 1. A maintainer publishes 0.1.0 by hand (`npm login`, `npm publish` with a one-time code); it is not tagged, so the workflow never retries it. 2. The maintainer adds the trusted publisher: GitHub Actions, organisation `dimm-city`, repository `ui`, workflow `publish.yml`, with **"allow npm publish"** ticked (new configurations allow only `npm stage publish` otherwise). 3. CI publishes 0.1.1 **within 2 days**, or the configuration expires. 4. Publishing access is set to "Require two-factor authentication and disallow tokens" |
| Provenance | generated automatically, because the repo is public; checked on the npm page after each CI publish |
| Who releases | whoever pushes the version tag on `main`; each release has a CHANGELOG entry |

---

## 8. Plan

Each step is one PR in one repo and can ship on its own. Every Solo RPG release keeps the exports that host sites embed
(`AppShell`, `configureSoloRpg`, `HomePage`, `CustomGamePage`, `gameState`), and a contract test imports them.

| # | Repo | Change | Done when |
| --- | --- | --- | --- |
| L1 | ui | **Core**: `core.css`, `tokens.css`, `fonts.css` with the font and licence files, `motion.ts`, tests (with the tarball test), CI, `publish.yml`; the README's "without Svelte" section; first publish (§7.3) | CI (browser): the tarball test passes, loading the page exactly as the README shows; publint and attw clean; core values equal the website's; 0.1.1 published by CI with provenance; `core.css`, `tokens.css`, `fonts.css` and a font file of 0.1.1 load from jsDelivr and unpkg |
| L2 | ui | **Button, ButtonRow**, copied from the website's components with their tokens; **`game/fonts.css`** (Share Tech Mono, DSEG7) | CI green, axe included; publint and attw clean; the copy renders the same as the website's |
| S1 | Solo RPG | reads the core with no visible change: its own token names become aliases of core roles; one `solo-theme.css` holds what still differs; its private `--dc-*` names get a Solo prefix | screenshots identical; released |
| S2 | Solo RPG | takes the brand's fonts, text and focus colours and line length; keeps its danger red and fixed type sizes; its number fonts come from `game/fonts.css` | screenshots approved; released |
| S3 | Solo RPG | its buttons become `Button` and `ButtonRow` | screenshots approved; released |
| L3 | ui | `game/theme.css`, **Loading, Toast** | a consumer build holds CSS for the imported components only |
| S4 | Solo RPG | LoadScreen and Toast swapped; its own augmented-ui import dropped | screenshots match; released |
| L4 | ui | **Dialog, ConfirmDialog, Overlay, Caption** | Escape closes, Tab stays inside, focus returns; the fade-out finishes before `close()`; Overlay keeps its order; announcements during a Dialog are still read; a Toast shown during a Dialog is visible |
| S5 | Solo RPG | its dialogs, overlay and caption swapped | screenshots of settings, help, about, confirm and game over match; released |
| L5 | ui | **GameLayout, AmbientBackground, StaticPage, ErrorScreen** | SSR tests; the scroll lock is released on unmount; the background pauses for a modal, a hidden tab and reduced motion |
| S6 | Solo RPG + ui | the last four swapped; Solo's dead CSS deleted | none of the Solo sources remain; both released |
| P1 | Portal | its theme names become aliases of core roles; light and dark from `data-dc-theme="system"` | screenshots approved in both looks |
| I1 | Inkelos | the story template links the core's `tokens.css` and `fonts.css`, copied from an exact version of this package at build; its theme names become aliases of core roles; its dark look becomes the core's `neon` | no Dimm City colour or `@font-face` left in the template; screenshots approved in light and dark |
| L6 | ui | **Card, Grid**, copied like L2 | as L2 |
| K1 | dc-cyberwar | moves from the deprecated `@dimm-city/components` to this package | the old package is gone from its lock file |

The Dimm City website adopts the core, the fonts and the shared components later, each in a step that leaves its pages
pixel-identical. From then on, this library is where the brand's values change.

---

## 9. Risks and scope

| Risk | Mitigation |
| --- | --- |
| A shared component's copy drifts from the website's before the website imports it | additive-only changes, whose defaults keep the website's look; a pixel comparison when the website switches |
| A brand value change reaches every game on install | brand value changes are minors listed under "Visible changes" |
| A project defines its own `--dc-*` names | the rule in §2.1; the Solo RPG renames its own in S1 |
| augmented-ui adds 167 kB of CSS to games | only through `game/theme.css`; attribute-scoped; a later release may draw the frames with scoped `clip-path` |
| The first CI publish fails and the trusted publisher expires | "allow npm publish" ticked; the run checked the same day |

**Out of scope:** the website's page layout components and the Console's components (reserved as `/web` and
`/console`); a hosted docs site; the Solo RPG's game-specific components beyond the swaps above; dice, which come later
as `/game/dice`.
