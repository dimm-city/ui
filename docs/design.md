# @dimm-city/ui: design

Status: design, December 2026. Nothing implemented yet.

Svelte, SvelteKit, svelte-package, `package.json` and npm statements were checked on 2026-12-12 against these sources:

- svelte.dev `/llms-full.txt`: "Packaging", the `invalid_bundler_config` error, and custom properties on components;
- svelte 5.59, SvelteKit 3.4, @sveltejs/package 3.0;
- docs.npmjs.com: `/trusted-publishers`, `/cli/v11/commands/npm-trust`, `/cli/v11/configuring-npm/package-json`,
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
| `@dimm-city/ui/tokens.css` | core | the brand's custom properties: primitives, semantic roles, motion, themes, and the shape tokens of the shared components (§2) |
| `@dimm-city/ui/fonts.css` | core | `@font-face` for the four brand families, by relative URL. Opt-in |
| `@dimm-city/ui/fonts/*` | core | the font files and their licence files |
| `@dimm-city/ui` | shared components | Svelte components used by the site and the games: `Button`, `ButtonRow` first; `Card`, `Grid` next; and `motion` (durations and easings in JS) |
| `@dimm-city/ui/game` | game | game-only Svelte components (§5.2) |
| `@dimm-city/ui/game/theme.css` | game | game-only tokens (`--dcg-*`), built on core ones, and the augmented-ui import the game frames need |
| `@dimm-city/ui/game/fonts.css`, `@dimm-city/ui/game/fonts/*` | game | the games' number faces, Share Tech Mono (HUD numbers) and DSEG7 (the LED readout), with their licence files. Opt-in |
| `@dimm-city/ui/game/dice` | game, later | dice, with dice-box as an optional peer |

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
 *       tokens of the shared components, and the paper, neon and system themes.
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
| Palette (primitive) | `--dc-palette-yellow` `#ffd700`, `-yellow-deep`, `-magenta` `#d946ef`, `-magenta-deep`, `-cyan` `#00ffff`, `-green`, `-red` `#ff4500`, `-grey-0` to `-grey-9` |
| Families (primitive) | `--dc-family-creaturepunk`, `-lixdu`, `-tomorrow`, `-titillium` |
| Size ramp (primitive) | `--dc-size-1` to `-9`; the five largest grow with the screen (`clamp()`) |
| Surfaces | `--dc-surface-page`, `-raised`, `-sunken`, `-overlay` |
| Text | `--dc-text-body` `#c7c7cc`, `-strong`, `-muted`, `-title`, `-heading`, `-label`, `-on-accent` |
| Action | `--dc-accent`, `-accent-plate`, `-accent-alt`, `-accent-alt-plate`, `--dc-link`, `-link-hover`, `--dc-focus` |
| Lines | `--dc-border`, `-border-strong`, `--dc-rule-accent` |
| Status | `--dc-danger` `#ff4500`, `--dc-success` |
| Font roles | `--dc-font-title` and `-heading` (Creaturepunk), `-body` (Titillium Web), `-label` (Tomorrow), `-logo` (lixdu), `-code` (`monospace`) |
| Type roles | `--dc-type-title`, `-title-banner`, `-heading`, `-subheading`, `-lead`, `-body`, `-small`, `-label`, `-code`, with their tracking and case tokens |
| Space | `--dc-space-xs` (4px) to `-5xl` (128px) |
| Layout | `--dc-frame-max`, `-frame-gutter`, `--dc-measure` (58ch), `--dc-target-min` (44px) |
| Motion | `--dc-dur-state` 120ms, `--dc-dur-enter` 200ms, `--dc-dur-overlay` 300ms, `--dc-dur-beat` 400ms, `--dc-ease-enter` `cubic-bezier(0.33, 1, 0.68, 1)`, `--dc-ease-exit` `cubic-bezier(0.32, 0, 0.67, 0)`. The same numbers are in `motion.ts`; a test keeps them equal |
| Shared components | `--dc-type-button`, `--dc-button-*` (height, padding, border, radius, corner cut, fills, plates, stencil, marks, disabled), `--dc-mark-out-*`, `--dc-button-row-gap`, `--dc-gap-actions`; later `--dc-card-*`, `--dc-gap-grid-*` |

