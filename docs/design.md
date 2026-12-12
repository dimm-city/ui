# @dimm-city/game-components: design

Status: Design, December 2026. Nothing implemented yet.

Svelte, SvelteKit, svelte-package and npm statements were checked in December 2026 against these sources:

- svelte.dev: `/docs/kit/packaging`, `/docs/kit/$lib` and the Svelte docs;
- svelte 5.59, SvelteKit 3.4, @sveltejs/package 3.0 and vite-plugin-svelte 7.3;
- docs.npmjs.com: `/trusted-publishers`, `/cli/v11/commands/npm-trust` and "Requiring 2FA for package publishing and
  settings modification".

## Summary

| Question       | Answer                                                                                                                                                                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What is it?    | A small, published Svelte 5 library of game UI for Dimm City games. It is built from the Solo RPG's game-generic components                                                                                                                             |
| Who uses it?   | The Solo RPG first, then dc-cyberwar (a card battle game), the Portal (the virtual tabletop) and later mini games                                                                                                                                       |
| First release  | **12 components** from 13 Solo RPG sources, plus a theme stylesheet, an opt-in fonts stylesheet and motion constants: actions, dialogs, overlay, feedback, full-screen layout, atmosphere, rules and error pages. Dice follow in 1.1 as their own entry |
| Where it lives | this repo, which publishes on a `v*` tag with npm trusted publishing                                                                                                                                                                                    |
| What it is not | The Dimm City website keeps its own design system as an internal package. The old `@dimm-city/components` npm line is retired: deprecated, with no publishers                                                                                           |

### Why a separate game library

The website and the games have two different looks:

- **The website and its story reader** use light and dark site themes, plate buttons and element base styles.
- **The games** each have a dark, game-specific look built on augmented-ui. The Solo RPG's "Dream Console" is gold,
  magenta and cyan on black.

The two share no components, only a few brand colours. One library with two entry points was considered and rejected.
It would put two `Button`s, two dialogs and two toasts under one package name, and tie every game release to the site's
releases. A library per look gives each consumer one dependency with one meaning.

---

## 1. Inventory of the Solo RPG

The Solo RPG's 70 components fall into three classes:

| Class             | Count                                         | Goes to                                                                                                                                       |
| ----------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| (a) game-generic  | 20                                            | 13 sources feed the first release (12 components); 7 come later                                                                               |
| (b) Solo-specific | 47                                            | stay in dc-solo-rpg and consume the library                                                                                                   |
| (c) app plumbing  | 3 (AppShell, HomePage, CustomGamePage)        | stay in dc-solo-rpg; host sites import them                                                                                                   |
| Global CSS        | `styles.css` 20.6 kB, `game.css` 1.8 kB       | stays in Solo: the html/body takeover, bare-element styles, the scanline and its `main:has(.game-layout)` scroll rule. Dead rules are deleted |
| Fonts             | lixdu, DSEG7, Inter Variable, Share Tech Mono | the library's opt-in `fonts.css`                                                                                                              |

About the 13 first-release sources:

- 68,488 bytes in total, and none reads Solo's `gameState`;
- 140 colour literals in their `<style>` blocks, plus 2 in NeuralBackground's script, all replaced by tokens;
- only ContentModal, OverlayModal, Toast and RuleCaption use `ANIMATION_DURATION.NORMAL`, and ambientMotes uses
  `.AMBIENT_SLOW` (8 s).

