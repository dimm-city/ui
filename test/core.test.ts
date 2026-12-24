import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { customProperties } from '../scripts/css-props.mjs';
import { duration, easing } from '../src/lib/motion.js';

const here = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'lib', 'core');
const read = (name: string) => readFileSync(join(here, name), 'utf8');
const THEME = /^\[data-dc-theme='(paper|neon|print|system)'\]$/;

describe('tokens.css', () => {
	const root = postcss.parse(read('tokens.css'));

	it("draws each theme's link focus marks in that theme's focus colour", () => {
		const palette = new Map<string, string>();
		root.walkDecls(/^--dc-palette-/, (d) => {
			palette.set(d.prop, d.value.toLowerCase());
		});
		let blocks = 0;
		root.walkRules((rule) => {
			const decls = new Map<string, string>();
			rule.walkDecls((d) => {
				decls.set(d.prop, d.value);
			});
			const focus = decls.get('--dc-focus');
			if (!focus) return;
			blocks++;
			const hex = palette.get(focus.replace(/^var\((.+)\)$/, '$1'));
			expect(hex, `${rule.selector} --dc-focus`).toMatch(/^#[0-9a-f]{6}$/);
			for (const prop of ['--dc-focus-link-marks', '--dc-focus-text-marks']) {
				expect(decls.get(prop), `${rule.selector} ${prop}`).toContain(
					`stroke='%23${hex!.slice(1)}'`
				);
			}
		});
		expect(blocks).toBe(5);
	});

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

	it('gives --dc-warning at least 4.5:1 against the page and overlay surfaces of every look', () => {
		const props = customProperties(read('tokens.css'));
		const value = (block: string, name: string) =>
			props.get(`${block} | ${name}`) ?? props.get(` | :root | ${name}`);
		const hex = (block: string, role: string) => {
			let v = value(block, role)!;
			while (v.startsWith('var(')) v = value(block, v.slice(4, -1))!;
			return v;
		};
		const luminance = (h: string) => {
			const [r, g, b] = [1, 3, 5].map((i) => {
				const c = parseInt(h.slice(i, i + 2), 16) / 255;
				return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		const ratio = (a: string, b: string) => {
			const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
			return (hi + 0.05) / (lo + 0.05);
		};
		const blocks = [
			' | :root',
			" | [data-dc-theme='paper'], [data-dc-theme='system']",
			" | [data-dc-theme='neon']",
			" | [data-dc-theme='print']",
			"@media (prefers-color-scheme: dark) | [data-dc-theme='system']"
		];
		for (const block of blocks) {
			expect(props.has(`${block} | --dc-warning`), block).toBe(true);
			for (const surface of ['--dc-surface-page', '--dc-surface-overlay']) {
				const [fg, bg] = [hex(block, '--dc-warning'), hex(block, surface)];
				expect(ratio(fg, bg), `${block} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
			}
		}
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

	// The 4.5:1 check is the one that matters. The "not the resting colour" check is only a guard against a theme
	// copying --dc-link; no colour reaches 3:1 against paper's blue link, so the hover step is not tested.
	it("gives a hovered link at least 4.5:1 on each theme's page, unlike its resting colour", () => {
		const props = customProperties(read('tokens.css'));
		const SYSTEM = "[data-dc-theme='paper'], [data-dc-theme='system']";
		const looks: Record<string, string[]> = {
			brand: [' | :root'],
			paper: [' | :root', ` | ${SYSTEM}`],
			neon: [' | :root', " | [data-dc-theme='neon']"],
			print: [' | :root', " | [data-dc-theme='print']"],
			'system light': [' | :root', ` | ${SYSTEM}`],
			'system dark': [
				' | :root',
				` | ${SYSTEM}`,
				"@media (prefers-color-scheme: dark) | [data-dc-theme='system']"
			]
		};
		const luminance = (hex: string) => {
			const [r, g, b] = [1, 3, 5].map((i) => {
				const c = parseInt(hex.slice(i, i + 2), 16) / 255;
				return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		const contrast = (a: string, b: string) => {
			const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
			return (hi + 0.05) / (lo + 0.05);
		};
		for (const [look, blocks] of Object.entries(looks)) {
			const get = (name: string): string => {
				let value: string | undefined;
				for (const block of blocks) value = props.get(`${block} | ${name}`) ?? value;
				const ref = value?.match(/^var\((--[\w-]+)\)$/);
				return ref ? get(ref[1]) : value!.toLowerCase();
			};
			const hover = get('--dc-link-hover');
			const page = get('--dc-surface-page');
			expect(hover, `${look} --dc-link-hover`).toMatch(/^#[0-9a-f]{6}$/);
			expect(contrast(hover, page), `${look}: ${hover} on ${page}`).toBeGreaterThanOrEqual(4.5);
			expect(hover, `${look}: hover and resting link`).not.toBe(get('--dc-link'));
		}
	});
	// A button is checked with a theme on :root ("root") and on an element inside the page ("inner"). A custom
	// property declared on :root is computed there once, so on an inner element it keeps the brand's value unless the
	// theme's own block declares it again; a property the theme declares resolves its var() against the theme.
	it('gives every button label at least 4.5:1 on its fill and its hover fill, with the theme on :root or inside the page', () => {
		const props = customProperties(read('tokens.css'));
		const buttonCss = readFileSync(join(here, '..', 'components', 'Button.svelte'), 'utf8');
		const SYSTEM = "[data-dc-theme='paper'], [data-dc-theme='system']";
		const NEON = "[data-dc-theme='neon']";
		const DARK = "@media (prefers-color-scheme: dark) | [data-dc-theme='system']";
		const themes: Record<string, string[]> = {
			brand: [],
			paper: [` | ${SYSTEM}`],
			neon: [` | ${NEON}`],
			print: [" | [data-dc-theme='print']"],
			'system light': [` | ${SYSTEM}`],
			'system dark': [` | ${SYSTEM}`, DARK]
		};
		const luminance = (hex: string) => {
			const [r, g, b] = [1, 3, 5].map((i) => {
				const c = parseInt(hex.slice(i, i + 2), 16) / 255;
				return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		const contrast = (a: string, b: string) => {
			const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
			return (hi + 0.05) / (lo + 0.05);
		};
		// A surface may be rgba (paper's raised card at 97%): its colour without the alpha, as hex
		const opaque = (value: string) => {
			const rgb = value.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
			return rgb
				? `#${rgb
						.slice(1, 4)
						.map((n) => Number(n).toString(16).padStart(2, '0'))
						.join('')}`
				: value;
		};
		// the value of a property on an element that carries the theme's blocks (inner) or is :root itself (root)
		const resolve = (blocks: string[], name: string, placement: string): string | undefined => {
			let value: string | undefined;
			let declaredOnRoot = true;
			for (const block of [' | :root', ...blocks]) {
				const v = props.get(`${block} | ${name}`);
				if (v !== undefined) {
					value = v;
					declaredOnRoot = block === ' | :root';
				}
			}
			if (value === undefined) return undefined;
			const ref = value.match(/^var\((--[\w-]+)(?:, ?var\((--[\w-]+)\))?\)$/);
			if (!ref) return value.toLowerCase();
			const context = placement === 'inner' && declaredOnRoot ? [] : blocks;
			return resolve(context, ref[1], placement) ?? resolve(context, ref[2], placement);
		};
		const pickLabel = (blocks: string[], placement: string, variant: string) => {
			const text = (n: string) => resolve(blocks, n, placement);
			// Button.svelte: the label is --dc-button-text (ConfirmDialog sets it for danger) or, for a secondary,
			// --dc-button-alt-text, else --dc-text-on-accent; on hover (not disabled or busy) --dc-button-text-hover
			const rest =
				variant === 'danger'
					? text('--dc-text-on-danger')
					: variant === 'secondary'
						? (text('--dc-button-alt-text') ?? text('--dc-text-on-accent'))
						: text('--dc-text-on-accent');
			return { rest, hover: text('--dc-button-text-hover') };
		};
		expect(buttonCss).toMatch(
			/:not\(\.dc-button--disabled, \.dc-button--busy\):hover \{\s*color: var\(--dc-button-text-hover\);/
		);
		expect(buttonCss).toMatch(
			/\.dc-button--secondary \{\s*color: var\(--dc-button-text, var\(--dc-button-alt-text, var\(--dc-text-on-accent\)\)\);/
		);
		for (const [look, blocks] of Object.entries(themes)) {
			for (const placement of ['root', 'inner']) {
				const fills: Record<string, [string, string]> = {
					primary: ['--dc-button-fill', '--dc-button-fill-hover'],
					secondary: ['--dc-button-alt-fill', '--dc-button-alt-fill-hover'],
					// ConfirmDialog: the fill is --dc-danger, set where the button stands; its hover fill is the primary's
					danger: ['--dc-danger', '--dc-button-fill-hover']
				};
				for (const [variant, [fillToken, hoverToken]] of Object.entries(fills)) {
					const { rest, hover } = pickLabel(blocks, placement, variant);
					const fill =
						fillToken === '--dc-danger'
							? resolve(blocks, fillToken, 'root')!
							: resolve(blocks, fillToken, placement)!;
					const hoverFill = resolve(blocks, hoverToken, placement)!;
					expect(
						contrast(rest!, fill),
						`${look} (theme on ${placement}) ${variant} rest: ${rest} on ${fill}`
					).toBeGreaterThanOrEqual(4.5);
					expect(
						contrast(hover!, hoverFill),
						`${look} (theme on ${placement}) ${variant} hover: ${hover} on ${hoverFill}`
					).toBeGreaterThanOrEqual(4.5);
					// The hover fill keeps the button's shape on the look's surfaces (WCAG 1.4.11): a white fill
					// vanished on paper's light card (Portal review, Minor 5)
					for (const surface of ['--dc-surface-page', '--dc-surface-raised']) {
						const behind = opaque(resolve(blocks, surface, placement)!);
						expect(
							contrast(hoverFill, behind),
							`${look} (theme on ${placement}) ${variant} hover fill ${hoverFill} on ${surface} ${behind}`
						).toBeGreaterThanOrEqual(3);
					}
				}
			}
		}
		// A look inside another (neon in a paper page, paper in a neon one): a property the inner look declares
		// resolves there; one it does not is inherited from the outer look, resolved where that one sits. A hover the
		// inner look did not set again would be the outer look's, on the inner look's surfaces
		const nested = (outer: string[], inner: string[], name: string): string | undefined => {
			let value: string | undefined;
			for (const block of inner) value = props.get(`${block} | ${name}`) ?? value;
			if (value === undefined) return resolve(outer, name, 'inner');
			const ref = value.match(/^var\((--[\w-]+)(?:, ?var\((--[\w-]+)\))?\)$/);
			if (!ref) return value.toLowerCase();
			return nested(outer, inner, ref[1]) ?? nested(outer, inner, ref[2]);
		};
		const pairs: [string, string, string][] = [
			['neon', 'paper', 'neon inside paper'],
			['paper', 'neon', 'paper inside neon'],
			['system dark', 'paper', 'system dark inside paper'],
			['print', 'neon', 'print inside neon'],
			['neon', 'print', 'neon inside print']
		];
		for (const [innerLook, outerLook, label] of pairs) {
			const get = (name: string) => nested(themes[outerLook], themes[innerLook], name)!;
			const hover = get('--dc-button-text-hover');
			for (const fill of ['--dc-button-fill-hover', '--dc-button-alt-fill-hover']) {
				const hoverFill = get(fill);
				expect(
					contrast(hover, hoverFill),
					`${label}: ${hover} on ${fill} ${hoverFill}`
				).toBeGreaterThanOrEqual(4.5);
				for (const surface of ['--dc-surface-page', '--dc-surface-raised']) {
					const behind = opaque(get(surface));
					expect(
						contrast(hoverFill, behind),
						`${label}: ${fill} ${hoverFill} on ${surface} ${behind}`
					).toBeGreaterThanOrEqual(3);
				}
			}
		}
		// paper is a purple fill with a white label, wherever the theme sits
		for (const placement of ['root', 'inner']) {
			expect(resolve([` | ${SYSTEM}`], '--dc-button-fill', placement), placement).toBe('#8a0a9a');
			expect(resolve([` | ${SYSTEM}`], '--dc-text-on-accent', placement), placement).toBe(
				'#ffffff'
			);
		}
		// print is a deep magenta fill with a white label, and a yellow second fill with an ink label
		for (const placement of ['root', 'inner']) {
			const PRINT = " | [data-dc-theme='print']";
			expect(resolve([PRINT], '--dc-button-fill', placement), placement).toBe('#690045');
			expect(resolve([PRINT], '--dc-text-on-accent', placement), placement).toBe('#ffffff');
			expect(resolve([PRINT], '--dc-button-alt-fill', placement), placement).toBe('#ffd700');
			expect(resolve([PRINT], '--dc-button-alt-text', placement), placement).toBe('#1e1d1c');
		}
	});

	// A plate is read like the fill: where the button stands. A look that changes one (paper's purple has its own)
	// sets the button's plate again in its block, so a theme on an inner element and a theme on :root give the same
	// plate; this fails if a look changes the accent's plate alone, which an inner element's buttons would not follow.
	it("gives a button the same plates wherever a theme's block sits", () => {
		const props = customProperties(read('tokens.css'));
		const themeBlocks = [
			" | [data-dc-theme='paper'], [data-dc-theme='system']",
			" | [data-dc-theme='neon']",
			" | [data-dc-theme='print']",
			"@media (prefers-color-scheme: dark) | [data-dc-theme='system']"
		];
		const resolve = (blocks: string[], name: string): string => {
			let value: string | undefined;
			for (const block of [' | :root', ...blocks]) value = props.get(`${block} | ${name}`) ?? value;
			const ref = value?.match(/^var\((--[\w-]+)\)$/);
			return ref ? resolve(blocks, ref[1]) : value!.toLowerCase();
		};
		for (const name of ['--dc-button-plate', '--dc-button-alt-plate']) {
			for (const block of themeBlocks) {
				// On an inner element the button's plate is the block's own, or else :root's, already resolved
				const inner = props.has(`${block} | ${name}`) ? resolve([block], name) : resolve([], name);
				expect(resolve([block], name), `${block} ${name}`).toBe(inner);
			}
		}
	});

	it('declares in print every role paper declares, and holds its text at 4.5:1 on the wall and the sheet', () => {
		const props = customProperties(read('tokens.css'));
		const names = (block: string) =>
			[...props.keys()].filter((k) => k.startsWith(`${block} | `)).map((k) => k.split(' | ')[2]);
		const paper = names(" | [data-dc-theme='paper'], [data-dc-theme='system']");
		const print = new Set(names(" | [data-dc-theme='print']"));
		for (const name of paper) expect(print.has(name), name).toBe(true);
		expect(props.get(" | [data-dc-theme='print'] | --dc-color-scheme")).toBe('light');
		const get = (name: string): string => {
			const v =
				props.get(` | [data-dc-theme='print'] | ${name}`) ?? props.get(` | :root | ${name}`);
			const ref = v?.match(/^var\((--[\w-]+)\)$/);
			return ref ? get(ref[1]) : v!.toLowerCase();
		};
		const luminance = (hex: string) => {
			const [r, g, b] = [1, 3, 5].map((i) => {
				const c = parseInt(hex.slice(i, i + 2), 16) / 255;
				return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		const contrast = (a: string, b: string) => {
			const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
			return (hi + 0.05) / (lo + 0.05);
		};
		for (const role of [
			'--dc-text-body',
			'--dc-text-strong',
			'--dc-text-muted',
			'--dc-text-title',
			'--dc-text-heading',
			'--dc-text-label',
			'--dc-link',
			'--dc-link-hover',
			'--dc-danger',
			'--dc-success',
			'--dc-warning'
		]) {
			for (const surface of ['--dc-surface-page', '--dc-surface-raised']) {
				expect(
					contrast(get(role), get(surface)),
					`print ${role} ${get(role)} on ${get(surface)}`
				).toBeGreaterThanOrEqual(4.5);
			}
		}
	});

	it('gives every look a scrim, a link underline offset and a hairline width', () => {
		const props = customProperties(read('tokens.css'));
		const SYSTEM = "[data-dc-theme='paper'], [data-dc-theme='system']";
		const looks: Record<string, string[]> = {
			brand: [' | :root'],
			paper: [' | :root', ` | ${SYSTEM}`],
			neon: [' | :root', " | [data-dc-theme='neon']"],
			print: [' | :root', " | [data-dc-theme='print']"],
			'system light': [' | :root', ` | ${SYSTEM}`],
			'system dark': [
				' | :root',
				` | ${SYSTEM}`,
				"@media (prefers-color-scheme: dark) | [data-dc-theme='system']"
			]
		};
		for (const [look, blocks] of Object.entries(looks)) {
			const get = (name: string) => {
				let value: string | undefined;
				for (const block of blocks) value = props.get(`${block} | ${name}`) ?? value;
				return value;
			};
			expect(get('--dc-scrim'), `${look} --dc-scrim`).toBe('rgb(0 0 0 / 55%)');
			expect(get('--dc-link-underline-offset'), `${look} --dc-link-underline-offset`).toBe(
				'0.18em'
			);
			expect(get('--dc-hairline-width'), `${look} --dc-hairline-width`).toBe('1px');
		}
	});
});

describe('focus.css', () => {
	const css = read('focus.css');
	const root = postcss.parse(css);

	it('has only the !important declarations design §3.4 needs, all in forced colours', () => {
		const important: string[] = [];
		root.walkDecls((d) => {
			if (!d.important) return;
			const media = d.parent?.parent;
			expect(media?.type === 'atrule' && (media as postcss.AtRule).params).toBe(
				'(forced-colors: active)'
			);
			important.push(d.prop);
		});
		// The running-text link's colours (3), a current link's colours (3) and the tick layers (6)
		expect(important.sort()).toEqual(
			[
				'color',
				'text-decoration-color',
				'background-color',
				'color',
				'text-decoration-color',
				'background-color',
				'background-origin',
				'background-clip',
				'background-image',
				'background-position',
				'background-size',
				'background-repeat'
			].sort()
		);
	});

	it("puts an icon in the link's markup or on ::before, never on an opted-in ::after (U18-6)", () => {
		const comments: string[] = [];
		root.walkComments((c) => {
			comments.push(c.text.replace(/\s*\*\s*/g, ' ').replace(/\s+/g, ' '));
		});
		const text = comments.join(' ');
		expect(text).not.toMatch(/::after of its own \(an icon\)/);
		expect(text).toContain("an icon goes in the link's markup or on ::before");
		const design = readFileSync(join(here, '..', '..', '..', 'docs', 'design.md'), 'utf8');
		expect(design.replace(/\s+/g, ' ')).toContain(
			"An icon goes in the link's markup or on `::before`."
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

describe('game/theme.css', () => {
	const game = join(here, '..', 'game');
	const css = readFileSync(join(game, 'theme.css'), 'utf8');
	const root = postcss.parse(css);

	it("declares --dcg-actionbar-foot, the frame's offset for a bar, with the value the bar works out", () => {
		const declared = customProperties(css).get(' | :root | --dcg-actionbar-foot');
		const bar = readFileSync(join(game, 'ActionBar.svelte'), 'utf8');
		const own = /--dcg-actionbar-foot:([^;]+);/.exec(bar)?.[1];
		const flat = (value?: string) => value?.replace(/\s+/g, ' ').trim();
		expect(declared).toBeDefined();
		expect(flat(declared)).toBe(flat(own));
	});

	it('imports only the vendored augmented-ui, by a relative path, and the sheet and its licence ship', () => {
		const imports: string[] = [];
		root.walkAtRules('import', (rule) => {
			imports.push(rule.params);
		});
		expect(imports).toEqual(["'./augmented-ui.min.css'"]);
		// Byte for byte the file in the augmented-ui 2.0.0 npm tarball
		expect(
			createHash('sha256')
				.update(readFileSync(join(game, 'augmented-ui.min.css')))
				.digest('hex')
		).toBe('7c6e075febcb715c27c52be9ab7a101d50bfc9127e47c6f7b579ae6280d8a959');
		expect(readFileSync(join(game, 'augmented-ui.min.css'), 'utf8')).toMatch(
			/^\/\*\*\n \* augmented-ui/
		);
		expect(readFileSync(join(game, 'augmented-ui-LICENSE.txt'), 'utf8')).toContain('BSD 2-Clause');
	});

	it('defines only --dcg-* custom properties, on :root and per light theme', () => {
		root.walkRules((rule) => {
			expect([
				':root',
				'[data-dc-theme]',
				"[data-dc-theme='paper']",
				"[data-dc-theme='print']",
				"[data-dc-theme='system']"
			]).toContain(rule.selector);
			rule.walkDecls((decl) => {
				expect(decl.prop, decl.toString()).toMatch(/^--dcg-/);
			});
		});
	});

	it('declares every role-built token again in paper and in light "system", so a theme set inside the page reaches it', () => {
		const declared = (selector: string) => {
			const out = new Map<string, string>();
			root.walkRules(selector, (rule) =>
				rule.walkDecls((decl) => void out.set(decl.prop, decl.value.replace(/\s+/g, ' ')))
			);
			return out;
		};
		const paper = declared("[data-dc-theme='paper']");
		const system = declared("[data-dc-theme='system']");
		expect(system).toEqual(paper);
		// Print declares every property paper does (white on white is the only reason a value differs)
		const print = declared("[data-dc-theme='print']");
		for (const prop of paper.keys()) expect(print.has(prop), prop).toBe(true);
		// The :root tokens that read a --dc-* role resolve there once: each has a paper value
		const onRoot = declared(':root');
		for (const [prop, value] of onRoot) {
			if (/var\(--dc-/.test(value) && !/^--dcg-(type|font|dur|z)|-width$/.test(prop)) {
				const wanted = /(surface|shadow|border|divider|glow|ambient|atmosphere)/.test(prop);
				if (wanted) expect(paper.has(prop), prop).toBe(true);
			}
		}
		expect(paper.get('--dcg-frame-border')).toContain('--dc-rule-accent');
		expect(paper.get('--dcg-dialog-surface')).toBe('var(--dc-surface-overlay)');
		expect(paper.get('--dcg-dialog-shadow')).toBe('none');
		expect(paper.get('--dcg-hud-shadow')).toBe('none');
		expect(paper.get('--dcg-toast-shadow')).toBe('none');
		expect(paper.get('--dcg-toast-border')).toBe('var(--dc-rule-accent)');
		expect(paper.get('--dcg-overlay-scrim')).toBe('var(--dc-surface-page)');
	});

	it('reads only core tokens it can find in tokens.css', () => {
		const core = customProperties(read('tokens.css'));
		const names = new Set([...core.keys()].map((key) => key.split(' | ')[2]));
		for (const [, name] of css.matchAll(/var\((--dc-[a-z0-9-]+)/g)) {
			expect(names.has(name), name).toBe(true);
		}
	});

	it('keeps the title glow to one layer within 8px and 35% of the title colour', () => {
		const value = customProperties(css).get(' | :root | --dcg-glow-title');
		expect(value).toBeDefined();
		const m = /^0 0 (\d+)px color-mix\(in srgb, currentColor (\d+)%, transparent\)$/.exec(value!);
		expect(m, value).not.toBeNull();
		expect(Number(m![1])).toBeLessThanOrEqual(8);
		expect(Number(m![2])).toBeLessThanOrEqual(35);
	});

	it('names the game faces with fallbacks to the core code face', () => {
		const props = customProperties(css);
		expect(props.get(' | :root | --dcg-font-mono')).toBe("'Share Tech Mono', var(--dc-font-code)");
		expect(props.get(' | :root | --dcg-font-led')).toBe("'DSEG7 Classic', var(--dc-font-code)");
	});
});

describe('game/night.css', () => {
	const game = join(here, '..', 'game');
	const css = readFileSync(join(game, 'night.css'), 'utf8');
	const theme = customProperties(readFileSync(join(game, 'theme.css'), 'utf8'));
	const tokens = new Set(
		[...customProperties(read('tokens.css')).keys(), ...theme.keys()].map((k) => k.split(' | ')[2])
	);

	it('maps the four core surfaces, the colour roles and the danger plate on a :root with no look, with var() values only', () => {
		const declared: string[] = [];
		const inLook: string[] = [];
		postcss.parse(css).walkRules((rule) => {
			// A look set on the root declares its own surfaces: night stands aside. A look set
			// inside the page takes the core's secondary back, with no weight of its own
			expect([
				':root:not([data-dc-theme])',
				':where(:root:not([data-dc-theme])) :where([data-dc-theme])'
			]).toContain(rule.selector);
			const into = rule.selector.startsWith(':where') ? inLook : declared;
			rule.walkDecls((decl) => {
				into.push(decl.prop);
				// No raw colour: every value is built of tokens
				expect(decl.value.replace(/\s*var\(--[a-z0-9-]+\)/g, ''), decl.toString()).toMatch(
					/^(color-mix\(in srgb, \d+%,\))?$/
				);
				for (const [, name] of decl.value.matchAll(/var\((--[a-z0-9-]+)\)/g)) {
					expect(tokens.has(name), name).toBe(true);
				}
			});
		});
		expect(declared).toEqual([
			'--dc-surface-page',
			'--dc-surface-raised',
			'--dc-surface-overlay',
			'--dc-surface-sunken',
			'--dcg-button-danger-plate',
			'--dc-text-label',
			'--dc-button-alt-fill',
			'--dc-button-alt-plate',
			'--dc-button-alt-text',
			'--dc-button-alt-line',
			'--dc-button-alt-stencil',
			'--dc-button-alt-cut',
			'--dc-type-body',
			'--dc-type-label-tracking',
			'--dc-font-code',
			'--dc-pick-border',
			'--dc-pick-padding-block',
			'--dc-focus',
			'--dc-focus-link-marks',
			'--dc-focus-text-marks'
		]);
		expect(inLook).toEqual([
			'--dc-button-alt-text',
			'--dc-button-alt-plate',
			'--dc-button-alt-line',
			'--dc-button-alt-stencil',
			'--dc-button-alt-cut'
		]);
	});

	it('is the night the kit reads: the void, the panel and its band', () => {
		const props = customProperties(css);
		const root = ' | :root:not([data-dc-theme]) | ';
		expect(props.get(`${root}--dc-surface-page`)).toBe('var(--dcg-surface-void)');
		expect(props.get(`${root}--dc-surface-overlay`)).toBe('var(--dcg-surface-panel)');
		expect(props.get(`${root}--dc-surface-raised`)).toBe('var(--dcg-surface-panel-raised)');
	});
});
