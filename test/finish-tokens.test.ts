/**
 * The finish (docs/design.md, "The finish"), as far as the token files hold it. S1: every token
 * that is a padding, a gap, a margin or an inset is a step of one scale (4, 8, 12, 16, 24, 32, 48,
 * 64 px at the usual text size, written in rem). T1: no type size is under 12px. A token the
 * rule lets through is named below with the reason; any other off the scale fails.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

const lib = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'lib');
const FILES = ['core/tokens.css', 'game/theme.css'];

/** The scale, in px at a 16px root */
const SCALE = [0, 4, 8, 12, 16, 24, 32, 48, 64];
/** The smallest type size, in px */
const TYPE_MIN = 12;

/** The tokens a spacing rule lets through, each with why */
const SPACING_EXCEPTIONS: Record<string, string> = {
	'--dc-space-4xl': "a page's section rhythm (96px), larger than any surface's",
	'--dc-space-5xl': "a page's end (128px), larger than any surface's",
	'--dc-gap-card': "the website's space above a card (44px, a target's height), kept as it is",
	'--dc-button-padding-block':
		'an optical nudge of 1px each way (13px over, 11px under: 12px each, the caps centred over the stencil line)',
	'--dc-button-hint-padding':
		"a key-cap's room round its letter, in em: a glyph's box, not a space",
	'--dc-button-mark-gap': "the website's button mark (14px from its label), kept as it is",
	'--dc-focus-link-gap':
		"the focus brackets' place round a bare link: a mark's geometry, not a space",
	'--dc-switch-thumb-inset': "the switch's thumb inside its track (2px): a mark's geometry",
	'--dc-gsignin-mark-gap': "Google's branding rules: 10px after the G",
	'--dc-pick-padding-block':
		"the website's PickOne tile (10px): a 44px tile with one line, kept as it is",
	'--dcg-head-button-padding-block':
		"a head's button: 8px over and under its words, nudged 1px as the Button's own (9px over, 7px under)",
	'--dcg-gamecard-body-inset-narrow': "the Solo RPG's game card, as that game draws it",
	'--dcg-gamecard-entry-padding': "the Solo RPG's game card, as that game draws it",
	'--dcg-gamecard-entry-padding-narrow': "the Solo RPG's game card, as that game draws it",
	'--dcg-gamecard-entry-title-inset': "the Solo RPG's game card, as that game draws it",
	'--dcg-gamecard-badge-padding': "the Solo RPG's game card, as that game draws it"
};

/** Spacing tokens by name: a padding, a gap, a margin, an inset, a space or the kit's insets */
const SPACING = /^--dcg?-(?:space-|.*(?:padding|gap|margin|inset))/;
/** Not spacing, though the name says so: a measure or a mark */
const NOT_SPACING: Record<string, string> = {
	'--dc-focus-text-gap': "the focus ticks' distance from a link's letters: a mark's geometry",
	'--dcg-toast-inset': "how far a toast stands from the window's edge: a place, on the scale anyway"
};

interface Token {
	name: string;
	value: string;
	where: string;
}

function tokens(): Token[] {
	const out: Token[] = [];
	for (const file of FILES) {
		postcss.parse(readFileSync(join(lib, file), 'utf8')).walkDecls(/^--/, (d) => {
			const rule = d.parent as postcss.Rule;
			out.push({
				name: d.prop,
				value: d.value.replace(/\s+/g, ' ').trim(),
				where: `${file} ${rule.selector}`
			});
		});
	}
	return out;
}

const all = tokens();
/** The first declaration of each token (the :root one) */
const first = new Map<string, string>();
for (const t of all) if (!first.has(t.name)) first.set(t.name, t.value);

/** A length in px, at a 16px root and a 16px font; undefined where it is not a plain length */
function px(value: string, seen = new Set<string>()): number[] | undefined {
	const parts = value.split(' ').filter(Boolean);
	const out: number[] = [];
	for (const part of parts) {
		const v = /^var\((--[a-z0-9-]+)\)$/.exec(part);
		if (v) {
			if (seen.has(v[1])) return undefined;
			const inner = first.get(v[1]);
			if (inner === undefined) return undefined;
			const resolved = px(inner, new Set([...seen, v[1]]));
			if (!resolved) return undefined;
			out.push(...resolved);
			continue;
		}
		const m = /^(-?[\d.]+)(rem|px|em)?$/.exec(part);
		if (!m) return undefined;
		const n = parseFloat(m[1]);
		out.push(m[2] === 'rem' || m[2] === 'em' ? n * 16 : n);
	}
	return out;
}

