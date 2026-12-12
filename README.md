# @dimm-city/ui

The Dimm City design library: the brand's tokens, themes and fonts, and Svelte 5 components for the Dimm City site
and games. One package, in layers that import on their own:

| Import | What it holds |
| --- | --- |
| `@dimm-city/ui/core.css` | the whole core in one stylesheet (tokens and fonts). Plain CSS: usable from a `<link>` (npm or a CDN) or a bundler's CSS import, with no Svelte |
| `@dimm-city/ui/tokens.css` | the brand's CSS custom properties (`--dc-*`): colours, type, space, motion, the shape of the shared components, and the `paper`, `neon` and `system` themes. Plain CSS; no Svelte needed |
| `@dimm-city/ui/fonts.css` | the brand's faces (Creaturepunk, Titillium Web, Tomorrow, and lixdu for the logo), opt-in |
| `@dimm-city/ui` | components shared by the site and the games, such as `Button` and `ButtonRow` |
| `@dimm-city/ui/game` | game components: dialogs, an overlay, toasts, rule captions, loading and error screens, a full-screen game layout and an ambient background |
| `@dimm-city/ui/game/theme.css` | the game-only tokens (`--dcg-*`) those components need |
| `@dimm-city/ui/game/fonts.css` | the games' number faces, Share Tech Mono and DSEG7, opt-in |

A game keeps its own look with one small theme file that changes a few tokens. The Solo RPG is the first user;
dc-cyberwar, the Portal and later Dimm City games follow.

**Status: planning; no code yet.** The design is in [docs/design.md](docs/design.md).

This repository was called `dimm-city/game-components`; GitHub redirects the old address. Nothing was published under
that name. The old `@dimm-city/components` npm package is deprecated; use this one.

## Licence

The code is MIT. The fonts are shipped under their own licences, each beside its files: Creaturepunk (CC BY 4.0),
Titillium Web and Tomorrow (SIL Open Font License 1.1), and lixdu (its designer's licence).