| Solo source (bytes)                             | First release as    | Change needed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AugmentedButton (10,403)                        | `Button`            | `text` becomes `children`. `target='_blank'` becomes an `external` boolean. `class` goes; `id`, `aria-*` (including `aria-busy` and `aria-describedby`) and `data-*` pass through. **Per-instance sizing tokens** `--dcg-button-height`, `-padding-inline` and `-font-size` default to Solo's values. They replace StepAction's four `:global(.aug-button)` overrides (`<Button --dcg-button-height="48px">`). `hint` stays a prop, because it renders an element. StepAction's "changed" highlight becomes a rule on its own wrapper |
| ContinueButton (833)                            | removed             | callers write `<Button>Continue</Button>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ButtonBar (1,973)                               | `ButtonRow`         | lays out its children with flex and gap; no `:global`. `bordered` and `gameBackground` are dropped, because their rules are commented out today                                                                                                                                                                                                                                                                                                                                                                                       |
| ContentModal (24,601)                           | `Dialog`            | a native `<dialog>` opened with `showModal()`, which gives the top layer, an inert background, focus containment and Escape. `open = $bindable(false)`, `onclose`, `footer?: Snippet`, `closeLabel = 'Done'`. Its `.cm-*` row rules (8 Solo files use them) move to one Solo stylesheet for settings rows                                                                                                                                                                                                                             |
| ConfirmModal (1,748)                            | `ConfirmDialog`     | `open`, `title`, `message`, `confirmLabel`, `cancelLabel`, `destructive`, `onconfirm`, `oncancel`. dc-cyberwar's own confirm dialog is its second consumer                                                                                                                                                                                                                                                                                                                                                                            |
| OverlayModal (7,674)                            | `Overlay`           | **not** `showModal()`: it stays a fixed layer and keeps its stacking prop. Solo's game-over screen opens under the card overlay on purpose (4900 under 5000), and the top layer would stack by open order instead. `isVisible` becomes `open`; `label` and `tone: 'default' \| 'victory' \| 'loss'` stay                                                                                                                                                                                                                              |
| NeuralBackground (5,225) + ambientMotes (2,077) | `AmbientBackground` | colours become `--dcg-ambient-1/2`, read in its effect. It pauses while a modal is open, found with `document.querySelector(':modal')`, so callers pass nothing. Reduced-motion and hidden-tab pauses are kept                                                                                                                                                                                                                                                                                                                        |
| LoadScreen (1,042)                              | `Loading`           | `label = 'Loading'`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ErrorScreen (2,461)                             | `ErrorScreen`       | `homeHref` and `homeLabel` props replace `$app/paths` and Solo's `appPath`                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| StaticPage (2,648)                              | `StaticPage`        | a `backHref` prop; the built-in background goes (Solo composes `AmbientBackground` around it)                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| app/GameLayout (1,271)                          | `GameLayout`        | a `position: fixed; inset: 0` box. An attachment locks the document's scroll while it is mounted, for hosts whose document scrolls. Solo's document never scrolls (its `<main>` does), so Solo keeps its own scroll rule                                                                                                                                                                                                                                                                                                              |
| home/Toast (3,143)                              | `Toast`             | `ondismiss`; `tone: 'status' \| 'error'`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| RuleCaption (3,389)                             | `Caption`           | `open`, `children`, `ondismiss`, and `label = 'Rule'` (it is visible). The whole caption is the dismiss target. Callers wrap it in `{#key id}` to replay the fade for each new caption                                                                                                                                                                                                                                                                                                                                                |
| StepAction (6,945)                              | later               | step-loop specific; waits for a second step-based game                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| AudioPlayer (7,751), VoiceNote (7,846)          | later               | only Solo's journal uses them                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| AutoJournalTimer (1,714)                        | later               | becomes a generic countdown bar when a second user appears                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ContextBackground (10,714)                      | later               | it reads a Solo-specific component                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| GameKeyArt (2,911)                              | later               | its palette moves into tokens when a second game wants generated key art                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| DiceThemePicker (4,268) + `diceStore` (28,915)  | **1.1, `./dice`**   | today it reads and writes `gameState` and uses `$app/paths`. It becomes `createDice({ assetBase, theme })` (an instance, not a module singleton), `DiceStage` and `DiceThemePicker` (`themes`, `value` bindable, `onchange`). `@3d-dice/dice-box-threejs` becomes an optional peer. The Portal's own copy of the dice is the second consumer                                                                                                                                                                                          |

---

## 2. Package design

### 2.1 Layout

```
src/lib/
  index.ts              every component, `motion`, the prop types
  theme.css             --dcg-* tokens in @layer dcg.theme, plus augmented-ui
  fonts.css             @font-face only (opt-in)
  motion.ts             durations, easings, reducedMotion()
  assets/fonts/lixdu.woff
  components/*.svelte   12 files, flat
  internal/             scroll lock and other helpers; not exported
  *.test.ts             beside what they test
src/routes/+page.svelte demo: every component, default theme and one alternate theme
.github/workflows/      ci.yml, publish.yml
```

### 2.2 package.json

```json
{
	"name": "@dimm-city/game-components",
	"type": "module",
	"license": "MIT",
	"exports": {
		".": {
			"types": "./dist/index.d.ts",
			"svelte": "./dist/index.js",
			"default": "./dist/index.js"
		},
		"./theme.css": "./dist/theme.css",
		"./fonts.css": "./dist/fonts.css"
	},
	"svelte": "./dist/index.js",
	"types": "./dist/index.d.ts",
	"files": ["dist", "!dist/**/*.test.*"],
	"sideEffects": ["**/*.css"],
	"peerDependencies": { "svelte": "^5.57.1" },
	"dependencies": {
		"augmented-ui": "^2.0.0",
		"dseg": "...",
		"@fontsource-variable/inter": "...",
		"@fontsource/share-tech-mono": "..."
	},
	"imports": { "#lib": "./src/lib/index.ts", "#lib/*": "./src/lib/*" },
	"scripts": { "package": "svelte-package && publint", "prepublishOnly": "npm run package" }
}
```

| Rule                                                       | Why (source)                                                                                                                                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One root entry plus two CSS entries                        | ESM barrels tree-shake in builds, and in dev vite-plugin-svelte pre-bundles Svelte libraries. A subpath exists only to keep a heavy optional dependency out (`./dice` in 1.1)                                                         |
| `types` + `svelte` + `default` conditions                  | the packaging docs' example; `default` lets Node and Vitest resolve it                                                                                                                                                                |
| `sideEffects: ["**/*.css"]`                                | an `import '@dimm-city/game-components/theme.css'` is never dropped, and JS stays tree-shakable. `false` is a problem only for libraries that bundle Svelte (Svelte's `invalid_bundler_config` error); svelte-package does not bundle |
| `svelte` as the only peer; no `@sveltejs/kit`; no `$app/*` | packaging "Best practices". Every route or asset path comes in as a prop. The `^5.57.1` floor covers `$props.id()`, class arrays (5.16) and `{@attach}` (5.29)                                                                        |
| `#lib` imports, not `$lib`                                 | `$lib` was removed in SvelteKit 3; svelte-package 3 rewrites `#` imports to relative paths                                                                                                                                            |
| TypeScript, `.d.ts` shipped, a LICENSE file                | packaging "TypeScript" and "license"                                                                                                                                                                                                  |
| No TTS, AI, IndexedDB or stores                            | they stay in dc-solo-rpg                                                                                                                                                                                                              |

### 2.3 CSS rules

The library's stylesheets may contain only three kinds of rule:

| Allowed                     | Where                                                                                                                                                                                               |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--dcg-*` custom properties | `theme.css`, inside `@layer dcg.theme { :root { ... } }`. Custom properties change nothing that does not read them, and the layer lets any unlayered rule of the game win whatever the import order |
| `[data-augmented-ui]` rules | augmented-ui, imported by `theme.css`. All 167 kB (minified) of it is attribute-scoped                                                                                                              |
| `@font-face`                | `fonts.css`, opt-in                                                                                                                                                                                 |

Not allowed anywhere in the library: element selectors, utility classes, `html`/`body` rules, global keyframes, and
`:global` in components (Solo has 139 today). Keyframes live in component `<style>` blocks, which Svelte scopes. CI
enforces this with stylelint (`stylelint-declaration-strict-value` against colour literals, and
`stylelint-value-no-unknown-custom-properties` so components read only defined `--dcg-*` tokens).

### 2.4 Tokens

Token defaults are the Solo RPG's values, so Solo keeps its look by doing nothing.

| Group                 | Tokens and defaults                                                                                                                                                                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surface               | `--dcg-surface` #0a0a0a, `-surface-raised` #1a1a1a, `-surface-sunken` #000, `-scrim`                                                                                                                                                                                                  |
| Dialog surface        | `--dcg-dialog-surface` #0b1622, `-dialog-surface-raised` #10202f, `-dialog-divider` rgba(255,255,255,.14)                                                                                                                                                                             |
| Text                  | `--dcg-text` #fff, `-text-secondary` rgba(255,255,255,.85), `-text-muted` rgba(255,255,255,.6), `-text-sm` .875rem                                                                                                                                                                    |
| Action                | `--dcg-accent` #ffd700, `-accent-alt` #d946ef, `-link` #00ffff, `-focus` #fff, `-danger` #ff4d6d, `-success` #00ff00                                                                                                                                                                  |
| Glow                  | `--dcg-glow-accent` `0 0 10px rgba(255,215,0,.3)`, `-glow-accent-alt` `0 0 10px rgba(217,70,239,.3)`. Four CTA filters (`-glow-cta-primary`, `-primary-hover`, `-secondary`, `-secondary-hover`) with Solo's `drop-shadow` values, and two `-atmosphere-primary/-secondary` gradients |
| Type                  | `--dcg-font-display` (lixdu), `-font-body` (Inter Variable), `-font-ui` + `-font-ui-weight` 600 + `-tracking-ui` .08em, `-tracking-wide` .05em, `-tracking-wider` .1em, `-tracking-widest` .15em, `-font-mono` (Share Tech Mono), `-font-led` (DSEG7)                                 |
| Space and measure     | `--dcg-space-xs` to `-3xl` (0.25 to 4 rem), `-target-min` 44px, `-content-max` 720px, `-measure` 30em, `-cta-max` 480px                                                                                                                                                               |
| Shape (per component) | `--dcg-button-corner` 14px, `-dialog-corner` 16px, `-caption-corner` 8px; `--dcg-button-border-width` 3px, `-dialog-border-width` 2px, `-caption-border-width` 1px; `-frame-border`                                                                                                   |
| Motion                | `--dcg-dur-state` 120ms, `-dur-enter` 200ms, `-dur-overlay` 300ms, `-dur-ambient` 8s, `-ease-enter` cubic-bezier(.33,1,.68,1), `-ease-exit` cubic-bezier(.32,0,.67,0). The same numbers are in `motion.ts`, and a unit test keeps them equal                                          |
| Atmosphere            | `--dcg-ambient-1`, `-ambient-2` (AmbientBackground's canvas colours)                                                                                                                                                                                                                  |

The website's danger red (`#ff4500`) differs from Solo's (`#ff4d6d`). The two looks are not meant to share values,
and the `--dcg-` prefix keeps them from colliding with the website's `--dc-*` tokens when Solo is embedded in the site.

How a game gets its own look:

1. Import `theme.css`, then the game's own CSS, which overrides any `--dcg-*` on `:root` or on the game's root element.
   The Portal already themes this way, on its `.portal-container`. Svelte also accepts `--dcg-accent="..."` on a
   single component instance.
2. Fonts: import `fonts.css`, or declare its own faces and point `--dcg-font-*` at them.
3. Solo's own unprefixed tokens stay as Solo's private names. Each is defined once, as an alias of a `--dcg-*` token, so
   one theme drives both.

### 2.5 Fonts and assets

`fonts.css` declares:

- lixdu: the shipped `lixdu.woff`, by relative `url()`, which the bundler fingerprints. Two lixdu files exist today;
  the library ships whichever covers more glyphs;
- DSEG7 Classic, from `dseg`;
- Inter Variable and Share Tech Mono, from fontsource.

It uses no absolute `/fonts/` URLs and makes no Google Fonts requests. Dice assets stay served by the host; their path
becomes an `assetBase` option.

### 2.6 SSR safety

There is no `window`, `document` or `matchMedia` at module or script top level. DOM work runs in `$effect` or
`{@attach}`, which do not run on the server:

| DOM work              | Where                                                         |
| --------------------- | ------------------------------------------------------------- |
| `showModal()`         | Dialog's effect                                               |
| canvas                | AmbientBackground's effect                                    |
| scroll lock           | GameLayout's attachment                                       |
| reduced-motion checks | transition parameter functions, which run in the browser only |

There is no module-level mutable state. Each component has a test that renders it with `render` from `svelte/server`.

---

## 3. Component API conventions

| Convention    | Rule                                                                                                                                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mode          | every component calls `$props()`, so it is in runes mode (without runes a component compiles in legacy mode)                                                                                                                                                                    |
| Props         | a typed, exported `interface XProps`. Closed: no `class` or `style` props, so the look comes only from tokens, including per-instance custom properties such as Button's sizing tokens. Wrappers of a native element pass through only `id`, `aria-*`, `data-*` and attachments |
| Content       | `children: Snippet`; named snippets for regions (`footer`); `Snippet<[T]>` when data flows back. Never slots (deprecated in Svelte 5)                                                                                                                                           |
| Events        | lower-case callback props: `onclick`, `onclose`, `onconfirm`, `oncancel`, `ondismiss`. Never `createEventDispatcher` (deprecated)                                                                                                                                               |
| Binding       | `$bindable` only for `open` (Dialog, ConfirmDialog, Overlay)                                                                                                                                                                                                                    |
| Text          | every visible string is a prop with an English default (`closeLabel = 'Done'`, `label = 'Loading'`, `label = 'Rule'`)                                                                                                                                                           |
| IDs           | `$props.id()` for label and description wiring                                                                                                                                                                                                                                  |
| Accessibility | native elements first (`<button>`, `<a>`, `<dialog>`); 44 px targets (`--dcg-target-min`); a visible focus ring (`--dcg-focus`); `prefers-reduced-motion` honoured in every transition; Toast and Loading use live regions; dialogs are labelled by their title                 |
| Framework     | no `$app/*`, no stores, no context; hrefs come in as props                                                                                                                                                                                                                      |

Example signature:

```ts
export interface DialogProps {
	open?: boolean; // $bindable(false)
	title: string;
	size?: 'default' | 'compact';
	closeLabel?: string; // 'Done'
	onclose?: () => void;
	footer?: Snippet;
	children: Snippet;
}
```

---

## 4. Using it: a second game

```sh
npm install @dimm-city/game-components
```

A game called "Heist", with its own look:

```css
/* src/heist-theme.css */
:root {
	--dcg-accent: #ff6a00;
	--dcg-accent-alt: #00e0a0;
	--dcg-surface: #0b0f14;
	--dcg-ambient-1: #ff6a00;
	--dcg-ambient-2: #00e0a0;
	--dcg-button-corner: 0px; /* square plates instead of cut corners */
}
```

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
	import '@dimm-city/game-components/theme.css';
	import '@dimm-city/game-components/fonts.css';
	import '../heist-theme.css';
	let { children } = $props();
</script>

{@render children()}
```

```svelte
<!-- src/routes/play/+page.svelte -->
<script lang="ts">
	import {
		GameLayout,
		AmbientBackground,
		ButtonRow,
		Button,
		Dialog,
		Toast
	} from '@dimm-city/game-components';
	let rulesOpen = $state(false);
	let toast = $state('');
</script>

<GameLayout>
	<AmbientBackground />
	<ButtonRow>
		<Button variant="primary" onclick={() => (toast = 'Vault cracked')}>Crack the vault</Button>
		<Button onclick={() => (rulesOpen = true)}>Rules</Button>
	</ButtonRow>
	<Dialog bind:open={rulesOpen} title="Rules">Grab the loot, avoid the guards.</Dialog>
	<Toast message={toast} ondismiss={() => (toast = '')} />
</GameLayout>
```

The Solo RPG does the same without a theme file of its own, because the defaults are its look.

---

## 5. Quality and release

### 5.1 Tests

| Kind       | How                                                                                                                                | In CI |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Component  | Vitest + jsdom + `@testing-library/svelte`: props, callbacks, keyboard (Escape, Tab, focus return), live regions                   | yes   |
| SSR        | `render()` from `svelte/server` for each component                                                                                 | yes   |
| Token sync | `motion.ts` numbers equal the `--dcg-dur-*` values in `theme.css`                                                                  | yes   |
| Static     | `svelte-check`, eslint, prettier, stylelint (no colour literals, no unknown `--dcg-*`, no `:global`), `svelte-package` + publint   | yes   |
| Visual     | the demo route, reviewed by eye at 375, 768 and 1440 px. Before and after screenshots of Solo's key screens in each migration step | no    |

### 5.2 Demo

`src/routes/+page.svelte`: one page, never deployed. A svelte-package project has `src/routes` anyway (the packaging
docs: "a documentation or demo site … or just a sandbox"). It is the only place to see a component outside Solo. There
is no Storybook and no docs site.

### 5.3 Versioning

Semver: 0.x while the Solo RPG migrates (minor versions may break), 1.0.0 when Solo has no copies left, 1.1.0 adds
`./dice`. Removing an export path or condition is breaking (packaging "Best practices"). Each release has a CHANGELOG
entry.

### 5.4 Publishing

| Item          | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workflow      | `publish.yml` from the dc-solo-rpg trusted-publishing PR (#59), which is merged or closed first so that one source exists to copy. It runs on tag `v*`, with `permissions: id-token: write` and Node 24 (trusted publishing needs npm 11.5.1+ and Node 22.14+). It checks that the tag equals `v` + the package.json version, then runs `npm ci`, lint, check and `vitest run`, then `npm publish` (prepublishOnly packages and runs publint). No token is stored anywhere                                                                                                                                                                                    |
| First publish | npm requires a package to exist before a trusted publisher can be set (`npm trust` docs: "The package you're configuring must already exist on the npm registry."). So: 1. a maintainer publishes 0.1.0 by hand (`npm login`, `npm publish` with a one-time code); 2. the maintainer sets the trusted publisher (GitHub Actions, organisation `dimm-city`, repository `game-components`, workflow `publish.yml`); 3. CI publishes 0.1.1 within 2 days (a new trusted-publisher configuration "must complete its first successful publish within 2 days"); 4. the maintainer sets Publishing access to "Require two-factor authentication and disallow tokens" |
| Who releases  | whoever pushes the version tag on `main`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Provenance    | generated automatically, because the repo is public                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| CI cost       | one job per PR on ubuntu (npm ci, lint, check, vitest, package), about 2 minutes, with no browsers and no matrix. Publishing runs only on tags                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

---

## 6. Migration plan

Ground rules for every step:

- Each step is one PR in one repo and can ship on its own.
- Every Solo release keeps the five exports that host sites embed: `AppShell`, `configureSoloRpg`, `HomePage`,
  `CustomGamePage` and `gameState` (`.state`, `.win`). A contract test in Solo imports them, and no step changes them.
- Solo screens are compared before and after at 375, 768 and 1440 px; only differences listed in the PR are accepted.

| #   | Repo                          | Change                                                                                                                                                                                                                                                                                                                                                            | Done when                                                                                                                                                                                                                                                                                                                                                  |
| --- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | dc-solo-rpg                   | The Supertonic voice provider loads onnxruntime with a dynamic `import()` of the pinned jsDelivr `ort.min.mjs`. It already fetches its `.wasm` from jsDelivr and its models from Hugging Face. `onnxruntime-web` leaves `dependencies`. A lazy import of the npm package was tested and is not enough: Vite still emits its 23.8 MB `.wasm` into the host's build | a host's build output has no `.wasm`; a Supertonic voice plays in a browser; tests pass; released                                                                                                                                                                                                                                                          |
| G2  | game-components               | repo, CI, `publish.yml`, LICENSE; `theme.css`, `fonts.css`, `motion.ts`; **Button, ButtonRow, Loading, Toast**; demo; tests                                                                                                                                                                                                                                       | CI green; publint clean; 0.1.0 published by hand, the trusted publisher set, 0.1.1 from CI within 2 days, tokens disallowed                                                                                                                                                                                                                                |
| G3  | dc-solo-rpg                   | depends on `^0.1`. It imports `theme.css` and `fonts.css` before its own `styles.css`, and drops its own augmented-ui import (or the 167 kB sheet loads twice). Its tokens become aliases. It replaces AugmentedButton, ContinueButton, ButtonBar, LoadScreen and Toast, and rewrites StepAction's four overrides and three `class=` call sites                   | screenshots match; tests and the contract test pass; released                                                                                                                                                                                                                                                                                              |
| G4  | game-components               | **Dialog, ConfirmDialog, Overlay, Caption** → 0.2.0                                                                                                                                                                                                                                                                                                               | keyboard: Escape closes, Tab stays inside, focus returns to the opener. The fade-out finishes before `close()`. Overlay keeps its order under and over other layers. Announcements made while a Dialog is open are still read (`showModal()` makes the rest of the page inert), or Solo confirms none are needed. A Toast shown during a Dialog is visible |
| G5  | dc-solo-rpg                   | replaces ContentModal (7 callers), ConfirmModal, OverlayModal and RuleCaption; adds one settings-rows stylesheet; `onClose`/`onConfirm` become `onclose`/`onconfirm`                                                                                                                                                                                              | screenshots of settings, help, about, confirm and game over match; released                                                                                                                                                                                                                                                                                |
| G6  | game-components               | **GameLayout, AmbientBackground, StaticPage, ErrorScreen** → 0.3.0                                                                                                                                                                                                                                                                                                | SSR tests pass; the scroll lock is released on unmount; AmbientBackground pauses for a modal, a hidden tab and reduced motion                                                                                                                                                                                                                              |
| G7  | dc-solo-rpg + game-components | Solo replaces the four, passing hrefs from its own routing, so `$app` and `appPath` stay in Solo's app code. Solo deletes its dead CSS. game-components releases **1.0.0**                                                                                                                                                                                        | none of the 13 sources remain in Solo; both released                                                                                                                                                                                                                                                                                                       |
| G8  | dc-cyberwar                   | after G4: replaces the retired `@dimm-city/components ^0.1.3` and its global styles with game-components (Button, ConfirmDialog, theme). Card, Heading, Text and Grid become its own elements and CSS, and its old `--dc-*` token reads become `--dcg-*` or its own tokens                                                                                        | `@dimm-city/components` is gone from its lock file; its screens look as intended                                                                                                                                                                                                                                                                           |

Later, not part of "done": 1.1 `./dice`, adopted by Solo and then the Portal; the Portal adopts Dialog or Toast if and
when it wants them.

---

## 7. Risks and scope

| Risk                                                             | Mitigation                                                                                                  |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Visual drift in Solo during the swaps                            | one component group per step; before and after screenshots; Solo's values are the defaults                  |
| Native `<dialog>` changes layering, transitions and inertness    | Overlay stays a positioned layer; G4's done-when covers fade-out timing, announcements and Toast visibility |
| The publish-then-bump loop across two repos slows the migration  | `npm link` or `file:` for local work; a release is only a tag                                               |
| augmented-ui adds 167 kB of CSS (minified)                       | Solo already loads it; it is attribute-scoped; a later release can drop it for scoped `clip-path`           |
| The Supertonic voices are untested with onnxruntime from the CDN | G1's done-when requires one browser test                                                                    |

**Out of scope:**

- the website's own design system;
- restyling the Portal;
- refactoring Solo's 47 specific components beyond the swaps above;
- slimming Solo's entry apart from TTS;
- a hosted docs site;
- dice, which come in 1.1.
