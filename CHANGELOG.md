# Changelog

## 0.3.0

The game entry.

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

## 0.2.0

The first components.

- `Button` and `ButtonRow`, copied from the Dimm City website (dimm-city-web `53699dc`), with their tokens
  (`--dc-button-*`, `--dc-gap-actions`, the actions-group and mark tokens). Pixel for pixel the same as the website's
  `/reference/actions` page at 375 and 1440 px. Two fixes over the website: a disabled link now ignores clicks from
  every handler, and the button's boxes use `box-sizing: border-box` themselves rather than relying on a global rule.
  The press timing is a token, `--dc-button-press-dur` (80ms, as the website).
- `game/fonts.css` and `game/fonts/*`: Share Tech Mono and DSEG7 Classic, as `@font-face` rules only, with their OFL
  licences.

## 0.1.0

First release: the core.

- `core.css`, `tokens.css`, `fonts.css` and the font files: the Dimm City brand's tokens, themes (`paper`, `neon`,
  `system`) and faces, with the website's values (dimm-city-web `53699dc`) and the Solo RPG's motion scale. Plain CSS,
  usable without Svelte from npm, a CDN or a bundler.
- `duration` and `easing`: the motion scale in JavaScript.
