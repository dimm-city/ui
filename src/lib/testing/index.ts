/**
 * @dimm-city/ui/testing: the finish (docs/design.md, "The finish"), measured in a browser.
 *
 * `finishOf(page, options?)` measures a page that Playwright has open and returns every place it
 * breaks a rule that can be read from the DOM: S2 (one inset in a surface), S3 (one head; an
 * action inside its head), S6 (no dead space at a surface's end), S7 (the measure), S8 (the
 * numerals of readouts side by side on one baseline; a row's lead and end mark beside its title's
 * first line), S9 (no orphan in a set drawn as a grid), T1
 * and T2 (no text under 12px; content and pressed words not at meta size), T5 (one tracking for a
 * face's capitals), K1 (targets), K2 (controls on one row:
 * one height, one inner padding), K3 (their labels on one line), K4 (one mark size) and C4 (the
 * contrast of text on what is behind it). A site calls it on its own screens; the library calls it
 * on its kit page (e2e/finish.test.ts).
 *
 *     import { finishOf } from '@dimm-city/ui/testing';
 *     expect(await finishOf(page)).toEqual([]);
 *
 * Plain functions over a Playwright `Page` (only its type is imported): the measuring runs in the
 * page, so it reads what the browser drew, at the page's own size, fonts and look.
 */
import type { Page } from '@playwright/test';

/** The rules finishOf measures */
export type FinishRule =
	| 'S2'
	| 'C6'
	| 'S3'
	| 'S6'
	| 'S7'
	| 'S8'
	| 'S9'
	| 'C3'
	| 'T1'
	| 'T2'
	| 'T5'
	| 'K1'
	| 'K2'
	| 'K3'
	| 'K4'
	| 'C4';

export const FINISH_RULES: readonly FinishRule[] = [
	'S2',
	'S3',
	'S6',
	'S7',
	'S8',
	'S9',
	'C3',
	'T1',
	'T2',
	'T5',
	'K1',
	'K2',
	'K3',
	'K4',
	'C4'
];

export interface FinishOptions {
	/** A selector: only what is inside the first element it finds is measured (default: body) */
	root?: string;
	/** The rules to measure (default: all of them) */
	rules?: readonly FinishRule[];
	/** Selectors of elements (and everything inside them) to leave out */
	ignore?: readonly string[];
	/**
	 * A finger presses here: targets are 44px (K1). By default, where the window is narrower
	 * than 48rem; under that, a target is never under 24px
	 */
	touch?: boolean;
	/** The longest line of running text, in ch of its font (S7); 75 by default */
	measure?: number;
	/**
	 * Rules left out, each with the reason, which must say something:
	 * `{ S7: 'the legal text is the publisher's, set as sent' }`. A skip is for a reason a reader
	 * of the test can check, never to make a failure go away
	 */
	skip?: Partial<Record<FinishRule, string>>;
}

/** One place a rule is broken */
export interface FinishViolation {
	/** The rule's id (docs/design.md, "The finish") */
	rule: FinishRule;
	/** The piece's `data-dc` hook, or null where the element is in no piece */
	piece: string | null;
	/** Where: the element's tag, its piece, its anchor and the start of its words */
	at: string;
	/** What is wrong, in words */
	message: string;
	/** The measurements, in px unless named otherwise */
	numbers: Record<string, number | string>;
}

/** Measures the page against the finish's rules; an empty list where it keeps them all */
export async function finishOf(
	page: Page,
	options: FinishOptions = {}
): Promise<FinishViolation[]> {
	const skip = options.skip ?? {};
	for (const [rule, reason] of Object.entries(skip)) {
		if (!FINISH_RULES.includes(rule as FinishRule))
			throw new Error(`finishOf: skip names ${rule}, which is not a rule it measures`);
		if (typeof reason !== 'string' || reason.trim().length < 8)
			throw new Error(`finishOf: skipping ${rule} needs its reason, in words`);
	}
	return page.evaluate(measureFinish, {
		root: options.root ?? null,
		rules: (options.rules ?? FINISH_RULES).filter((rule) => !(rule in skip)),
		ignore: [...(options.ignore ?? [])],
		touch: options.touch ?? null,
		measure: options.measure ?? 75
	});
}

/** The pieces a pointer presses, each with the box whose look changes */
const PRESSABLES: ReadonlyArray<{ piece: string; selector: string; face?: string }> = [
	{ piece: 'list-row', selector: 'a[data-dc="list-row"]:not([aria-current])' },
	{ piece: 'door', selector: '[data-dc="door"]' },
	{ piece: 'fold', selector: '[data-dc="fold"] > summary' },
	{ piece: 'link-tabs', selector: '[data-dc="link-tabs"] a:not([aria-current])' },
	{
		piece: 'chip',
		selector: 'a[data-dc="chip"], button[data-dc="chip"]:not([aria-pressed="true"])'
	},
	{ piece: 'picker', selector: '[data-dc="picker"]' },
	{
		piece: 'slot',
		selector: '[data-dc="slot"].dcg-slot--link, [data-dc="slot"].dcg-slot--control'
	},
	{
		piece: 'button',
		selector: '[data-dc="button"]:not(.dc-button--disabled, .dc-button--busy)',
		face: '.dc-button__face'
	}
];

export interface StatesOptions {
	/** A selector: only the pieces inside the first element it finds are tried (default: body) */
	root?: string;
}

/**
 * C6, the states: each kind of piece a pointer presses (a row, a door, a fold's row, a tab, a chip,
 * a picker, a slot, a button) is hovered and pressed in the browser, once. A hover changes the
 * fill; a press changes it again (a button's, its plate's place); the change takes the state
 * duration (`--dc-dur-state`) and none under reduced motion. Returns the pieces that do not.
 * Needs a pointer, so it is a function of its own and is not part of `finishOf`.
 */
export async function statesOf(
	page: Page,
	options: StatesOptions = {}
): Promise<FinishViolation[]> {
	const out: FinishViolation[] = [];
	const scope = options.root ? page.locator(options.root).first() : page.locator('body');
	const read = (el: Element, face: string | undefined) => {
		const box = face ? (el.querySelector(face) ?? el) : el;
		const s = getComputedStyle(box);
		const plate = el.querySelector('.dc-button__plate');
		return {
			fill: `${s.backgroundColor} ${s.backgroundImage} ${s.boxShadow}`,
			plate: plate ? getComputedStyle(plate).translate : '',
			durations: s.transitionDuration,
			properties: s.transitionProperty
		};
	};
	const dur = await page.evaluate(() => {
		const v = getComputedStyle(document.documentElement).getPropertyValue('--dc-dur-state').trim();
		return v.endsWith('ms') ? parseFloat(v) / 1000 : parseFloat(v);
	});
	for (const { piece, selector, face } of PRESSABLES) {
		const target = scope.locator(selector).filter({ visible: true }).first();
		if (!(await target.count())) continue;
		await target.scrollIntoViewIfNeeded();
		const at = await target.evaluate(
			(el) => `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}"`
		);
		const report = (message: string, numbers: Record<string, number | string>) =>
			out.push({ rule: 'C6', piece, at, message, numbers });
		await page.mouse.move(0, 0);
		const rest = await target.evaluate(read, face);
		await target.hover();
		// Let the state's own transition end before reading it
		await page.waitForTimeout(Math.round(dur * 1000) + 60);
		const hover = await target.evaluate(read, face);
		await page.mouse.down();
		await page.waitForTimeout(Math.round(dur * 1000) + 60);
		const press = await target.evaluate(read, face);
		await page.mouse.move(0, 0);
		await page.mouse.up();
		if (hover.fill === rest.fill)
			report('a hover that does not change the fill', { rest: rest.fill, hover: hover.fill });
		if (press.fill === hover.fill && press.plate === hover.plate)
			report('a press that draws nothing beyond the hover', {
				hover: hover.fill,
				press: press.fill
			});
		if (piece !== 'button') {
			const times = rest.durations.split(',').map((d) => parseFloat(d));
			if (!times.some((t) => Math.abs(t - dur) < 0.001))
				report('a state that does not take the state duration (--dc-dur-state)', {
					durations: rest.durations,
					state: dur
				});
		}
	}
	// Under reduced motion no state is animated
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const { piece, selector, face } of PRESSABLES) {
		if (piece === 'button') continue;
		const target = scope.locator(selector).filter({ visible: true }).first();
		if (!(await target.count())) continue;
		const rest = await target.evaluate(read, face);
		if (rest.durations.split(',').some((d) => parseFloat(d) > 0))
			out.push({
				rule: 'C6',
				piece,
				at: piece,
				message: 'a state that is animated under reduced motion',
				numbers: { durations: rest.durations }
			});
	}
	await page.emulateMedia({ reducedMotion: null });
	return out;
}

