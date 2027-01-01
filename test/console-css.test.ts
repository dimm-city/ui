// The guard for game/console.css and game/base.css. The Console's frame has its looks here and its
// layout in the site, so the two files are held to what a look is:
//   - console.css keys every rule on a `data-dc="console-..."` hook, never on a class, and every
//     hook it names is documented in its header;
//   - neither file holds a layout property (grid, flex, size, place, overflow, a query's container):
//     the site owns those, and the same declaration in two places would fight;
//   - base.css puts every rule in the cascade layer `dcg-base`, so a rule in no layer (a kit piece's)
//     always wins over it.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

const game = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'lib', 'game');
const read = (name: string) => readFileSync(join(game, name), 'utf8');

/** The properties a look may set (everything the frame's rules draw with) */
const LOOK = [
	/^color$/,
	/^background/,
	/^border/,
	/^outline/,
	/^box-shadow$/,
	/^text-shadow$/,
	/^filter$/,
	/^opacity$/,
	/^font/,
	/^letter-spacing$/,
	/^word-spacing$/,
	/^text-transform$/,
	/^text-decoration/,
	/^text-wrap$/,
	/^fill$/,
	/^stroke/,
	/^cursor$/,
	/^list-style/,
	/^transition/,
	/^appearance$/,
	/^rotate$/,
	/^color-scheme$/,
	/^forced-color-adjust$/,
	/^clip-path$/,
	/^content$/
];
/** base.css is the reset beneath the looks, so it may also set a box, an image's size and the text's flow */
const BASE_ONLY = [
	/^box-sizing$/,
	/^margin$/,
	/^max-width$/,
	/^height$/,
	/^overflow-wrap$/,
	/^scroll-behavior$/,
	/^scrollbar-gutter$/,
	/^text-size-adjust$/,
	/^-(webkit|moz)-/
];

function declarations(css: string) {
	const out: { prop: string; value: string; selector: string }[] = [];
	postcss.parse(css).walkDecls((d) => {
		const rule = d.parent && d.parent.type === 'rule' ? (d.parent as postcss.Rule).selector : '';
		out.push({ prop: d.prop, value: d.value, selector: rule });
	});
	return out;
}

describe('game/console.css', () => {
	const css = read('console.css');
	const root = postcss.parse(css);

	it('keys every rule on a console hook, never on a class', () => {
		root.walkRules((rule) => {
			for (const selector of rule.selectors) {
				expect(selector, selector).not.toMatch(/\.[a-z]/);
				expect(selector, selector).toMatch(/data-dc='console-[a-z-]+'/);
			}
		});
	});

	it('documents every hook it names', () => {
		const used = new Set([...css.matchAll(/data-dc='(console-[a-z-]+)'/g)].map((m) => m[1]));
		// A hook's entry may run on to a second line: join each continuation to its entry
		const lines = css
			.slice(0, css.indexOf('*/'))
			.replace(/\n \*\s{10,}/g, ' ')
			.split('\n');
		// The header names a block and, on its line, its parts: "console-strip ... -mark, -gauge"
		const documented = (hook: string) => {
			const words = hook.split('-');
			for (let n = words.length; n >= 2; n--) {
				const block = words.slice(0, n).join('-');
				const part = words.slice(n).join('-');
				const line = lines.find((l) => new RegExp(`\\b${block}(?![a-z-])`).test(l));
				if (
					line &&
					(part === '' ||
						new RegExp(`-${part}\\b`).test(line.slice(line.indexOf(block) + block.length)))
				)
					return true;
			}
			return false;
		};
		for (const hook of used) expect(documented(hook), `${hook} is not in the header`).toBe(true);
	});

	it('holds looks only: no layout property', () => {
		const layout = declarations(css).filter(
			(d) => !d.prop.startsWith('--') && !LOOK.some((re) => re.test(d.prop))
		);
		expect(layout.map((d) => `${d.selector} { ${d.prop} }`)).toEqual([]);
	});

	it('draws a custom property only for the focus marks, the Hud frame and the forward mark of a button', () => {
		const custom = declarations(css).filter((d) => d.prop.startsWith('--'));
		for (const d of custom)
			expect(d.prop).toMatch(/^--(dc-focus-|dcg-hud-frame-|dc-button-act-mark$)/);
	});

	it('does not hide anything a screen reader reads (the site keeps the visually hidden box)', () => {
		expect(
			declarations(css).filter((d) => d.prop === 'clip-path' && /inset/.test(d.value))
		).toEqual([]);
	});
});

describe('game/base.css', () => {
	const css = read('base.css');
	const root = postcss.parse(css);

	it('puts every rule in the layer dcg-base', () => {
		const layers = root.nodes.filter(
			(n) => n.type === 'atrule' && (n as postcss.AtRule).name === 'layer'
		);
		const loose = root.nodes.filter(
			(n) => n.type === 'rule' || (n.type === 'atrule' && (n as postcss.AtRule).name !== 'layer')
		);
		expect(layers).toHaveLength(1);
		expect((layers[0] as postcss.AtRule).params).toBe('dcg-base');
		expect(loose).toEqual([]);
	});

	it('holds looks and the reset beneath them only', () => {
		const allowed = [...LOOK, ...BASE_ONLY];
		const outside = declarations(css).filter((d) => !allowed.some((re) => re.test(d.prop)));
		expect(outside.map((d) => d.prop)).toEqual([]);
	});

	it('reads no class and no data-dc hook: it styles bare elements', () => {
		root.walkRules((rule) => {
			for (const selector of rule.selectors) expect(selector, selector).not.toMatch(/[.[]/);
		});
	});
});
