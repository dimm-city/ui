// scripts/plugin-map.json records what the book's pieces took from the Gutterpress plugin
// (gp-dimm-city); `npm run compare-plugin` reads it beside a checkout of the plugin. The plugin
// is not here, so these tests hold the map to this library alone: every piece, specialty and
// token it names exists, and each piece's own comment says which of the plugin's entries it is.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { customProperties } from '../scripts/css-props.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

type Entry = { ui?: string[]; missing?: string; skip?: 'print' | 'later'; note?: string };
const map = JSON.parse(read('scripts/plugin-map.json')) as {
	colours: Record<string, string>;
	specialties: string[];
	specialty: Record<string, { plugin: string; strip?: string }>;
	deviations: { specialty: string; token: string; plugin: string; why: string }[];
	components: Record<string, Entry>;
};

/** The plugin's entries each piece draws: `Skill` to `['skill']`, `Callout` to three */
const sources = new Map<string, string[]>();
for (const [name, entry] of Object.entries(map.components)) {
	for (const piece of entry.ui ?? []) sources.set(piece, [...(sources.get(piece) ?? []), name]);
}

const declared = (path: string, selector: string) =>
	new Set(
		[...customProperties(read(path)).keys()]
			.map((key) => key.split(' | '))
			.filter(([at, selectors]) => !at && selectors!.split(', ').includes(selector))
			.map(([, , name]) => name)
	);

describe("the plugin map's components", () => {
	it('gives every entry one outcome: pieces, print only, or not ported', () => {
		for (const [name, entry] of Object.entries(map.components)) {
			expect(Boolean(entry.ui?.length) !== Boolean(entry.skip), name).toBe(true);
			if (entry.missing) expect(entry.ui, name).toBeDefined();
		}
	});

	it('names only pieces this library has, each exported from game', () => {
		const index = read('src/lib/game/index.ts');
		for (const piece of sources.keys()) {
			if (piece.endsWith('.css')) {
				expect(existsSync(join(root, 'src/lib/game', piece)), piece).toBe(true);
			} else {
				expect(index, piece).toContain(`{ default as ${piece} }`);
			}
		}
	});

	it("is repeated in each piece's own comment", () => {
		for (const [piece, names] of sources) {
			if (piece.endsWith('.css')) continue;
			// The sentence runs to the end of its paragraph, however its lines are wrapped
			const sentence = read(`src/lib/game/${piece}.svelte`).match(
				/^Ported from the plugin's [^]*?(?=\n\n|\n-->)/m
			)?.[0];
			expect(sentence, `${piece}: no "Ported from the plugin's" sentence`).toBeDefined();
			expect([...sentence!.matchAll(/`([\w-]+)`/g)].map((match) => match[1]).sort(), piece).toEqual(
				[...names].sort()
			);
		}
	});
});

describe("the plugin map's tokens", () => {
	it('names only colours this library declares on :root', () => {
		const core = declared('src/lib/core/tokens.css', ':root');
		const theme = declared('src/lib/game/theme.css', ':root');
		for (const token of Object.keys(map.colours)) {
			expect((token.startsWith('--dc-palette-') ? core : theme).has(token), token).toBe(true);
		}
	});

	it('names only specialties and tokens game/specialties.css declares', () => {
		for (const specialty of map.specialties) {
			const block = declared('src/lib/game/specialties.css', `[data-dc-specialty='${specialty}']`);
			for (const token of Object.keys(map.specialty)) {
				expect(block.has(token), `${specialty} ${token}`).toBe(true);
			}
		}
	});

	it('declares deviations only for what it compares, each with its reason', () => {
		for (const deviation of map.deviations) {
			expect(map.specialties, deviation.token).toContain(deviation.specialty);
			expect(Object.keys(map.specialty), deviation.specialty).toContain(deviation.token);
			expect(deviation.why.length, deviation.token).toBeGreaterThan(0);
		}
	});
});
