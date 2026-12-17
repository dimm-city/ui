// The book's tokens (the Gutterpress look, ported): the hue palette in game/theme.css and the ten
// specialties in game/specialties.css. Each colour that carries type is held to 4.5:1 on the
// surfaces it meets; the specialties share one property list; every token a file reads exists.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { customProperties } from '../scripts/css-props.mjs';

const lib = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'lib');
const read = (path: string) => readFileSync(join(lib, path), 'utf8');
const themeCss = read('game/theme.css');
const specialtiesCss = read('game/specialties.css');
const theme = customProperties(themeCss);
const specialties = customProperties(specialtiesCss);

const luminance = (hex: string) => {
	const n = parseInt(hex.slice(1), 16);
	const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
		const c = v / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi! + 0.05) / (lo! + 0.05);
};
const HEX = /^#[0-9a-f]{6}$/;

const HUES = [
	'blue',
	'cyan',
	'magenta',
	'violet',
	'indigo',
	'teal',
	'green',
	'lime',
	'yellow',
	'amber',
	'orange',
	'red',
	'slate'
];
const NAMES = [
	'augmerc',
	'proxy',
	'streetwarden',
	'gutterdruid',
	'cybersurgeon',
	'wirephreak',
	'technosorcerer',
	'etherlock',
	'dualist',
	'generalist'
];

/** A sheet's two surfaces (the panel and its raised band) in each look */
const SHEETS = {
	night: ['#0b1622', '#10202f'],
	paper: ['#f0eee9', '#e9e6e0'],
	print: ['#ffffff', '#dcdad5']
};
const SELECTOR = {
	night: ' | :root | ',
	paper: " | [data-dc-theme='paper'] | ",
	print: " | [data-dc-theme='print'] | "
};

describe('the hue palette', () => {
	for (const [look, surfaces] of Object.entries(SHEETS)) {
		it(`holds every hue at 4.5:1 or more on the sheet in ${look}`, () => {
			for (const hue of HUES) {
				const value = theme.get(`${SELECTOR[look as keyof typeof SELECTOR]}--dcg-hue-${hue}`);
				expect(value, `${look} ${hue}`).toMatch(HEX);
				for (const surface of surfaces) {
					expect(contrast(value!, surface), `${look} ${hue} on ${surface}`).toBeGreaterThanOrEqual(
						4.5
					);
				}
			}
		});
	}

	it('keeps neon on the night values (it declares no hue of its own)', () => {
		for (const key of theme.keys()) expect(key).not.toMatch(/neon.*--dcg-hue/);
	});

	it('declares each fill and its type once, on :root, as raw colours that hold 4.5:1', () => {
		for (const hue of HUES) {
			const fill = theme.get(` | :root | --dcg-hue-${hue}-fill`);
			const on = theme.get(` | :root | --dcg-hue-${hue}-on`);
			expect(fill, hue).toMatch(HEX);
			expect(on, hue).toMatch(HEX);
			expect(contrast(fill!, on!), `${hue} fill`).toBeGreaterThanOrEqual(4.5);
			for (const key of theme.keys()) {
				if (key.endsWith(`--dcg-hue-${hue}-fill`) || key.endsWith(`--dcg-hue-${hue}-on`)) {
					expect(key).toContain(' | :root | ');
				}
			}
		}
		expect(contrast(theme.get(' | :root | --dcg-fill-ink')!, '#ffffff')).toBeGreaterThanOrEqual(
			4.5
		);
		expect(theme.get(' | :root | --dcg-on-fill-ink')).toBe('#ffffff');
	});

	it('gives the three light looks the same hue values and the same list of sheet tokens', () => {
		const names = Object.keys(SELECTOR)
			.filter((l) => l !== 'night')
			.map((look) =>
				[...theme.keys()]
					.filter((k) => k.startsWith(SELECTOR[look as keyof typeof SELECTOR]))
					.map((k) => k.split(' | ')[2])
					.filter((n) => /^--dcg-(hue-[a-z]+|sheet-[a-z-]+)$/.test(n!))
			);
		expect(names[1]).toEqual(names[0]);
		for (const hue of HUES) {
			expect(theme.get(`${SELECTOR.print}--dcg-hue-${hue}`)).toBe(
				theme.get(`${SELECTOR.paper}--dcg-hue-${hue}`)
			);
		}
	});

	it('draws the sheet shadow in print only', () => {
		expect(theme.get(`${SELECTOR.print}--dcg-sheet-shadow`)).toContain('color-mix');
		expect(theme.get(`${SELECTOR.paper}--dcg-sheet-shadow`)).toBe('transparent');
		expect(theme.get(' | :root | --dcg-sheet-shadow')).toBe('transparent');
	});
});

