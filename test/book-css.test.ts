// The drift guard between the Gutterpress plugin (gp-dimm-city) and game/book.css. The book's
// pieces draw the plugin's own DOM and book.css is the one set of rules for both: the pieces and
// the HTML the plugin writes when a site renders the authors' markdown. The plugin's HTML is kept
// beside this test (test/plugin-html/*.html, written by `npm run plugin-html`), so the guard needs
// no plugin checkout:
//   - every class the plugin writes is styled by book.css, or named below with why it is not;
//   - every class book.css styles is one the plugin writes, or named below as the library's own;
//   - every class a piece draws is one the plugin writes, or the library's own;
//   - book.css never keys on a heading's level (a site sets the level to the page's outline).
// A plugin update that renames a class or adds one fails here once its fixtures are refreshed.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { createRawSnippet, type Component } from 'svelte';
import {
	Ability,
	ApChip,
	Callout,
	ChoiceCard,
	ClassTag,
	Definition,
	Entry,
	EntryField,
	FactionCard,
	GlanceTile,
	Outcomes,
	RollTable,
	RollTheDie,
	Section,
	Skill,
	SkillChain,
	SpecialtyCard,
	SpecialtyIntro,
	StatBlock,
	StatStrip,
	Steps
} from '../src/lib/game/index.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const fixtureDir = join(root, 'test', 'plugin-html');
const fixtures = readdirSync(fixtureDir).filter((f) => f.endsWith('.html'));

/** The class names in an HTML text */
function classesOf(html: string): Set<string> {
	const out = new Set<string>();
	for (const [, list] of html.matchAll(/\sclass="([^"]*)"/g))
		for (const name of list!.split(/\s+/)) if (name && !name.startsWith('svelte-')) out.add(name);
	return out;
}

/** The selectors of a stylesheet: the text before each `{`, comments and at-rules left out */
function selectorsOf(css: string): string[] {
	const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
	const out: string[] = [];
	let start = 0;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (c === '{') {
			const prelude = text.slice(start, i).trim();
			if (prelude && !prelude.startsWith('@')) out.push(prelude);
			start = i + 1;
		} else if (c === '}' || c === ';') start = i + 1;
	}
	return out;
}

const bookCss = read('src/lib/game/book.css');
const selectors = selectorsOf(bookCss);
const styled = new Set(
	selectors.flatMap((s) => [...s.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]!))
);
const written = new Set(
	fixtures.flatMap((f) => [...classesOf(readFileSync(join(fixtureDir, f), 'utf8'))])
);

/** The plugin's classes book.css leaves alone on purpose, each with why */
const UNSTYLED: Record<string, string> = {
	'dc-fit': 'the plugin sets a long title in one line with an inline style; on screen it wraps',
	'dc-flush': "print only: a block's outer margin on the page",
	'dc-lead-in': 'print only: a line ending in a colon stays with the block after it',
	'dc-path-sep': 'a space between the path sticker and the title; nothing to draw',
	'dc-path-block': "the path's block marker; .dc-learning-path carries the look",
	'dc-note': 'the plain alert: .dc-alert is the note',
	'dc-panel': 'the plain block: .dc-block is the panel',
	'dc-section-flat': 'a section with no panel: plain text, as the plugin draws it on screen',
	'dc-prose-panel': "the definition's base; .dc-definition-block carries the look",
	'dc-card-footer': "a card's last quote: drawn as the quote of its card",
	'dc-faction-megacorp': 'the first kind: a faction with no other kind is a megacorp',
	'dc-field-traits': 'a plain field, as a note',
	'dc-npc-compact': 'print density only; on screen a creature is one size',
	'dc-specialty': "the specialty's colours are game/specialties.css's, not book.css's",
	augmerc: "a specialty's name: game/specialties.css",
	fail: 'the last band: an outcome row with no other kind',
	'tier-crit': "the key's tier: its colour is the row's",
	'tier-hit': "the key's tier: its colour is the row's",
	'tier-mixed': "the key's tier: its colour is the row's",
	'tier-miss': "the key's tier: its colour is the row's",
	'tier-fail': "the key's tier: its colour is the row's"
};

/** Classes book.css styles that the fixtures do not hold, each with where they come from */
const NOT_IN_FIXTURES: Record<string, string> = {
	// The plugin's, in markup the fixtures do not reach
	'dc-ability-body': "the plugin's ability row with a nested list (plugin.js, ability rows)",
	'dc-ability-title': "the plugin's ability row that is only its title",
	'dc-classtag': 'raw HTML in the plugin (components.yaml `classtag`): no markdown writes it',
	'dc-at-a-glance-card': 'raw HTML in the plugin (components.yaml `at-a-glance`)',
	// The library's own, drawn only by a piece
	'dc-section-label': "Section's kicker word (`label`): the plugin has none",
	'dc-specialty-portrait': "SpecialtyCard's portrait: the plugin has none",
	reduced: "ApChip's `reduced` kind: the plugin has free and variable only",
	increased: "ApChip's `increased` kind",
	special: "ApChip's `special` kind"
};

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));
const words = html('<p>Words.</p>');