The values are the Dimm City website's, copied exactly from a named commit of its token file. Until the website reads
this file itself, a script compares the two before each release.

---

## 3. Themes and fonts

### 3.1 Themes

An element with `data-dc-theme` and everything inside it takes that look, by redefining the **same** semantic roles.

| Theme | What it is |
| --- | --- |
| (none) | the brand's dark look, on `:root` |
| `paper` | light: paper `#e9e6e0`, ink `#1e1d1c`, purple and blue accents |
| `neon` | dark, for reading: `#0d0e12`, light ink, cyan links |
| `system` | `paper`, or `neon` where the device asks for a dark look |

A theme block sets only the roles its readers read; any other role keeps the brand's value. A new theme is a release of
this library. A game's own look is not a theme here; it lives in the game's repo (§4).

### 3.2 Fonts

`fonts.css` declares the four brand families with relative URLs to `./fonts/`, which svelte-package copies as they are
and the bundler fingerprints:

| Family | Role | Licence (shipped beside the files) |
| --- | --- | --- |
| Creaturepunk | titles and headings; a second face from Tomorrow Bold supplies the glyphs it lacks | CC BY 4.0 |
| Titillium Web | body text; basic-Latin and Latin-ext subsets, 400, 600, 700 and 400 italic | SIL OFL 1.1 |
| Tomorrow | labels and buttons; 400, 500, 700 | SIL OFL 1.1 |
| lixdu | the logo only; Tomorrow Bold fills the glyphs it lacks | its designer's licence |

No absolute `/fonts/` URLs and no Google Fonts requests. A project that hosts the fonts itself skips `fonts.css`.