/** The smallest a size can be: the first of a clamp(), the value of a plain length */
function smallest(value: string): number | undefined {
	const v = /^var\((--[a-z0-9-]+)\)$/.exec(value);
	if (v) return first.has(v[1]) ? smallest(first.get(v[1])!) : undefined;
	const clamp = /^clamp\(\s*([^,]+),/.exec(value);
	if (clamp) return smallest(clamp[1].trim());
	const min = /^min\(\s*([^,]+),/.exec(value);
	if (min) return smallest(min[1].trim());
	const lengths = px(value);
	return lengths?.length === 1 ? lengths[0] : undefined;
}

describe('the finish, in the tokens', () => {
	it('S1: every spacing token is a step of the scale, or named with its reason', () => {
		const off: string[] = [];
		const checked = new Set<string>();
		for (const t of all) {
			if (!SPACING.test(t.name) || t.name in NOT_SPACING || t.name in SPACING_EXCEPTIONS) continue;
			checked.add(t.name);
			const lengths = px(t.value);
			if (!lengths) {
				off.push(`${t.name}: ${t.value} (${t.where}) is not a length the test can read`);
				continue;
			}
			for (const n of lengths)
				if (!SCALE.includes(Math.abs(n)))
					off.push(
						`${t.name}: ${t.value} = ${n}px (${t.where}), off the scale ${SCALE.join(', ')}`
					);
		}
		expect(off).toEqual([]);
		expect(checked.size).toBeGreaterThan(30);
	});

	it('S1: each exception is still a token, so the list never names what is gone', () => {
		for (const name of [...Object.keys(SPACING_EXCEPTIONS), ...Object.keys(NOT_SPACING)])
			expect(first.has(name), name).toBe(true);
	});

	it('T1: no type size token is under 12px', () => {
		const small: string[] = [];
		let sizes = 0;
		for (const t of all) {
			if (/^--dc-size-\d$/.test(t.name)) {
				sizes++;
				const n = smallest(t.value);
				if (n === undefined || n < TYPE_MIN) small.push(`${t.name}: ${t.value}`);
				continue;
			}
			// A type role: weight, size / line height, family
			if (!/^--dcg?-type-/.test(t.name)) continue;
			const size = /^(?:\d{3} )?(\S+(?:\([^)]*\))?|min\(.*?\)) ?\//.exec(t.value)?.[1];
			if (!size) continue;
			sizes++;
			const n = smallest(size);
			if (n === undefined) small.push(`${t.name}: ${t.value} (a size the test cannot read)`);
			else if (n < TYPE_MIN) small.push(`${t.name}: ${t.value} = ${n}px`);
		}
		expect(small).toEqual([]);
		expect(sizes).toBeGreaterThan(20);
	});
	it('T5: the game has one tracking for capitals and one for the mono face', () => {
		const names = all
			.filter((t) => t.where.startsWith('game/theme.css') && /tracking/.test(t.name))
			// a deprecated name is an alias of one of the two, never a value of its own
			.filter((t) => !/^var\(--dcg-tracking-(caps|mono)\)$/.test(t.value))
			.map((t) => t.name);
		// A title in the body face has a tracking of its own: it is neither caps nor meta
		expect(names.sort()).toEqual([
			'--dcg-gamecard-title-tracking',
			'--dcg-tracking-caps',
			'--dcg-tracking-mono'
		]);
	});

	it('T2: what is pressed is at least 14px: the tab face is not meta', () => {
		const tab = /^\S+ (\S+) ?\//.exec(first.get('--dcg-type-tab')!)?.[1];
		expect(smallest(tab!)).toBeGreaterThanOrEqual(14);
	});

	it("T4: the game's body text, set in night, is 1.5 to 1.6 (the core's 1.65 is the website's)", () => {
		const night = postcss.parse(readFileSync(join(lib, 'game/night.css'), 'utf8'));
		let role: string | undefined;
		night.walkDecls('--dc-type-body', (d) => {
			role ??= d.value;
		});
		const name = /^var\((--[a-z-]+)\)$/.exec(role ?? '')?.[1];
		const body = name ? first.get(name) : undefined;
		const leading = /\/\s*([\d.]+)\s/.exec(body ?? '')?.[1];
		expect(Number(leading)).toBeGreaterThanOrEqual(1.5);
		expect(Number(leading)).toBeLessThanOrEqual(1.6);
		expect(first.get('--dc-type-body')).toContain('1.65');
	});
});
