// The website's style rules (dimm-city-web stylelint.config.js), for the library's own code
// (design §6.3): no colour literals, no font properties outside the type roles, and only
// custom properties the token files define. Shared components know only the core tokens; game
// components also know game/theme.css. A `stylelint-disable` comment does nothing.
// The finish (docs/design.md, "The finish"): a padding, a gap, a margin, an inset, a letter
// spacing, a border's width, a radius and a colour take a token, never a literal (a size and a
// line height come only in a `font` role, which the two rules above hold); a percentage is
// layout, and a literal inside calc() is the arithmetic of tokens.
import { fileURLToPath } from 'node:url';

/** @param {string} path */
const file = (path) => fileURLToPath(new URL(path, import.meta.url));
/** @param {string[]} files */
const known = (...files) => [
	'csstools/value-no-unknown-custom-properties',
	[true, { importFrom: files.map(file) }]
];

export default {
	ignoreDisables: true,
	// Vendored as published (augmented-ui 2.0.0)
	ignoreFiles: ['src/lib/game/augmented-ui.min.css'],
	plugins: ['stylelint-value-no-unknown-custom-properties', 'stylelint-declaration-strict-value'],
	rules: {
		'color-no-hex': true,
		'color-named': 'never',
		'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklch'],
		'property-disallowed-list': ['font-family', 'font-size', 'line-height', 'font-weight'],
		'declaration-property-value-allowed-list': { font: ['/^var\\(--dc-type-[a-z-]+\\)$/'] },
		'declaration-no-important': true,
		'scale-unlimited/declaration-strict-value': [
			[
				'/color$/',
				'background',
				'border',
				'box-shadow',
				'filter',
				'z-index',
				'/^(margin|padding|gap|row-gap|column-gap)/',
				'/^(inset|top|right|bottom|left)($|-)/',
				'letter-spacing',
				'/^border(-(top|right|bottom|left|block|inline)(-(start|end))?)?-width$/',
				'/radius$/',
				'/^outline-(width|offset)$/'
			],
			{
				ignoreValues: [
					'0',
					'auto',
					'none',
					'inherit',
					'currentColor',
					'transparent',
					'normal',
					'50%',
					'100%'
				]
			}
		]
	},
	overrides: [
		{ files: ['**/*.svelte'], customSyntax: 'postcss-html' },
		{
			// The places raw values live: the core tokens, and the game tokens the core has no
			// role for
			files: ['src/lib/core/tokens.css', 'src/lib/game/theme.css', 'src/lib/game/specialties.css'],
			rules: {
				'color-no-hex': null,
				'function-disallowed-list': null,
				'property-disallowed-list': null
			}
		},
		{
			// The focus marks' forced-colours link colours and tick layers must win over an app's own
			// rules, even !important ones (design §3.4): the only !important in the library, counted
			// by test/core.test.ts
			files: ['src/lib/core/focus.css'],
			rules: { 'declaration-no-important': null }
		},
		{
			// The book's text marks its runs (ROLL THE DIE!, a row's name) bold in HTML the plugin
			// writes, where no <strong> is: a weight, never a family, size or line height
			files: ['src/lib/game/book.css'],
			rules: { 'property-disallowed-list': ['font-family', 'font-size', 'line-height'] }
		},
		{
			// @font-face rules name their family and weight
			files: ['src/lib/core/fonts.css', 'src/lib/game/fonts.css'],
			rules: { 'property-disallowed-list': null }
		},
		{
			// Shared components read the core tokens only, never --dcg-*
			files: ['src/lib/components/**/*.svelte'],
			rules: Object.fromEntries([known('src/lib/core/tokens.css')])
		},
		{
			// The Console's frame and the base for a game's bare elements are looks only: the
			// core's and the game's type roles, the tracking tokens of the finish, and every
			// custom property one of the token files defines
			files: ['src/lib/game/console.css', 'src/lib/game/base.css'],
			rules: {
				...Object.fromEntries([
					known('src/lib/core/tokens.css', 'src/lib/game/theme.css', 'src/lib/game/specialties.css')
				]),
				'declaration-property-value-allowed-list': {
					font: ['/^var\\(--dcg?-type-[a-z-]+\\)$/'],
					'letter-spacing': [
						'/^var\\(--dcg-tracking-(caps|mono)\\)$/',
						'var(--dc-type-heading-tracking)',
						'var(--dc-type-label-tracking)',
						'var(--dc-button-tracking)',
						'0',
						'normal'
					]
				}
			}
		},
		{
			// Game components read the core tokens and game/theme.css; their numbers may use the
			// game's mono type role
			files: ['src/lib/game/**/*.svelte', 'src/lib/game/book.css'],
			rules: {
				...Object.fromEntries([
					known('src/lib/core/tokens.css', 'src/lib/game/theme.css', 'src/lib/game/specialties.css')
				]),
				// T5: one tracking for caps labels, one for mono meta; a brush-face title keeps the
				// core's heading tracking
				'declaration-property-value-allowed-list': {
					font: ['/^var\\(--dcg?-type-[a-z-]+\\)$/'],
					'letter-spacing': [
						'/^var\\(--dcg-tracking-(caps|mono)\\)$/',
						'var(--dc-type-heading-tracking)',
						'var(--dcg-gamecard-title-tracking)',
						'0',
						'normal'
					]
				}
			}
		}
	]
};