---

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
	--dc-type-title: 400 3rem / 1.05 var(--dc-font-title); /* a game screen is a fixed box: a fixed size */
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
| light and dark | `data-dc-theme="system"` (or `paper`, `neon`) on its root |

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
| `Card`, `Grid` | (dc-cyberwar's Card and Grid) | a later minor |

`Button`: `variant: 'primary' | 'secondary'`; with `href` it is a link, without one a `button`; `type`, `disabled`,
`external` (opens a new tab, shown and announced), `download`, `back`, `children`. It passes through only `aria-*`,
`data-*` and attachments; no `class`, no `style`, and no `onclick`: what a button does comes in as an attachment
(`{@attach}` with `on` from `svelte/events`). Its whole look comes from `--dc-button-*` tokens.

A component moves into the shared entry the day a second project needs it. Components with a twin on the site start
here, so no game ever sees their import path change.

### 5.2 Game: `@dimm-city/ui/game`

Built from the Solo RPG's game-generic components:

| Solo source (bytes) | Component | Change needed |
| --- | --- | --- |
| ContentModal (24,601) | `Dialog` | a native `<dialog>` opened with `showModal()`, which gives the top layer, an inert background, focus containment and Escape. `open = $bindable(false)`, `onclose`, `footer?: Snippet`, `closeLabel = 'Done'`. Its `.cm-*` row rules move to one Solo stylesheet for settings rows |
| ConfirmModal (1,748) | `ConfirmDialog` | `open`, `title`, `message`, `confirmLabel`, `cancelLabel`, `destructive`, `onconfirm`, `oncancel`; its buttons are the shared `Button` |
| OverlayModal (7,674) | `Overlay` | **not** `showModal()`: a fixed layer that keeps its stacking prop, because the Solo RPG's game-over screen opens under the card overlay on purpose. `isVisible` becomes `open`; `label` and `tone` stay |
| NeuralBackground (5,225) + ambientMotes (2,077) | `AmbientBackground` | colours from `--dcg-ambient-1/2`; pauses while a modal is open (`document.querySelector(':modal')`), in a hidden tab and under reduced motion; no `paused` prop |
| LoadScreen (1,042) | `Loading` | `label = 'Loading'` |
| ErrorScreen (2,461) | `ErrorScreen` | `homeHref`, `homeLabel` props replace `$app/paths` |
| StaticPage (2,648) | `StaticPage` | `backHref`; no built-in background |
| app/GameLayout (1,271) | `GameLayout` | a `position: fixed; inset: 0` box; an attachment locks the document's scroll while it is mounted |
| home/Toast (3,143) | `Toast` | `ondismiss`; `tone: 'status' \| 'error'` |
| RuleCaption (3,389) | `Caption` | `open`, `children`, `ondismiss`, `label = 'Rule'`; callers wrap it in `{#key id}` to replay the fade |
| StepAction, AudioPlayer, VoiceNote, AutoJournalTimer, ContextBackground, GameKeyArt | later | each waits for a second user |
| DiceThemePicker + `diceStore` | `/game/dice`, later | `createDice({ assetBase, theme })`, `DiceStage`, `DiceThemePicker`; `@3d-dice/dice-box-threejs` an optional peer |

Game components read core roles for colour, type, space and motion. `game/theme.css` holds only what the core has no
role for, each built from a core token where one exists:

| Group | `--dcg-*` tokens |
| --- | --- |
| Dialog | `--dcg-dialog-surface`, `-dialog-surface-raised`, `-dialog-divider`, `--dcg-scrim` |
| Frame | `--dcg-frame-border`: a gradient from `--dc-link` to `--dc-accent-alt` |
| Glow | `--dcg-glow-accent`, `-glow-accent-alt`; `--dcg-atmosphere-primary`, `-secondary` |
| Shape | `--dcg-dialog-corner`, `-caption-corner`, `--dcg-dialog-border-width`, `-caption-border-width` |
| Type | `--dcg-font-mono` (numbers), default `var(--dc-font-code)`; `--dcg-font-led` (the LED readout). With `game/fonts.css` loaded, the game styles point them at Share Tech Mono and DSEG7 (owner, 2026-12-12: "Add them to ui library as part of the game styles") |
| Motion | `--dcg-dur-ambient` 8s |
| Atmosphere | `--dcg-ambient-1`, `-ambient-2` |

`game/theme.css` also imports augmented-ui (167 kB minified, every rule attribute-scoped), because `Dialog` and
`Caption` draw their frames with it. A project that imports no game component never loads it.

### 5.3 API conventions

| Convention | Rule |
| --- | --- |
| Mode | every component calls `$props()`, so it is in runes mode |
| Props | a typed, exported `interface XProps`. Closed: no `class` or `style` props; the look comes only from tokens, including per-instance custom properties. Wrappers of a native element pass through only `id`, `aria-*`, `data-*` and attachments |
| Content | `children: Snippet`; named snippets for regions (`footer`). Never slots |
| Events | lower-case callback props: `onclick`, `onclose`, `onconfirm`, `oncancel`, `ondismiss`. Never `createEventDispatcher` |
| Binding | `$bindable` only for `open` |
| Text | every visible string is a prop with an English default |
| IDs | `$props.id()` |
| Accessibility | native elements first (`<button>`, `<a>`, `<dialog>`); 44px targets (`--dc-target-min`); a visible focus ring (`--dc-focus`); `prefers-reduced-motion` honoured in every transition; live regions for `Toast` and `Loading`; dialogs labelled by their title |
| Framework | no `$app/*`, no stores, no context; hrefs come in as props |

Two exceptions: per-instance sizing tokens on `Button`, and `Overlay`'s stacking prop.

---

## 6. Package

### 6.1 Layout

```
src/lib/
  index.ts                 shared entry: Button, ButtonRow, motion, prop types
  motion.ts                durations and easings, equal to tokens.css
  core/tokens.css
  core/fonts.css
  core/fonts/              font files and licence files
  components/              Button.svelte, ButtonRow.svelte
  game/index.ts            the game components and their prop types
  game/theme.css           --dcg-* tokens and the augmented-ui import
  game/*.svelte
  internal/                helpers; not exported
  **/*.test.ts             beside what they test
src/routes/+page.svelte    demo: every component in the brand look, one game theme, and the paper and neon themes
.github/workflows/         ci.yml, publish.yml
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
		"./tokens.css": "./dist/core/tokens.css",
		"./fonts.css": "./dist/core/fonts.css",
		"./fonts/*": "./dist/core/fonts/*",
		"./game": {
			"types": "./dist/game/index.d.ts",
			"svelte": "./dist/game/index.js",
			"default": "./dist/game/index.js"
		},
		"./game/theme.css": "./dist/game/theme.css"
	},
	"svelte": "./dist/index.js",
	"types": "./dist/index.d.ts",
	"files": ["dist", "!dist/**/*.test.*", "!dist/**/*.spec.*"],
	"sideEffects": ["**/*.css"],
	"peerDependencies": { "svelte": "^5.57.1" },
	"peerDependenciesMeta": { "svelte": { "optional": true } },
	"dependencies": { "augmented-ui": "^2.0.0" },
	"imports": { "#lib": "./src/lib/index.ts", "#lib/*": "./src/lib/*" },
	"publishConfig": { "access": "public" },
	"engines": { "node": ">=22.14.0" },
	"scripts": { "package": "svelte-kit sync && svelte-package && publint", "prepublishOnly": "npm run package" }
}
```

| Rule | Why (source) |
| --- | --- |
| subpath exports | the packaging docs: "You can adjust `exports` to your liking and provide more entry points". `types` and `svelte` conditions per Svelte entry; `default` lets Node and Vitest resolve it |
| subpath types | TypeScript resolves the `types` condition of `./game` only with `moduleResolution` `bundler`, `node16` or `nodenext` (the packaging docs). SvelteKit projects use `bundler`. Otherwise `typesVersions` would be needed |
| `sideEffects: ["**/*.css"]` | a CSS import is never dropped, and JS stays tree-shakable. Svelte's `invalid_bundler_config` warning concerns libraries that bundle Svelte; svelte-package does not |
| `svelte` an optional peer | npm installs peers by default, but "will not automatically install optional peer dependencies", so a CSS-only project does not get Svelte |
| no `@sveltejs/kit`, no `$app/*` | the packaging docs' best practices |
| `#lib` imports | svelte-package "rewrites `#`-prefixed imports … to relative paths" |
| `publishConfig.access: public` | "By default, scoped packages are published with private visibility" |
| `repository.url` | trusted publishing from GitHub needs it to "exactly match your GitHub repository" |
| `engines` | trusted publishing needs Node 22.14.0 and npm 11.5.1 or later |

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

---

## 7. Quality and release

### 7.1 Tests

| Kind | How | In CI |
| --- | --- | --- |
| Component | Vitest, jsdom, `@testing-library/svelte`: props, callbacks, keyboard (Escape, Tab, focus return), live regions | yes |
| SSR | `render()` from `svelte/server`, per component | yes |
| Tokens | custom properties only; `motion.ts` equals `tokens.css`; core values equal to the website's named commit (by hand before each release, until the website reads this file) | yes, except the last |
| Static | `svelte-check`, ESLint, Prettier, Stylelint, `svelte-package` and publint | yes |
| Visual | the demo route at 375, 768 and 1440 px; shared components compared with the website's own; before and after screenshots of each migration step | by hand |

CI: one job per PR (npm ci, lint, check, test, package), about 2 minutes, no browsers, no matrix. Publishing runs only
on tags.

### 7.2 Versions

| Range | Meaning |
| --- | --- |
| 0.x | while the Solo RPG migrates; a minor may break |
| 1.0.0 | the Solo RPG has no copy left of the components above |
| after 1.0 | **major**: an export path, condition, component, prop, role token or shared-component token removed or renamed. **minor**: something added, or a deliberate brand value change, listed under "Visible changes" in the CHANGELOG. **patch**: a fix with no intended visible change |

### 7.3 Publishing

| Item | Detail |
| --- | --- |
| Workflow | `publish.yml` on a `v*` tag; `permissions: id-token: write`; a GitHub-hosted runner; Node 24. It checks that the tag equals `v` plus the `package.json` version, then runs `npm ci`, lint, check, `vitest run` and `npm publish`. No token is stored anywhere |
| First publish | npm requires the package to exist before a trusted publisher can be set. 1. A maintainer publishes 0.1.0 by hand (`npm login`, `npm publish` with a one-time code); it is not tagged, so the workflow never retries it. 2. The maintainer adds the trusted publisher: GitHub Actions, organisation `dimm-city`, repository `ui`, workflow `publish.yml`, with **"allow npm publish"** ticked (new configurations allow only `npm stage publish` otherwise). 3. CI publishes 0.1.1 **within 2 days**, or the configuration expires. 4. Publishing access is set to "Require two-factor authentication and disallow tokens" |
| Provenance | generated automatically, because the repo is public |
| Who releases | whoever pushes the version tag on `main`; each release has a CHANGELOG entry |

---

## 8. Plan

Each step is one PR in one repo and can ship on its own. Every Solo RPG release keeps the exports that host sites embed
(`AppShell`, `configureSoloRpg`, `HomePage`, `CustomGamePage`, `gameState`), and a contract test imports them.

| # | Repo | Change | Done when |
| --- | --- | --- | --- |
| L1 | ui | **Core, 0.1.0**: `tokens.css`, `fonts.css` with the font and licence files, `motion.ts`, tests, CI, `publish.yml`; first publish (§7.3) | a project imports the CSS with Svelte not installed; core values equal the website's; 0.1.1 published by CI |
| L2 | ui | **Button, ButtonRow**, copied from the website's components with their tokens → 0.2.0 | CI green; publint clean; the copy renders the same as the website's |
| S1 | Solo RPG | reads the core with no visible change: its own token names become aliases of core roles; one `solo-theme.css` holds what still differs; its private `--dc-*` names get a Solo prefix | screenshots identical; released |
| S2 | Solo RPG | takes the brand's fonts, text and focus colours and line length; keeps its danger red and fixed type sizes | screenshots approved; released |
| S3 | Solo RPG | its buttons become `Button` and `ButtonRow` | screenshots approved; released |
| L3 | ui | `game/theme.css`, **Loading, Toast** | a consumer build holds CSS for the imported components only |
| S4 | Solo RPG | LoadScreen and Toast swapped; its own augmented-ui import dropped | screenshots match; released |
| L4 | ui | **Dialog, ConfirmDialog, Overlay, Caption** | Escape closes, Tab stays inside, focus returns; the fade-out finishes before `close()`; Overlay keeps its order; announcements during a Dialog are still read; a Toast shown during a Dialog is visible |
| S5 | Solo RPG | its dialogs, overlay and caption swapped | screenshots of settings, help, about, confirm and game over match; released |
| L5 | ui | **GameLayout, AmbientBackground, StaticPage, ErrorScreen** | SSR tests; the scroll lock is released on unmount; the background pauses for a modal, a hidden tab and reduced motion |
| S6 | Solo RPG + ui | the last four swapped; Solo's dead CSS deleted; **1.0.0** | none of the Solo sources remain; both released |
| P1 | Portal | its theme names become aliases of core roles; light and dark from `data-dc-theme="system"` | screenshots approved in both looks |
| I1 | Inkelos | the story template's paper and neon values come from the core file | one source for the reader's two looks |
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