/** Each piece in each of its kinds, with every part it can draw */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each piece has its own props
const PIECES: [string, Component<any>, Record<string, unknown>[]][] = [
	['Skill', Skill, [{ title: 'A', tier: 'T', flavor: 'F', kicker: 'K', children: words }]],
	[
		'Ability',
		Ability,
		['standard', 'free', 'variable', 'reduced', 'increased', 'special'].map((kind) => ({
			cost: 1,
			kind,
			children: words
		}))
	],
	['ApChip', ApChip, [{ cost: 2 }]],
	['RollTheDie', RollTheDie, [{ children: words }, { call: true, children: words }]],
	[
		'SkillChain',
		SkillChain,
		[
			{
				title: 'A',
				code: 'C',
				intro: 'I',
				steps: ['a', 'b'],
				children: words,
				skills: words
			}
		]
	],
	[
		'Callout',
		Callout,
		['note', 'warning', 'dm', 'vibe', 'origin', 'location', 'visit', 'example', 'read-aloud'].map(
			(kind) => ({ kind, title: 'T', children: words })
		)
	],
	[
		'Outcomes',
		Outcomes,
		[{ outcomes: ['crit', 'hit', 'mixed', 'miss', 'fail'].map((kind) => ({ kind, text: 'x' })) }]
	],
	['RollTable', RollTable, [{ caption: 'C', die: 'd6', rows: [{ roll: '1', result: 'x' }] }]],
	['Steps', Steps, [{ children: html('<li>x</li>') }]],
	[
		'Definition',
		Definition,
		['plain', 'lucid', 'surreal'].map((kind) => ({ term: 'T', kind, children: words }))
	],
	[
		'Section',
		Section,
		['panel', 'reference', 'lore', 'dm', 'choose', 'challenge', 'slate', 'shard'].map((kind) => ({
			title: 'T',
			kind,
			children: words
		}))
	],
	[
		'StatBlock',
		StatBlock,
		[{ title: 'T', meta: 'M', stats: [{ label: 'HP', value: 2 }], children: words }]
	],
	['StatStrip', StatStrip, [{ stats: [{ label: 'HP', value: 2 }] }]],
	['GlanceTile', GlanceTile, [{ label: 'HP', value: 14 }]],
	[
		'Entry',
		Entry,
		['gear', 'augment', 'treasure', 'vehicle', 'drug', 'program'].map((kind) => ({
			title: 'T',
			kind,
			tagline: 'Q',
			cost: '5',
			children: words
		}))
	],
	[
		'EntryField',
		EntryField,
		['note', 'specs', 'effect', 'side-effect'].map((kind) => ({
			label: 'L',
			kind,
			children: words
		}))
	],
	[
		'FactionCard',
		FactionCard,
		['megacorp', 'cabal', 'cult', 'enforcer'].map((kind) => ({
			title: 'T',
			kind,
			tagline: 'Q',
			children: words
		}))
	],
	[
		'ChoiceCard',
		ChoiceCard,
		['flaw', 'ideal', 'dream'].map((kind) => ({ title: 'T', kind, children: words }))
	],
	['SpecialtyIntro', SpecialtyIntro, [{ title: 'T', tagline: 'Q', children: words }]],
	[
		'SpecialtyCard',
		SpecialtyCard,
		[{ title: 'T', tagline: 'Q', portrait: html('<img src="x" alt="" />'), children: words }]
	],
	['ClassTag', ClassTag, [{ children: html('<span>Augmerc</span>') }]]
];

describe('the plugin HTML fixtures', () => {
	it('are each the HTML of their markdown, written by scripts/plugin-html.mjs', () => {
		expect(fixtures.length).toBeGreaterThan(10);
		for (const file of fixtures) {
			const head = readFileSync(join(fixtureDir, file), 'utf8').split('\n')[0];
			expect(head, file).toMatch(
				new RegExp(`^<!-- gp-dimm-city [\\d.]+, from ${file.replace('.html', '.md')} by `)
			);
		}
	});
});

describe('game/book.css against the plugin', () => {
	it('styles every class the plugin writes, or says why it does not', () => {
		const missing = [...written].filter((c) => !styled.has(c) && !(c in UNSTYLED));
		expect(missing, 'plugin classes book.css does not style').toEqual([]);
	});

	it('lists nothing as unstyled that it styles, or that the plugin no longer writes', () => {
		for (const name of Object.keys(UNSTYLED)) {
			expect(styled.has(name), `${name} is styled: take it off UNSTYLED`).toBe(false);
			expect(written.has(name), `${name} is no longer written by the plugin`).toBe(true);
		}
	});

	it('styles only classes the plugin writes, or the library names as its own', () => {
		const unknown = [...styled].filter((c) => !written.has(c) && !(c in NOT_IN_FIXTURES));
		expect(unknown, 'book.css classes the plugin does not write (renamed?)').toEqual([]);
		for (const name of Object.keys(NOT_IN_FIXTURES)) {
			expect(styled.has(name), `${name} is not styled: take it off NOT_IN_FIXTURES`).toBe(true);
			expect(written.has(name), `${name} is in the fixtures now: take it off the list`).toBe(false);
		}
	});

	it("never keys on a heading's level: a heading is h1 to h6 alike, or a class", () => {
		const all = 'h1, h2, h3, h4, h5, h6';
		for (const selector of selectors) {
			const levels = selector.match(/(?<![\w-])h[1-6](?![\w-])/g) ?? [];
			const lists = selector.split(all).length - 1;
			expect(levels.length, selector).toBe(lists * 6);
		}
	});
});

describe('the pieces against the plugin', () => {
	const drawn = new Map<string, Set<string>>();
	for (const [name, piece, cases] of PIECES) {
		const classes = new Set<string>();
		for (const props of cases)
			for (const c of classesOf(render(piece, { props }).body)) classes.add(c);
		drawn.set(name, classes);
	}

	it.each(PIECES.map(([name]) => name))(
		'%s draws only classes the plugin writes or the library names as its own',
		(name) => {
			const own = [...drawn.get(name)!].filter((c) => !written.has(c) && !(c in NOT_IN_FIXTURES));
			expect(own).toEqual([]);
		}
	);

	it.each(PIECES.map(([name]) => name))('%s draws only classes book.css knows', (name) => {
		const loose = [...drawn.get(name)!].filter((c) => !styled.has(c) && !(c in UNSTYLED));
		expect(loose).toEqual([]);
	});
});
