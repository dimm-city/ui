import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { customProperties } from '../scripts/css-props.mjs';
import { duration, easing } from '../src/lib/motion.js';

const here = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'lib', 'core');
const read = (name: string) => readFileSync(join(here, name), 'utf8');
const THEME = /^\[data-dc-theme='(paper|neon|system)'\]$/;

describe('tokens.css', () => {
	const root = postcss.parse(read('tokens.css'));

	it('holds only custom properties', () => {
		root.walkDecls((decl) => expect(decl.prop, decl.toString()).toMatch(/^--dc-/));
	});

	it('has no @import, @font-face or @layer; only @media wrappers', () => {
		root.walkAtRules((rule) => expect(rule.name, `@${rule.name} ${rule.params}`).toBe('media'));
	});

	it('styles no element: every selector is :root or a theme', () => {
		root.walkRules((rule) => {
			for (const selector of rule.selectors) {
				expect(selector === ':root' || THEME.test(selector), selector).toBe(true);
			}
		});
	});

	it('gives each theme the same roles in system-dark as in neon', () => {
		const props = customProperties(read('tokens.css'));
		const pick = (prefix: string) =>
			Object.fromEntries(
				[...props].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.split(' | ')[2], v])
			);
		expect(pick("@media (prefers-color-scheme: dark) | [data-dc-theme='system'] |")).toEqual(
			pick(" | [data-dc-theme='neon'] |")
		);
	});
});

describe('core.css', () => {
	it('imports tokens.css and fonts.css by relative URL, and nothing else', () => {
		const nodes = postcss.parse(read('core.css')).nodes.filter((n) => n.type !== 'comment');
		expect(nodes.map((n) => n.toString())).toEqual([
			"@import './tokens.css'",
			"@import './fonts.css'"
		]);
	});
});

describe('fonts.css', () => {
	const root = postcss.parse(read('fonts.css'));

	it('holds only @font-face rules', () => {
		root.each((node) => {
			if (node.type === 'comment') return;
			expect(node.type === 'atrule' && node.name === 'font-face', node.toString()).toBe(true);
		});
	});

	it('points every url() at a file beside it, by a relative URL', () => {
		const urls = [...read('fonts.css').matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			expect(url, url).toMatch(/^\.\/fonts\//);
			expect(existsSync(join(here, url)), url).toBe(true);
		}
	});

	it('declares every brand family that tokens.css names', () => {
		const families = new Set<string>();
		root.walkDecls('font-family', (d) => {
			families.add(d.value.replace(/'/g, ''));
		});
		const named = [...customProperties(read('tokens.css'))]
			.filter(([k]) => k.includes('--dc-family-'))
			.map(([, v]) => v.replace(/'/g, ''));
		expect(named.length).toBe(4);
		for (const family of named) expect(families, family).toContain(family);
	});

	it('ships a licence file for each family', () => {
		for (const file of [
			'creaturepunk/LICENSE.txt',
			'titillium-web-OFL.txt',
			'tomorrow-OFL.txt',
			'lixdu-LICENSE.txt'
		]) {
			expect(existsSync(join(here, 'fonts', file)), file).toBe(true);
		}
	});
});

describe('motion', () => {
	const props = customProperties(read('tokens.css'));
	const token = (name: string) => props.get(` | :root | ${name}`);

	it('motion.ts durations equal the --dc-dur-* tokens', () => {
		for (const [name, ms] of Object.entries(duration))
			expect(token(`--dc-dur-${name}`)).toBe(`${ms}ms`);
	});

	it('motion.ts easings equal the --dc-ease-* tokens', () => {
		for (const [name, curve] of Object.entries(easing))
			expect(token(`--dc-ease-${name}`)).toBe(curve);
	});
});

describe('game/fonts.css', () => {
	const game = join(here, '..', 'game');
	const css = readFileSync(join(game, 'fonts.css'), 'utf8');

	it('holds only @font-face rules, for Share Tech Mono and DSEG7 Classic', () => {
		const families: string[] = [];
		postcss.parse(css).each((node) => {
			if (node.type === 'comment') return;
			expect(node.type === 'atrule' && node.name === 'font-face', node.toString()).toBe(true);
			(node as postcss.AtRule).walkDecls('font-family', (d) => {
				families.push(d.value.replace(/'/g, ''));
			});
		});
		expect(families).toEqual(['Share Tech Mono', 'DSEG7 Classic']);
	});

	it('points every url() at a file beside it, with the licences shipped', () => {
		const urls = [...css.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]);
		expect(urls.length).toBe(3);
		for (const url of urls) {
			expect(url).toMatch(/^\.\/fonts\//);
			expect(existsSync(join(game, url)), url).toBe(true);
		}
		for (const file of ['share-tech-mono-OFL.txt', 'dseg-OFL.txt']) {
			expect(existsSync(join(game, 'fonts', file)), file).toBe(true);
		}
	});
});

describe('shared-component tokens', () => {
	const props = customProperties(read('tokens.css'));

	it('has the press duration the shared Button reads (the website writes 80ms by hand)', () => {
		expect(props.get(' | :root | --dc-button-press-dur')).toBe('80ms');
	});
});