/**
 * The violations as lines a test failure can print, one a place, in the page's order:
 * `S2 [panel] section#abilities "Abilities": starts off the panel's inset (inset=16 starts=13)`
 */
export function describeFinish(violations: readonly FinishViolation[]): string[] {
	return violations.map(
		(v) =>
			`${v.rule} [${v.piece ?? '-'}] ${v.at}: ${v.message} (${Object.entries(v.numbers)
				.map(([k, n]) => `${k}=${n}`)
				.join(' ')})`
	);
}

interface MeasureArgs {
	root: string | null;
	rules: FinishRule[];
	ignore: string[];
	touch: boolean | null;
	measure: number;
}

/*
 * Everything below runs in the page: Playwright sends this function's source, so it uses nothing
 * from outside itself.
 */
function measureFinish(args: MeasureArgs): FinishViolation[] {
	const out: FinishViolation[] = [];
	const root = args.root ? document.querySelector(args.root) : document.body;
	if (!root) throw new Error(`finishOf: nothing matches ${args.root}`);
	const on = (rule: FinishRule) => args.rules.includes(rule);
	const tol = 1.5;
	/** Surfaces: a titled panel, a plate, a bar, a dialog */
	const SURFACES =
		'[data-dc="panel"], [data-dc="plate"], [data-dc="action-bar"], [data-dc="notice"], dialog[open]';
	/**
	 * A sheet of the book (game/book.css: a piece, or the plugin's own HTML in a text). On a
	 * surface it is drawn whole: its box stands on the surface's inset, and its words are set by the
	 * book's own measures (a label stamped on its edge, a tab, a key column), not on the kit's inset
	 */
	const BOOK_SHEETS =
		'.dc-card, .dc-skill-card, .dc-path-shell, .dc-alert, .dc-outcomes, .dc-roll-table, .dc-steps, .dc-section-panel, .dc-block, .dc-faction, .dc-specialty-intro, .dc-specialty-card, .dc-at-a-glance-card, .dc-stat-strip, .dc-definition-block, .dc-field';
	/** Drawn whole: what is inside is the piece's own drawing, not a line of the surface */
	const ATOMIC =
		'[data-dc="button"], [data-dc="chip"], [data-dc="icon-button"], [data-dc="portrait"], [data-dc="pips"], [data-dc="door"], [data-dc="slot"], [data-dc="hud"], [data-dc="pagination"], [data-dc="picker"], [data-dc-lead], .dc-pick__tile, input, select, textarea, img, svg, canvas, video, [data-dc-atomic]';

	const ignored = (el: Element) => args.ignore.some((s) => el.closest(s));
	const style = (el: Element, pseudo?: string) => getComputedStyle(el, pseudo);

	/** Drawn and seen: a box, not hidden, not the one-pixel box of words for a screen reader */
	function seen(el: Element): boolean {
		const r = el.getBoundingClientRect();
		if (r.width <= 1 || r.height <= 1) return false;
		for (let n: Element | null = el; n; n = n.parentElement) {
			const s = style(n);
			if (s.display === 'none' || s.visibility === 'hidden') return false;
			if (s.clipPath.startsWith('inset(50%')) return false;
			// The content of a closed details is laid out and not painted; only its summary shows
			if (n.parentElement?.matches('details:not([open])') && !n.matches('summary')) return false;
			if (n.getAttribute('aria-hidden') === 'true' && n.closest('[data-dc-unseen]')) return false;
		}
		return true;
	}

	/** How much of an element shows: the product of its and its parents' opacities */
	function opacityOf(el: Element): number {
		let o = 1;
		for (let n: Element | null = el; n; n = n.parentElement) o *= parseFloat(style(n).opacity);
		return o;
	}

	function pieceOf(el: Element): string | null {
		return el.closest('[data-dc]')?.getAttribute('data-dc') ?? null;
	}

	function at(el: Element): string {
		const piece = el.closest('[data-dc]');
		const anchor = el.closest('[id]');
		const words = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 32);
		const cls = typeof el.className === 'string' ? el.className.split(' ')[0] : '';
		return [
			anchor ? `#${anchor.id}` : '',
			`${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}`,
			piece && piece !== el ? `in ${piece.getAttribute('data-dc')}` : '',
			words ? `"${words}"` : ''
		]
			.filter(Boolean)
			.join(' ');
	}

	function report(
		rule: FinishRule,
		el: Element,
		message: string,
		numbers: Record<string, number | string>
	) {
		out.push({ rule, piece: pieceOf(el), at: at(el), message, numbers });
	}

	const round = (n: number) => Math.round(n * 10) / 10;

	/** The most frequent of a list of numbers, within the tolerance */
	function mode(values: number[]): number {
		let best = values[0];
		let count = 0;
		for (const v of values) {
			const c = values.filter((w) => Math.abs(w - v) <= tol).length;
			if (c > count) {
				count = c;
				best = v;
			}
		}
		return best;
	}

	/** The text nodes inside an element that show words */
	function textNodes(el: Element): Text[] {
		const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
		const nodes: Text[] = [];
		for (let n = walker.nextNode(); n; n = walker.nextNode()) {
			const t = n as Text;
			if (!t.data.trim() || !t.parentElement) continue;
			const tag = t.parentElement.tagName;
			if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TITLE' || tag === 'OPTION') continue;
			nodes.push(t);
		}
		return nodes;
	}

	function rectsOf(node: Node): DOMRect[] {
		const range = document.createRange();
		range.selectNodeContents(node);
		return [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
	}

	// ---------------------------------------------------------------- colour
	type RGBA = [number, number, number, number];
	function parseColour(value: string): RGBA | null {
		const v = value.trim();
		let m = /^rgba?\(([^)]+)\)$/.exec(v);
		if (m) {
			const p = m[1]
				.split(/[\s,/]+/)
				.filter(Boolean)
				.map(parseFloat);
			return [p[0], p[1], p[2], p[3] ?? 1];
		}
		m = /^color\(srgb ([^)]+)\)$/.exec(v);
		if (m) {
			const p = m[1]
				.split(/[\s/]+/)
				.filter(Boolean)
				.map(parseFloat);
			return [p[0] * 255, p[1] * 255, p[2] * 255, p[3] ?? 1];
		}
		// Another colour space (oklab, oklch, lab, lch, color(display-p3 ...)): the browser draws it
		// on black and on white, and the two sRGB pixels give the colour and its alpha
		if (/^(oklab|oklch|lab|lch|color)\(/.test(v)) return viaCanvas(v);
		return null;
	}
	const canvasColours = new Map<string, RGBA | null>();
	function viaCanvas(v: string): RGBA | null {
		if (canvasColours.has(v)) return canvasColours.get(v) ?? null;
		let out: RGBA | null = null;
		const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
		if (ctx) {
			const pixel = (ground: string) => {
				ctx.clearRect(0, 0, 1, 1);
				ctx.fillStyle = ground;
				ctx.fillRect(0, 0, 1, 1);
				ctx.fillStyle = v;
				ctx.fillRect(0, 0, 1, 1);
				return ctx.getImageData(0, 0, 1, 1).data;
			};
			ctx.fillStyle = '#000';
			const k = pixel('#000');
			const w = pixel('#fff');
			const a = 1 - (w[0] - k[0] + (w[1] - k[1]) + (w[2] - k[2])) / (3 * 255);
			if (a > 0.003) out = [k[0] / a, k[1] / a, k[2] / a, Math.min(1, a)];
			else out = [0, 0, 0, 0];
		}
		canvasColours.set(v, out);
		return out;
	}
	function over(top: RGBA, under: RGBA): RGBA {
		const a = top[3] + under[3] * (1 - top[3]);
		if (a === 0) return [0, 0, 0, 0];
		const mix = (i: number) => (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / a;
		return [mix(0), mix(1), mix(2), a];
	}
	function luminance([r, g, b]: RGBA): number {
		const lin = (c: number) => {
			const s = c / 255;
			return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
		};
		return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
	}
	function contrast(a: RGBA, b: RGBA): number {
		const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
		return (l1 + 0.05) / (l2 + 0.05);
	}
	/** The solid fill a ::before or ::after draws behind an element's content, if it draws one */
	function pseudoFill(n: Element): RGBA | null {
		for (const pseudo of ['::after', '::before']) {
			const p = style(n, pseudo);
			if (p.content === 'none' || p.position !== 'absolute') continue;
			const fill = parseColour(p.backgroundColor);
			// A masked layer is a mark (an icon), not a fill
			const masked = p.maskImage !== 'none' && p.maskImage !== '';
			if (fill && fill[3] >= 1 && !masked && !/url\(/.test(p.backgroundImage)) return fill;
		}
		return null;
	}
	/**
	 * Gradients that are marks at the box's edges, not its ground: none repeats, and each is drawn
	 * smaller than the box on one side at least (a quote mark, a rail, a scroll box's edges). The
	 * words stand clear of them, on the element's own colour
	 */
	function marksOnly(s: CSSStyleDeclaration): boolean {
		if (/url\(/.test(s.backgroundImage)) return false;
		if (s.backgroundRepeat.split(',').some((r) => r.trim() !== 'no-repeat')) return false;
		return s.backgroundSize.split(',').every((size) =>
			size
				.trim()
				.split(/\s+/)
				.some((side) => !['auto', '100%', 'cover', 'contain'].includes(side))
		);
	}
	/**
	 * What is behind an element: its fills and its parents', down to the first that is solid, a
	 * fill drawn by a ::before or ::after behind the content counted too (the lit panel's, a book
	 * sheet's: its fill counts though the layer carries a gradient too, a sheet's rails and bands
	 * at its edges; a masked layer is a mark, not a fill). A book sheet whose line is its own paint
	 * (an entry) is measured on its fill, and gradients that are only marks at a box's edges are
	 * passed over. Null where a picture or another gradient is behind it on an element itself: the
	 * contrast is then not measured
	 */
	function backdrop(el: Element): RGBA | null {
		const layers: RGBA[] = [];
		for (let n: Element | null = el; n; n = n.parentElement) {
			const s = style(n);
			if (s.backgroundImage !== 'none' && !n.matches('html, body')) {
				const sheet = n.matches(BOOK_SHEETS) ? pseudoFill(n) : null;
				if (sheet) {
					layers.push(sheet);
					break;
				}
				if (!marksOnly(s)) return null;
			}
			const own = parseColour(s.backgroundColor);
			if (own && own[3] > 0) {
				layers.push(own);
				if (own[3] >= 1) break;
				continue;
			}
			const fill = pseudoFill(n);
			if (fill) layers.push(fill);
			if (layers.length && layers[layers.length - 1][3] >= 1) break;
		}
		let colour: RGBA = [255, 255, 255, 1];
		for (let i = layers.length - 1; i >= 0; i--) colour = over(layers[i], colour);
		return colour;
	}

	// ---------------------------------------------------------------- text: T1, T2, C4, S7
	const texts = textNodes(root).filter((t) => !ignored(t.parentElement!));
	const seenParent = new Map<Element, boolean>();
	const shown = (el: Element) => {
		if (!seenParent.has(el)) seenParent.set(el, seen(el));
		return seenParent.get(el)!;
	};
	const T2_CONTENT =
		'td, dd, .dcg-row__title, .dcg-door__title, .dc-field__control, [data-dc-content], a, button, summary, [role="tab"]';
	/** Meta inside content: a tag, a count, a date, a kind */
	const META =
		'[data-dc="chip"], [data-dc="pips"], [data-dc-meta], [class*="__meta"], [class*="__kicker"]';
	const reportedText = new Set<string>();
	// T5: the letter-spacing of each face's text (in em), the elements that have each
	const trackings = new Map<string, Map<number, Element[]>>();
	for (const t of texts) {
		const el = t.parentElement!;
		if (!shown(el) || !rectsOf(t).length) continue;
		const s = style(el);
		const size = parseFloat(s.fontSize);
		if (on('T1') && size < 12 - 0.01) {
			const key = `T1 ${at(el)}`;
			if (!reportedText.has(key)) {
				reportedText.add(key);
				report('T1', el, 'text under 12px', { size: round(size) });
			}
		}
		const spacing = parseFloat(s.letterSpacing);
		if (on('T5') && spacing > 0 && size > 0) {
			const family = s.fontFamily.split(',')[0].trim();
			const em = Math.round((spacing / size) * 200) / 200;
			const byFace = trackings.get(family) ?? new Map<number, Element[]>();
			byFace.set(em, [...(byFace.get(em) ?? []), el]);
			trackings.set(family, byFace);
		}
		const content = el.closest(T2_CONTENT);
		if (on('T2') && content && size < 14 - 0.01 && !el.closest(META)) {
			const key = `T2 ${at(content)}`;
			if (!reportedText.has(key)) {
				reportedText.add(key);
				report('T2', el, 'content at meta size: a title, a cell or a value is 14 or 16', {
					size: round(size)
				});
			}
		}
		if (on('C4')) {
			const disabled = el.closest('[disabled], [aria-disabled="true"], :disabled');
			const alpha = opacityOf(el);
			const fg = parseColour(s.color);
			const bg = backdrop(el);
			if (!disabled && alpha >= 0.5 && fg && bg) {
				const ink = over([fg[0], fg[1], fg[2], fg[3] * alpha], bg);
				const ratio = contrast(ink, bg);
				const bold = parseInt(s.fontWeight, 10) >= 700;
				const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
				if (ratio < need - 0.005) {
					const key = `C4 ${at(el)}`;
					if (!reportedText.has(key)) {
						reportedText.add(key);
						report('C4', el, `text under ${need}:1 on what is behind it`, {
							ratio: round(ratio),
							need,
							colour: s.color
						});
					}
				}
			}
		}
	}

	// C4, a control's boundary: the line round a tile, a field or a picker is 3:1 against the
	// ground it stands on (or its fill is)
	if (on('C4')) {
		const BOUNDARY =
			'.dc-pick__tile, .dc-field__control:not(:disabled), [data-dc="picker"]:not(:disabled)';
		for (const el of root.querySelectorAll(BOUNDARY)) {
			if (ignored(el) || !shown(el) || !el.parentElement) continue;
			const s = style(el);
			if (!(parseFloat(s.borderTopWidth) > 0) || s.borderTopStyle === 'none') continue;
			const ground = backdrop(el.parentElement);
			const line = parseColour(s.borderTopColor);
			const fill = parseColour(s.backgroundColor);
			if (!ground || !line) continue;
			const lineRatio = contrast(over(line, ground), ground);
			const fillRatio = fill && fill[3] >= 1 ? contrast(fill, ground) : 1;
			if (lineRatio < 3 - 0.005 && fillRatio < 3 - 0.005)
				report('C4', el, "a control's boundary under 3:1 against its ground", {
					line: round(lineRatio),
					fill: round(fillRatio)
				});
		}
	}

	// T5: one tracking for the capitals of a face (the one most used), from a token
	for (const [family, byFace] of trackings) {
		if (byFace.size < 2) continue;
		const common = [...byFace.entries()].sort((a, b) => b[1].length - a[1].length)[0][0];
		for (const [em, els] of byFace) {
			if (em === common) continue;
			for (const el of els) {
				const key = `T5 ${at(el)}`;
				if (reportedText.has(key)) continue;
				reportedText.add(key);
				report('T5', el, `${family} tracked at ${em}em where the page's is ${common}em`, {
					tracking: em,
					common
				});
			}
		}
	}

	if (on('S7')) {
		const canvas = document.createElement('canvas').getContext('2d')!;
		// A list item that holds a piece (a row, a door) is that piece's: its title, meta and
		// trail side by side are no line of text, and its text is measured where it runs
		const blocks = [...root.querySelectorAll('p, li, dd, [data-dc-running]')].filter(
			(el) =>
				!ignored(el) && shown(el) && !(el.matches('li') && el.querySelector(':scope > [data-dc]'))
		);
		for (const el of blocks) {
			const s = style(el);
			canvas.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
			const ch = canvas.measureText('0').width;
			if (!ch) continue;
			const lines = new Map<number, [number, number]>();
			for (const t of textNodes(el)) {
				if (t.parentElement!.closest('p, li, dd, [data-dc-running]') !== el) continue;
				for (const r of rectsOf(t)) {
					const key = Math.round(r.top + r.height / 2);
					const line = [...lines.keys()].find((k) => Math.abs(k - key) < r.height / 2) ?? key;
					const [l, rr] = lines.get(line) ?? [r.left, r.right];
					lines.set(line, [Math.min(l, r.left), Math.max(rr, r.right)]);
				}
			}
			const widest = Math.max(0, ...[...lines.values()].map(([l, r]) => r - l));
			if (widest / ch > args.measure + 0.5)
				report('S7', el, `a line of running text wider than ${args.measure}ch`, {
					width: round(widest),
					ch: round(widest / ch)
				});
		}
	}

	// ---------------------------------------------------------------- surfaces: S2, S3, S6
	const surfaces = [...root.querySelectorAll(SURFACES)].filter((s) => !ignored(s) && seen(s));
	if (root.matches(SURFACES)) surfaces.unshift(root);

	/** A visible part of a surface's content: a line of words, a control, a piece drawn whole */
	interface Leaf {
		left: number;
		right: number;
		top: number;
		bottom: number;
		el: Element;
		/** Set in the middle of its line: it has no start to measure */
		centred: boolean;
		/** It may start a line of the surface: words on their block's first line, a box */
		candidate: boolean;
		/** The start edge it is measured from: a nested list's own, else the surface's */
		origin?: number;
	}
	/** The block a run of words is set in */
	function blockOf(el: Element): Element {
		for (let n: Element | null = el; n; n = n.parentElement) {
			const d = style(n).display;
			if (d !== 'inline' && d !== 'contents') return n;
		}
		return el;
	}
	/** A surface inside another that runs edge to edge (a notice band): its words are the outer one's */
	function band(nested: Element, outer: Element): boolean {
		const o = outer.getBoundingClientRect();
		const n = nested.getBoundingClientRect();
		return n.left - o.left <= 3 && o.right - n.right <= 3;
	}
	function leavesOf(surface: Element): Leaf[] {
		const leaves: Leaf[] = [];
		/** Set in the middle of what holds it (words: of their own block too) */
		const centred = (el: Element, own: boolean) => {
			for (
				let n: Element | null = own ? el : el.parentElement;
				n && n !== surface;
				n = n.parentElement
			) {
				const s = style(n);
				if (s.textAlign === 'center' || s.justifyContent === 'center') return true;
			}
			return false;
		};
		const add = (
			r: { left: number; right: number; top: number; bottom: number },
			el: Element,
			candidate = true
		) => {
			// A quotation's words, a list's text, a table in its scroll box are set in from their box on
			// purpose (the quote's rule, the marker's column, the box's padding): the line starts where
			// the box does
			let left = r.left;
			for (let n: Element | null = el; n && n !== surface; n = n.parentElement)
				if (
					n.matches('blockquote, [data-dc-scroll]') ||
					(n.matches('ul, ol') && style(n).listStyleType !== 'none')
				)
					left = Math.min(left, n.getBoundingClientRect().left);
			// A kit List inside a kit List (a tree) has its rows measured from the nested list's own
			// start edge: the tree's indent is its own, not a row off the surface's inset
			let origin: number | undefined;
			for (let n: Element | null = el; n && n !== surface; n = n.parentElement)
				if (n.matches('[data-dc="list"]') && n.parentElement?.closest('[data-dc="list"]'))
					if (surface.contains(n.parentElement.closest('[data-dc="list"]'))) {
						origin = n.getBoundingClientRect().left;
						break;
					}
			leaves.push({
				origin,
				left,
				right: r.right,
				top: r.top,
				bottom: r.bottom,
				el,
				centred: centred(el, !el.matches(ATOMIC)),
				// A line that hangs from the one above it (a row's refusal, set under its name) is
				// marked so by its piece: data-dc-hang. A table's cell after a row's first is no
				// line's start: its column sets it
				candidate:
					candidate &&
					!el.closest('[data-dc-hang]') &&
					!el.closest('td, th')?.previousElementSibling
			});
		};
		/** What draws an element whole: a piece, a control, or a surface inside this one */
		const holderOf = (el: Element): Element | null => {
			for (let n = el.parentElement; n && n !== surface; n = n.parentElement) {
				if (n.matches(ATOMIC) || n.matches(BOOK_SHEETS)) return n;
				if (n.matches(SURFACES) && !band(n, surface)) return n;
			}
			return null;
		};
		for (const a of surface.querySelectorAll(`${ATOMIC}, ${SURFACES}, ${BOOK_SHEETS}`)) {
			if (holderOf(a) || !seen(a) || opacityOf(a) < 0.05) continue;
			if (a.matches(SURFACES) && !a.matches(ATOMIC) && band(a, surface)) continue;
			// What is ignored is not measured, but it still stands where it stands: the next tab of a
			// row whose first (the current one) is ignored does not start the line
			add(a.getBoundingClientRect(), a, !ignored(a));
		}
		const own = (el: Element) => !el.matches(ATOMIC) && !el.matches(BOOK_SHEETS) && !holderOf(el);
		// Words: every line, but only a line that is its block's first may start a line of the
		// surface (a value that wraps under itself beside its key starts no line of its own)
		for (const t of textNodes(surface)) {
			const el = t.parentElement!;
			if (!own(el) || !shown(el) || opacityOf(el) < 0.05) continue;
			const skipped = ignored(el);
			const block = blockOf(el);
			const b = block.getBoundingClientRect();
			const bs = style(block);
			const top = b.top + parseFloat(bs.paddingTop) + parseFloat(bs.borderTopWidth);
			// An item of a list with markers hangs from its marker, which is drawn in the inset
			const hangs = block.matches('li') && bs.listStyleType !== 'none';
			for (const r of rectsOf(t)) add(r, el, !skipped && !hangs && r.top - top < r.height * 0.8);
		}
		// A box drawn with nothing in it (a checkbox's square) and words a stylesheet writes (a
		// stacked table's key)
		for (const el of surface.querySelectorAll('*')) {
			if (!own(el) || ignored(el) || !shown(el)) continue;
			const s = style(el);
			const before = style(el, '::before');
			if (/^["'].+["']$/.test(before.content) && before.display !== 'none') {
				const r = el.getBoundingClientRect();
				add(
					{
						left: r.left + parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth),
						right: r.right,
						top: r.top,
						bottom: r.bottom
					},
					el
				);
				continue;
			}
			if (el.children.length || (el.textContent ?? '').trim()) continue;
			const r = el.getBoundingClientRect();
			if (r.width < 4 || r.height < 4 || r.width > 64 || r.height > 64) continue;
			const line = parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== 'none';
			const fill = (parseColour(s.backgroundColor)?.[3] ?? 0) > 0 || s.backgroundImage !== 'none';
			if (line || fill) add(r, el);
		}
		return leaves;
	}

	/**
	 * A leaf in a column beside a picture (a plate's words beside its portrait) starts that
	 * column, not the surface's line: it is measured by the picture's column, so it is left out
	 */
	function besidePicture(leaf: Leaf, leaves: Leaf[], surface: Element): boolean {
		return leaves.some((a) => {
			if (a === leaf || !a.el.matches('[data-dc="portrait"], img, [data-dc-media]')) return false;
			if (a.right > leaf.left + tol || a.top > leaf.top + tol) return false;
			if (a.bottom - a.top < 32) return false;
			let common: Element | null = a.el.parentElement;
			while (common && !common.contains(leaf.el)) common = common.parentElement;
			return !!common && (common === surface || surface.contains(common));
		});
	}

	/** The kit's inset (--dcg-inset, --dcg-inset-narrow), where the page has the game theme */
	const rem = parseFloat(style(document.documentElement).fontSize);
	const lengthOf = (name: string): number | null => {
		const value = style(document.documentElement).getPropertyValue(name).trim();
		const m = /^([\d.]+)(rem|px)$/.exec(value);
		return m ? parseFloat(m[1]) * (m[2] === 'rem' ? rem : 1) : null;
	};
	const kitInset = lengthOf('--dcg-inset');
	const kitInsetNarrow = lengthOf('--dcg-inset-narrow');

	if (on('S2') || on('S6')) {
		for (const surface of surfaces) {
			const box = surface.getBoundingClientRect();
			const s = style(surface);
			const lit = surface.hasAttribute('data-dc-lit');
			// A hairline is the surface's edge; a thicker line at its start (a notice's bar) is
			// inside its inset
			const border = parseFloat(s.borderLeftWidth);
			const bar = border > 1.5 ? border : 0;
			const edge = lit ? parseFloat(s.paddingLeft) : border - bar;
			const endEdgeX =
				box.right - (lit ? parseFloat(s.paddingRight) : parseFloat(s.borderRightWidth));
			const startEdge = box.left + edge;
			const leaves = leavesOf(surface);
			if (!leaves.length) continue;
			const placed = leaves.filter((l) => !l.centred);
			// The first thing on each line of the surface: nothing else on its line starts before it
			/** b and a are one line of the surface: side by side, or in one row's box */
			const oneLine = (a: Leaf, b: Leaf) => {
				if (b.top < a.bottom - 2 && b.bottom > a.top + 2) return true;
				let common: Element | null = a.el;
				while (common && !common.contains(b.el)) common = common.parentElement;
				if (!common || common === surface || common.parentElement === surface) return false;
				// A row's box sets its parts side by side: a grid of columns, a flex row
				const cs = style(common);
				if (cs.display.includes('grid')) return cs.gridTemplateColumns.split(' ').length > 1;
				if (cs.display.includes('flex')) return !cs.flexDirection.startsWith('column');
				return cs.display === 'table-row';
			};
			/** a is packed to the end of its line: a group that justifies to the end, or an item of a
			 * flex row (an end group of a bar, pushed by its auto margin). A box offset at its start in
			 * a block is no group packed to the end */
			const packedToEnd = (a: Leaf) => {
				for (let n: Element | null = a.el; n && n !== surface; n = n.parentElement) {
					const ns = style(n);
					if (/end$|right/.test(ns.justifyContent) || /^(end|right)$/.test(ns.textAlign))
						return true;
					const p = n.parentElement;
					if (p && p !== surface.parentElement) {
						const ps = style(p);
						if (ps.display.includes('flex') && !ps.flexDirection.startsWith('column') && n !== a.el)
							return true;
					}
				}
				return false;
			};
			const starts = placed.filter(
				(a) =>
					a.candidate &&
					!placed.some((b) => b !== a && b.left < a.left - tol && oneLine(a, b)) &&
					!besidePicture(a, placed, surface)
			);
			// The inset the surface sets: its own padding, else the padding of its first part that
			// has one (a panel's head, its body), else the one most of its lines start at
			const padOf = (el: Element) =>
				el === surface && lit
					? 0
					: parseFloat(style(el).paddingLeft) +
						(el === surface ? bar : parseFloat(style(el).borderLeftWidth));
			const set = [surface, ...surface.children].map(padOf).find((p) => p > 0);
			// Every surface has the one inset, the narrow one where it is under 15rem (S2)
			if (on('S2') && set !== undefined && kitInset !== null) {
				const want = box.width < 15 * rem ? kitInsetNarrow : kitInset;
				if (want !== null && Math.abs(set - want) > tol)
					report(
						'S2',
						surface,
						`a ${surface.getAttribute('data-dc') ?? 'surface'} whose inset is not the kit's`,
						{
							inset: round(set),
							kit: round(want)
						}
					);
			}
			const offsets = starts.map((a) => a.left - (a.origin ?? startEdge));
			const inset = set ?? (offsets.length ? mode(offsets) : 0);
			if (on('S2') && starts.length > 1) {
				const reported = new Set<Element>();
				for (const [i, a] of starts.entries()) {
					if (Math.abs(offsets[i] - inset) <= tol || reported.has(a.el)) continue;
					// A line whose only thing stands at its end (a count, a button that wrapped) ends
					// on the inset instead
					if (packedToEnd(a) && Math.abs(endEdgeX - a.right - inset) <= tol) continue;
					// A group aligned to the end (a dialog's foot): its line ends on the inset, so the
					// group's end edge is what is measured, not its first item's start
					const lineEnd = Math.max(
						...placed.filter((b) => b === a || oneLine(a, b)).map((b) => b.right)
					);
					if (packedToEnd(a) && Math.abs(endEdgeX - lineEnd - inset) <= tol) continue;
					reported.add(a.el);
					report(
						'S2',
						a.el,
						`starts off the ${surface.getAttribute('data-dc') ?? 'surface'}'s inset`,
						{ inset: round(inset), starts: round(offsets[i]) }
					);
				}
				// What ends a line (an action, a mark) ends on the inset, never past it
				for (const a of placed) {
					if (ignored(a.el)) continue;
					if (!a.el.matches('[data-dc="button"], [data-dc="icon-button"], [data-dc-mark]'))
						continue;
					const end = endEdgeX - a.right;
					if (end < inset - tol && end > -tol)
						report(
							'S2',
							a.el,
							`ends past the ${surface.getAttribute('data-dc') ?? 'surface'}'s inset`,
							{ inset: round(inset), ends: round(end) }
						);
				}
			}
			if (on('S6') && surface.matches('[data-dc="panel"], [data-dc="plate"]')) {
				// A table or a block of code is a box of its own: its edge is the content's end, and a
				// link's is its target's (its 44px stand in the space the inset leaves)
				const last = Math.max(
					...leaves.map((l) => {
						const box = l.el.closest('table, pre, [data-dc="quiet-link"]');
						return box && surface.contains(box)
							? Math.max(l.bottom, box.getBoundingClientRect().bottom)
							: l.bottom;
					})
				);
				const endEdge =
					box.bottom - (lit ? parseFloat(s.paddingBottom) : parseFloat(s.borderBottomWidth));
				const band = endEdge - last;
				if (band > inset + 6)
					report('S6', surface, 'an empty band under its last content', {
						band: round(band),
						inset: round(inset)
					});
			}
		}
	}

	if (on('S3')) {
		const overlapsLine = (x: DOMRect, y: DOMRect) => x.top < y.bottom - 1 && y.top < x.bottom - 1;
		const overlaps = overlapsLine;
		const heads = [...root.querySelectorAll('[data-dc="panel"] > header')].filter(
			(h) => !ignored(h) && seen(h)
		);
		const heights = heads.map((h) => h.getBoundingClientRect().height);
		const titles = heads
			.map((h) => h.querySelector('h2, h3, h4, h5, h6, p:first-child'))
			.filter((t): t is Element => !!t);
		const height = heights.length ? mode(heights) : 0;
		for (const [i, head] of heads.entries()) {
			const r = head.getBoundingClientRect();
			// A head is taller only where its action stands on a line of its own (the second shape),
			// where its title breaks over lines, or where the panel is under 15rem (large text on a
			// phone). The count under the title and a tool's 44px target make none taller
			const wrapped = (() => {
				if (r.width < 15 * rem) return true;
				const lead = head.querySelector(':scope > .dcg-panel__lead');
				const action = head.querySelector(':scope > .dcg-panel__action');
				if (lead && action && seen(action) && seen(lead)) {
					if (action.getBoundingClientRect().top >= lead.getBoundingClientRect().bottom - 1)
						return true;
				}
				const title = head.querySelector('.dcg-panel__title');
				if (title) {
					const lh = parseFloat(style(title).lineHeight) || parseFloat(style(title).fontSize) * 1.3;
					if (title.getBoundingClientRect().height > lh * 1.5) return true;
				}
				return false;
			})();
			if (!wrapped && Math.abs(heights[i] - height) > tol)
				report('S3', head, 'a panel head of another height', {
					height: round(heights[i]),
					heads: round(height)
				});
			// A head with an action: where its title and the action fit one line, they share it (the
			// count drops under the title first); where they cannot, the action stands under the
			// title, at the title's own edge
			const action = head.querySelector(':scope > .dcg-panel__action');
			const title = titles[i];
			if (action && title && seen(action) && head.contains(title)) {
				const a = action.getBoundingClientRect();
				const t = title.getBoundingClientRect();
				if (a.top > t.bottom - 1) {
					const old = (title as HTMLElement).style.inlineSize;
					(title as HTMLElement).style.inlineSize = 'max-content';
					const whole = title.getBoundingClientRect().width;
					(title as HTMLElement).style.inlineSize = old;
					const hs = style(head);
					const gap = parseFloat(hs.columnGap) || 0;
					const room = r.width - parseFloat(hs.paddingLeft) - parseFloat(hs.paddingRight);
					// A tool stands between them, one target wide at least
					const tools = head.querySelector('.dcg-panel__tools');
					const tool = tools ? parseFloat(style(tools).minWidth) || 0 : 0;
					const metaEl = head.querySelector('.dcg-panel__meta');
					const metaBox = metaEl && seen(metaEl) ? metaEl.getBoundingClientRect() : null;
					// The count counts where it stands on the title's line (from 30rem); under the title (a
					// phone) it is no part of the line the title and the action share
					const meta = metaBox && overlaps(metaBox, t) ? metaBox : null;
					if (
						whole + gap + (tools ? tool + gap : 0) + (meta ? meta.width + gap : 0) + a.width <=
						room + 0.5
					)
						report('S3', action, 'a head that wraps where its title and action fit one line', {
							title: round(whole),
							action: round(a.width),
							room: round(room)
						});
					else if (meta && overlaps(a, meta)) {
						// The action shares the meta's line: the meta at the title's edge, the action at the end
						if (Math.abs(meta.left - t.left) > 1.5)
							report('S3', action, "a wrapped head's meta off its title's edge", {
								meta: round(meta.left - r.left),
								title: round(t.left - r.left)
							});
					} else if (Math.abs(a.left - t.left) > 1.5)
						report('S3', action, "a wrapped head's action off its title's edge", {
							action: round(a.left - r.left),
							title: round(t.left - r.left)
						});
				}
			}
			// An empty tools place (a guest's) never takes a line of its own
			const place = head.querySelector('.dcg-panel__tools');
			if (place && !place.childElementCount) {
				const p = place.getBoundingClientRect();
				const others = [
					...head.querySelectorAll(':scope > .dcg-panel__lead > *, :scope > .dcg-panel__action')
				].filter((k) => k !== place && seen(k));
				if (others.length && !others.some((k) => overlapsLine(k.getBoundingClientRect(), p)))
					report('S3', place, 'an empty tools place on a line of its own', {
						top: round(p.top - r.top),
						height: round(p.height)
					});
			}
			const rule = parseFloat(style(head).borderBottomWidth);
			for (const control of head.querySelectorAll('[data-dc="button"], [data-dc="icon-button"]')) {
				const c = control.getBoundingClientRect();
				if (c.top < r.top - 0.5 || c.bottom > r.bottom - rule + 0.5)
					report('S3', control, 'an action that does not fit inside its head', {
						top: round(c.top - r.top),
						bottom: round(r.bottom - rule - c.bottom)
					});
			}
		}
		const sizes = titles.map((t) => parseFloat(style(t).fontSize));
		const size = sizes.length ? mode(sizes) : 0;
		for (const [i, t] of titles.entries())
			if (Math.abs(sizes[i] - size) > 0.5)
				report('S3', t, 'a panel title of another size', { size: sizes[i], titles: size });
	}

	// ---------------------------------------------------------------- readouts and grids: S8, S9
	if (on('S8')) {
		for (const set of root.querySelectorAll('[data-dc="hud"]')) {
			if (ignored(set) || !seen(set)) continue;
			const values = [...set.querySelectorAll('[data-dc-part="value"]')].filter((v) => seen(v));
			const rows = new Map<number, Element[]>();
			for (const v of values) {
				const cell = v.closest('[data-dc="hud-cell"]') ?? v;
				const top = Math.round(cell.getBoundingClientRect().top);
				rows.set(top, [...(rows.get(top) ?? []), v]);
			}
			for (const row of rows.values()) {
				const bottoms = row.map((v) => v.getBoundingClientRect().bottom);
				const line = mode(bottoms);
				for (const [i, v] of row.entries())
					if (Math.abs(bottoms[i] - line) > 1)
						report('S8', v, 'a readout off the baseline of the readouts beside it', {
							bottom: round(bottoms[i]),
							baseline: round(line)
						});
			}
		}
		// A row's lead and its end mark stand beside its title's first line, not beside the
		// middle of a row of several lines. A mark set under the words (a phone's second line) is
		// on a line of its own and is not measured
		const ROWS =
			'[data-dc="list-row"], [data-dc="fold"] > summary, [data-dc="door"], [data-dc="slot"]';
		for (const row of root.querySelectorAll(ROWS)) {
			if (ignored(row) || !seen(row)) continue;
			const title = row.querySelector('[data-dc-title]');
			const first = title && textNodes(title)[0];
			const line = first && rectsOf(first)[0];
			if (!title || !line || !seen(title)) continue;
			const centre = (line.top + line.bottom) / 2;
			const words = title.parentElement!.getBoundingClientRect();
			const sides = [
				...row.querySelectorAll('[data-dc-lead]'),
				...(row.matches('[data-dc="slot"]') ? [] : row.querySelectorAll('[data-dc-mark]'))
			];
			for (const side of sides) {
				if (!seen(side) || side.closest(ROWS) !== row) continue;
				// A picture (a portrait) stands beside the words: it covers the title's line, from
				// the line's top
				const picture = side.querySelector('[data-dc="portrait"], img');
				if (picture) {
					const box = picture.getBoundingClientRect();
					if (box.top > line.top + 2 || box.bottom < line.bottom - 2)
						report('S8', side, "a row's picture does not stand beside its title's line", {
							top: round(box.top - row.getBoundingClientRect().top),
							title: round(line.top - row.getBoundingClientRect().top)
						});
					continue;
				}
				// A mark that is an icon is measured whole: its first shape is one stroke of it
				const inner = side.matches('svg') ? side : (side.firstElementChild ?? side);
				const r = inner.firstElementChild
					? inner.getBoundingClientRect()
					: (textNodes(inner).map((t) => rectsOf(t)[0])[0] ?? inner.getBoundingClientRect());
				const middle = (r.top + r.bottom) / 2;
				if (middle > words.bottom + tol) continue;
				if (Math.abs(middle - centre) > 2)
					report('S8', side, "a row's lead or end mark off its title's first line", {
						middle: round(middle - row.getBoundingClientRect().top),
						title: round(centre - row.getBoundingClientRect().top)
					});
			}
		}
	}

	// C3: a readout's facts are divided one way: the same rule under each fact but the last, and
	// none under the last
	if (on('C3')) {
		for (const list of root.querySelectorAll('[data-dc="readout"] dl')) {
			if (ignored(list) || !seen(list)) continue;
			const facts = [...list.children].filter((f) => seen(f));
			const rule = (f: Element) => {
				const s = style(f);
				return parseFloat(s.borderBottomWidth) > 0 && s.borderBottomStyle !== 'none'
					? `${s.borderBottomWidth} ${s.borderBottomStyle} ${s.borderBottomColor}`
					: 'none';
			};
			const under = facts.slice(0, -1).map(rule);
			if (new Set(under).size > 1 || (facts.length && rule(facts[facts.length - 1]) !== 'none'))
				report('C3', list, "a readout's facts divided in more than one way", {
					rules: [
						...new Set([...under, ...(facts.length ? [rule(facts[facts.length - 1])] : [])])
					].join(' | ')
				});
		}
	}

	if (on('S9')) {
		// A door's title is one line: the grid takes fewer columns before it wraps. Large text on a
		// phone, where one column cannot hold it, is let be
		const roomy =
			window.innerWidth > 360 &&
			parseFloat(getComputedStyle(document.documentElement).fontSize) < 24;
		for (const title of root.querySelectorAll('[data-dc="door"] [data-dc-title]')) {
			if (!roomy || ignored(title) || !seen(title)) continue;
			const lines = new Set(
				textNodes(title).flatMap((t) => rectsOf(t).map((r) => Math.round(r.top + r.height / 2)))
			);
			if (lines.size > 1)
				report(
					'S9',
					title,
					"a door's title on more than one line: fewer columns, or a wider door",
					{
						lines: lines.size
					}
				);
		}
	}

	if (on('S9')) {
		const sets = [...root.querySelectorAll('[data-dc="grid"], [data-dc-set]')];
		for (const set of sets) {
			if (ignored(set) || !seen(set)) continue;
			const items = [...set.children].filter((c) => seen(c));
			if (items.length < 3) continue;
			const tops = items.map((c) => Math.round(c.getBoundingClientRect().top));
			const rowTops = [...new Set(tops)].sort((a, b) => a - b);
			if (rowTops.length < 2) continue;
			const perRow = rowTops.map((t) => tops.filter((x) => Math.abs(x - t) <= 1).length);
			const columns = Math.max(...perRow);
			if (columns > 1 && perRow[perRow.length - 1] === 1)
				report('S9', set, 'one item alone on the last row of a set', {
					items: items.length,
					columns
				});
		}
	}

	// ---------------------------------------------------------------- controls: K1, K2, K3, K4
	if (on('K1')) {
		const touch = args.touch ?? window.innerWidth < 48 * 16;
		const need = touch ? 44 : 24;
		const controls = [
			...root.querySelectorAll(
				'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [tabindex="0"]'
			)
		];
		// The part of a target another target covers is no target: a later box over this one's end
		const hosts = controls
			.filter((c) => !ignored(c) && seen(c))
			.map((c) => c.closest('[data-dc-focus]') ?? c);
		// A box covers another only where it is painted over it: at the middle of what the two share,
		// the box (or a part of it) is hit before the other. A fixed or sticky box (a bar at the
		// window's foot) paints over what the page scrolls under it: that is no overlap of targets
		// The nearest fixed or sticky box a target stands in (none: it scrolls with the page)
		const floating = (el: Element): Element | null => {
			for (let n: Element | null = el; n; n = n.parentElement) {
				const position = style(n).position;
				if (position === 'fixed' || position === 'sticky') return n;
			}
			return null;
		};
		// What a target shows of itself: its box, cut to each box it scrolls in. A row a list has scrolled out
		// of view is not painted, so the target drawn where it would have been is not over it
		const viewOf = (el: Element): { left: number; right: number; top: number; bottom: number } => {
			const r = el.getBoundingClientRect();
			const box = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
			for (let n = el.parentElement; n; n = n.parentElement) {
				const s = style(n);
				if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
				const p = n.getBoundingClientRect();
				box.left = Math.max(box.left, p.left);
				box.right = Math.min(box.right, p.right);
				box.top = Math.max(box.top, p.top);
				box.bottom = Math.min(box.bottom, p.bottom);
			}
			return box;
		};
		// What is left of a target is the largest uncovered rectangle: an overlap across the whole width
		// cuts the height (a later box over its end), one across the whole height cuts the width (a
		// neighbour over its side); a corner takes from the axis it costs less
		const covered = (host: Element): { w: number; h: number } => {
			const r = host.getBoundingClientRect();
			const view = viewOf(host);
			const at = hosts.indexOf(host);
			let cutW = 0;
			let cutH = 0;
			for (const [i, other] of hosts.entries()) {
				if (other === host || other.contains(host) || host.contains(other)) continue;
				// Two targets that do not float together are not compared; in one bar, or both on the page, they are
				if (floating(other) !== floating(host)) continue;
				const o = other.getBoundingClientRect();
				const left = Math.max(view.left, o.left);
				const right = Math.min(view.right, o.right);
				const top = Math.max(view.top, o.top);
				const bottom = Math.min(view.bottom, o.bottom);
				if (right - left <= 1 || bottom - top <= 1) continue;
				const x = (left + right) / 2;
				const y = (top + bottom) / 2;
				let over: boolean;
				if (x >= 0 && y >= 0 && x < window.innerWidth && y < window.innerHeight) {
					const hit = document.elementsFromPoint(x, y);
					const ofOther = hit.findIndex((e) => other.contains(e));
					const ofHost = hit.findIndex((e) => host.contains(e));
					over = ofOther !== -1 && (ofHost === -1 || ofOther < ofHost);
				} else {
					// Out of the window nothing can be hit: a later box that starts inside this one
					over = i > at && o.top > r.top && o.top < r.bottom;
				}
				if (!over) continue;
				const w = right - left;
				const h = bottom - top;
				const wide = w >= r.width - 1;
				const high = h >= r.height - 1;
				if (wide && !high) cutH = Math.max(cutH, h);
				else if (high && !wide) cutW = Math.max(cutW, w);
				else if (w / r.width < h / r.height) cutW = Math.max(cutW, w);
				else cutH = Math.max(cutH, h);
			}
			return { w: cutW, h: cutH };
		};
		for (const c of controls) {
			if (ignored(c) || !seen(c)) continue;
			// A link inside a sentence is a word of it (WCAG 2.5.8's exception)
			const block = c.parentElement?.closest('p, li, td, dd');
			if (
				c.matches('a') &&
				style(c).display === 'inline' &&
				block &&
				(block.textContent ?? '').trim() !== (c.textContent ?? '').trim()
			)
				continue;
			// A target inside another (a row's box over the row) is the outer one
			const host = c.closest('[data-dc-focus]') ?? c;
			const r = host.getBoundingClientRect();
			const cut = covered(host);
			const small = Math.min(r.width - cut.w, r.height - cut.h);
			if (small < need - 0.5)
				report('K1', c, `a target under ${need}px`, {
					width: round(r.width - cut.w),
					height: round(r.height - cut.h),
					...(cut.w || cut.h ? { covered: round(Math.max(cut.w, cut.h)) } : {})
				});
		}
	}

	/** Controls of a form side by side: grouped by the line they stand on */
	/**
	 * Two controls are one row when they stand in one container side by side: the branches of their
	 * nearest common ancestor that hold them are each one field (or a control and its button), not a
	 * column of several (a form's column and a side column that overlap in height are no row)
	 */
	function oneRow(a: Element, b: Element): boolean {
		let common: Element | null = a;
		while (common && !common.contains(b)) common = common.parentElement;
		if (!common || common === a || common === b) return true;
		const branch = (el: Element) => {
			let n = el;
			while (n.parentElement && n.parentElement !== common) n = n.parentElement;
			return n;
		};
		const single = (n: Element) =>
			(n.matches('[data-dc="field"]') ? 1 : 0) + n.querySelectorAll('[data-dc="field"]').length <=
			1;
		return single(branch(a)) && single(branch(b));
	}

	function rowsOf(els: Element[]): Element[][] {
		const rows: Element[][] = [];
		for (const el of els) {
			const r = el.getBoundingClientRect();
			const row = rows.find((row) => {
				const q = row[0].getBoundingClientRect();
				return (
					q.top < r.bottom - 4 &&
					q.bottom > r.top + 4 &&
					row[0].parentElement !== null &&
					oneRow(row[0], el)
				);
			});
			if (row) row.push(el);
			else rows.push([el]);
		}
		return rows.filter((r) => r.length > 1);
	}

	if (on('K2')) {
		const controls = [
			...root.querySelectorAll(
				'input:not([type="checkbox"], [type="radio"], [type="hidden"], [type="file"], [type="range"]), select, [data-dc="button"] .dc-button__face'
			)
		].filter((c) => !ignored(c) && seen(c) && !c.closest('[data-dc="panel"] > header'));
		for (const row of rowsOf(controls)) {
			const heights = row.map((c) => c.getBoundingClientRect().height);
			const height = mode(heights);
			for (const [i, c] of row.entries())
				if (Math.abs(heights[i] - height) > 1)
					report('K2', c, 'a control of another height than the controls on its row', {
						height: round(heights[i]),
						row: round(height)
					});
			const fields = row.filter((c) => c.matches('input, select'));
			const pads = fields.map(
				(c) => parseFloat(style(c).paddingLeft) + parseFloat(style(c).borderLeftWidth)
			);
			const pad = pads.length ? mode(pads) : 0;
			for (const [i, c] of fields.entries())
				if (Math.abs(pads[i] - pad) > 1)
					report('K2', c, "a field's text starts at another inset than its neighbours'", {
						inset: round(pads[i]),
						row: round(pad)
					});
		}
		// A select's text starts where a text field's does: the text fields of its own form or
		// panel (another field, elsewhere on the page, is its own piece's: a quick search's)
		const inputs = controls.filter((c) => c.matches('input'));
		const selects = controls.filter((c) => c.matches('select'));
		const pad = (c: Element) =>
			parseFloat(style(c).paddingLeft) + parseFloat(style(c).borderLeftWidth);
		for (const s of selects) {
			const scope = s.closest('form, [data-dc="panel"]') ?? root;
			const beside = inputs.filter((i) => scope.contains(i));
			if (!beside.length) continue;
			const field = mode(beside.map(pad));
			if (Math.abs(pad(s) - field) > 1)
				report('K2', s, "a select's text starts at another inset than a text field's", {
					inset: round(pad(s)),
					field: round(field)
				});
		}
	}

	if (on('K3')) {
		const fields = [...root.querySelectorAll('[data-dc="field"]')].filter(
			(f) => !ignored(f) && seen(f)
		);
		const controlOf = (f: Element) => f.querySelector('input, select, textarea');
		const withControl = fields.filter((f) => controlOf(f) && seen(controlOf(f)!));
		for (const row of rowsOf(withControl.map((f) => controlOf(f)!))) {
			const labels = row
				.map((c) => c.closest('[data-dc="field"]')!.querySelector('label'))
				.filter((l): l is HTMLLabelElement => !!l && seen(l));
			const tops = labels.map((l) => l.getBoundingClientRect().top);
			const top = mode(tops);
			for (const [i, l] of labels.entries())
				if (Math.abs(tops[i] - top) > 1)
					report('K3', l, 'a label off the line of the labels beside it', {
						top: round(tops[i]),
						row: round(top)
					});
			const controlTops = row.map((c) => c.getBoundingClientRect().top);
			const ctop = mode(controlTops);
			for (const [i, c] of row.entries())
				if (Math.abs(controlTops[i] - ctop) > 1)
					report('K3', c, 'a control lower or higher than the controls beside it', {
						top: round(controlTops[i]),
						row: round(ctop)
					});
		}
	}

	if (on('K4')) {
		const marks = [...root.querySelectorAll('[data-dc-mark]')].filter(
			(m) => !ignored(m) && seen(m)
		);
		const sizes = marks.map((m) => {
			const r = m.getBoundingClientRect();
			return Math.max(r.width, r.height);
		});
		const size = sizes.length ? mode(sizes) : 0;
		for (const [i, m] of marks.entries())
			if (Math.abs(sizes[i] - size) > 1)
				report('K4', m, `a ${m.getAttribute('data-dc-mark')} mark of another size`, {
					size: round(sizes[i]),
					marks: round(size)
				});
	}

	return out;
}
