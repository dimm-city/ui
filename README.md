# @dimm-city/game-components

Game UI components for Dimm City games, for Svelte 5. The package will start from the Solo RPG's game-generic
components. These cover actions, dialogs, an overlay, toasts, a full-screen game layout, an ambient background, rule
captions, and loading and error screens. They are themed per game through `--dcg-*` CSS custom properties. Other
Dimm City games will use them too, such as dc-cyberwar and the Portal.

**Status: planning; no code yet.** The design is in [docs/design.md](docs/design.md).

The Dimm City website's own components are not part of this package. The website keeps them as an internal package,
and the old `@dimm-city/components` npm package is retired.