describe('the specialties', () => {
	const block = (name: string) => {
		const out = new Map<string, string>();
		for (const [key, value] of specialties) {
			const [media, selector, prop] = key.split(' | ');
			if (!media && selector === `[data-dc-specialty='${name}'], .dc-specialty.${name}`)
				out.set(prop!, value);
		}
		return out;
	};
	const sheets = { dark: SHEETS.night, light: ['#ffffff', '#dcdad5', '#f0eee9'] };

	it('has a block for each of the ten, all declaring the same property list', () => {
		const first = [...block('augmerc').keys()];
		expect(first.length).toBeGreaterThan(20);
		for (const name of NAMES) expect([...block(name).keys()], name).toEqual(first);
	});

	it('holds the band and the chip colours, one set for every look, at 4.5:1', () => {
		for (const name of NAMES) {
			const p = block(name);
			const get = (key: string) => p.get(`--dcg-spec-${key}`)!;
			for (const key of ['band', 'on-band', 'chip-fill', 'chip-text', 'chip-edge']) {
				expect(get(key), `${name} ${key}`).toMatch(HEX);
			}
			expect(contrast(get('on-band'), get('band')), `${name} on-band`).toBeGreaterThanOrEqual(4.5);
			expect(contrast(get('chip-text'), get('chip-fill')), `${name} chip`).toBeGreaterThanOrEqual(
				4.5
			);
		}
	});

	for (const set of ['dark', 'light'] as const) {
		it(`holds the ${set} set's ink on the sheets at 4.5:1`, () => {
			for (const name of NAMES) {
				const p = block(name);
				const get = (key: string) => p.get(`--dcg-spec-${key}`)!;
				for (const key of ['ink', 'accent']) {
					expect(get(`${key}-${set}`), `${name} ${key}`).toMatch(HEX);
				}
				for (const surface of sheets[set]) {
					expect(
						contrast(get(`ink-${set}`), surface),
						`${name} ink on ${surface}`
					).toBeGreaterThanOrEqual(4.5);
				}
			}
		});
	}

	it('sets white type on the tab and on a chain chip at 4.5:1', () => {
		const shared = specialties.get(' | [data-dc-specialty], .dc-specialty | --dcg-spec-on-mid');
		expect(shared).toBe('#ffffff');
		for (const name of NAMES) {
			const p = block(name);
			expect(contrast('#ffffff', p.get('--dcg-spec-mid')!), `${name} mid`).toBeGreaterThanOrEqual(
				4.5
			);
			expect(contrast('#ffffff', p.get('--dcg-spec-dark')!), `${name} dark`).toBeGreaterThanOrEqual(
				4.5
			);
		}
	});

	it('picks the light set in paper, print and light system, and the dark set elsewhere', () => {
		const sel = (s: string, media = '') => specialties.get(`${media} | ${s} | --dcg-spec-ink`);
		expect(specialties.get(' | [data-dc-specialty], .dc-specialty | --dcg-spec-ink')).toBe(
			'var(--dcg-spec-ink-dark)'
		);
		expect(
			sel(
				":is([data-dc-theme='paper'], [data-dc-theme='print']) :is([data-dc-specialty], .dc-specialty)"
			)
		).toBe('var(--dcg-spec-ink-light)');
		expect(sel(":is([data-dc-specialty], .dc-specialty)[data-dc-theme='neon']")).toBe(
			'var(--dcg-spec-ink-dark)'
		);
		expect(
			sel(
				":is([data-dc-specialty], .dc-specialty):is([data-dc-theme='paper'], [data-dc-theme='print'])"
			)
		).toBe('var(--dcg-spec-ink-light)');
	});

	it('reads only tokens that exist in tokens.css, theme.css or itself', () => {
		const core = customProperties(read('core/tokens.css'));
		const known = new Set(
			[...core.keys(), ...theme.keys(), ...specialties.keys()].map((k) => k.split(' | ')[2])
		);
		for (const [css, file] of [
			[themeCss, 'theme.css'],
			[specialtiesCss, 'specialties.css']
		] as const) {
			for (const [, name] of css.matchAll(/var\((--dc[g]?-[a-z0-9-]+)/g)) {
				expect(known.has(name!), `${file} reads ${name}`).toBe(true);
			}
		}
	});
});
