/**
 * The link focus marks where the visitor's own colours replace the site's (design §3.4): links
 * take brackets or running-text ticks in the system Highlight, never an outline, and nothing
 * moves.
 */
import { test, expect, type Page, type Locator } from '@playwright/test';

const BASE = 'http://localhost:4319';

test.use({ forcedColors: 'active' });

/** Focus a link by keyboard, so it matches :focus-visible */
async function keyboardFocus(page: Page, link: Locator) {
	await link.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(link).toBeFocused();
}

/** Where a link's text starts (inside any focus border or padding) and where the next thing
 *  after it starts: equal before and after focus means nothing moved */
function layout(link: Locator) {
	return link.evaluate((el) => {
		const r = el.getClientRects()[0];
		const cs = getComputedStyle(el);
		const next = document.createRange();
		next.selectNode(el.nextSibling ?? el.parentElement!.nextElementSibling!);
		const text = document.createRange();
		text.selectNodeContents(el);
		const t = text.getClientRects()[0];
		return {
			x: r.x + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft),
			y: r.y + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop),
			textX: t.x,
			textY: t.y,
			next: next.getBoundingClientRect().x,
			nextY: next.getBoundingClientRect().y
		};
	});
}

/** The colour at a point of the page, read back from a screenshot by the browser */
async function colourAt(page: Page, x: number, y: number) {
	const shot = await page.screenshot({
		clip: { x, y, width: 1, height: 1 },
		animations: 'disabled'
	});
	return page.evaluate(async (b64) => {
		const img = new Image();
		img.src = `data:image/png;base64,${b64}`;
		await img.decode();
		const c = new OffscreenCanvas(1, 1).getContext('2d')!;
		c.drawImage(img, 0, 0);
		return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(',');
	}, shot.toString('base64'));
}

for (const [name, selector, corner] of [
	// A standalone link: the top-left bracket's outer corner, 7px left of and 5px above its box
	['a standalone link', 'a[href="#world"]', { dx: -7, dy: -5 }],
	// A link in running text: the top-left tick's outer corner, 4px left and 1px above its line
	['a link in running text', 'a[href="#updates"]', { dx: -4, dy: -1 }]
] as const) {
	test(`forced colours: ${name} shows Highlight marks and no outline, and nothing moves`, async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(`${BASE}/reference/links`, { waitUntil: 'networkidle' });
		const link = page.locator(selector).first();
		const box = () => layout(link);
		// Inside the mark's 2px line, 1px in from its outer corner, and along both arms
		const before = await box();
		// The mark's outer corner, from the link's outer edge
		const pad = await link.evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
		const x = Math.round(before.x - pad + corner.dx + 1);
		const y = Math.round(before.y + corner.dy + 1);
		const points = [
			[x, y],
			[x + 4, y],
			[x, y + 4]
		];
		const unfocused = await Promise.all(points.map(([px, py]) => colourAt(page, px, py)));

		await keyboardFocus(page, link);

		expect(await link.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
		expect(await box()).toEqual(before);
		// The marks are drawn there now, in the system Highlight
		for (const [k, [px, py]] of points.entries()) {
			expect(await colourAt(page, px, py)).not.toBe(unfocused[k]);
		}
		const { layers, system } = await link.evaluate((el) => {
			const probe = document.createElement('div');
			probe.style.cssText = 'forced-color-adjust:none;background-color:Highlight';
			document.body.append(probe);
			const system = getComputedStyle(probe).backgroundColor;
			probe.remove();
			const own = getComputedStyle(el).backgroundImage;
			return {
				layers: own === 'none' ? getComputedStyle(el, '::after').backgroundImage : own,
				system
			};
		});
		expect(layers).toContain(`linear-gradient(${system}`);
	});
}

test('forced colours: a linked Card still opens from anywhere on it after keyboard focus', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 900 });
	await page.goto(`${BASE}/reference/containers`, { waitUntil: 'networkidle' });
	const link = page.locator('a[href="/faq"]').first();
	await keyboardFocus(page, link);
	const r = await link.evaluate((el) => {
		const { x, y, width, height } = el.closest('article')!.getBoundingClientRect();
		return { x, y, width, height };
	});
	// Away from the title: 12px in from the card's bottom-right corner
	await page.mouse.click(r.x + r.width - 12, r.y + r.height - 12);
	await expect(page).toHaveURL(/\/faq$/);
});

test('forced colours: links that pad, wrap or carry their own ::after keep their layout', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 900 });
	await page.goto(`${BASE}/reference/links`, { waitUntil: 'networkidle' });
	await page.evaluate(() => {
		const host = document.createElement('section');
		host.innerHTML = `
			<style>
				.fx-btn { display: inline-block; padding: 8px 16px; margin: 0; }
				.fx-ext::after { content: '\\2197'; padding-left: 4px; }
			</style>
			<p>Read on, then <a class="fx-btn" id="fx-btn" href="#btn">Get the book</a> and come back.</p>
			<div>Some words first, then <a id="fx-wrap" data-dc-focus="text" href="#wrap">the late
				pledge schedule and the shipping notes</a> to close.</div>
			<div><a class="fx-ext" id="fx-ext" data-dc-focus="text" href="#ext">Shop</a> after.</div>`;
		document.querySelector('main')!.prepend(host);
	});
	for (const id of ['fx-btn', 'fx-wrap', 'fx-ext']) {
		const link = page.locator(`#${id}`);
		const before = await layout(link);
		const after0 = await link.evaluate((el) => getComputedStyle(el, '::after').content);
		await keyboardFocus(page, link);
		expect(await layout(link), id).toEqual(before);
		expect(await link.evaluate((el) => getComputedStyle(el).outlineStyle), id).toBe('none');
		expect(await link.evaluate((el) => getComputedStyle(el).backgroundImage), id).toContain(
			'linear-gradient'
		);
		// A link's own ::after (the icon) stays
		expect(await link.evaluate((el) => getComputedStyle(el, '::after').content), id).toBe(after0);
	}
	// The padded link keeps its own padding
	expect(await page.locator('#fx-btn').evaluate((el) => getComputedStyle(el).paddingLeft)).toBe(
		'16px'
	);
});

/** A system colour as the page computes it */
function systemColour(page: Page, name: string) {
	return page.evaluate((n) => {
		const probe = document.createElement('div');
		probe.style.cssText = `forced-color-adjust:none;color:${n}`;
		document.body.append(probe);
		const value = getComputedStyle(probe).color;
		probe.remove();
		return value;
	}, name);
}

/** Puts test links at the top of the links reference page */
async function addLinks(page: Page, html: string) {
	await page.setViewportSize({ width: 375, height: 900 });
	await page.goto(`${BASE}/reference/links`, { waitUntil: 'networkidle' });
	await page.evaluate((markup) => {
		const host = document.createElement('section');
		host.innerHTML = markup;
		document.querySelector('main')!.prepend(host);
	}, html);
}

test.describe('in a dark forced theme', () => {
	test.use({ colorScheme: 'dark' });

	test('a link whose own colour or background outranks focus.css still reads (LinkText on Canvas) and keeps its ticks', async ({
		page
	}) => {
		await addLinks(
			page,
			`<style>
				.fx-cta { display: inline-block; padding: 8px 16px; background: #ffd700; color: #000 !important; }
				/* An id outranks focus.css's tick and colour rules */
				#fx-cta2 { background: #ffd700; color: #111; }
			</style>
			<p>Read on, then <a class="fx-cta" id="fx-cta" href="#cta">Get the book</a> now.</p>
			<p>Or <a class="fx-cta2" id="fx-cta2" href="#cta2">this one</a> now.</p>`
		);
		const linkText = await systemColour(page, 'LinkText');
		const canvas = await systemColour(page, 'Canvas');
		for (const id of ['fx-cta', 'fx-cta2']) {
			const link = page.locator(`#${id}`);
			const before = await layout(link);
			await keyboardFocus(page, link);
			const { color, fill } = await link.evaluate((el) => ({
				color: getComputedStyle(el).color,
				fill: getComputedStyle(el).backgroundColor
			}));
			expect(color, id).toBe(linkText);
			expect(fill, id).toBe(canvas);
			// The four tick layers survive the app's own background shorthand
			const layers = await link.evaluate((el) => getComputedStyle(el).backgroundImage);
			expect(layers.match(/linear-gradient/g), id).toHaveLength(4);
			expect(await layout(link), id).toEqual(before);
		}
	});

	test('a current-page link in running text keeps its Highlight fill, with its ticks outside it', async ({
		page
	}) => {
		await addLinks(
			page,
			`<style>
				[aria-current='page'] { forced-color-adjust: none; background-color: Highlight; color: HighlightText; }
			</style>
			<p>Pages: <a href="#p1">1</a> <a id="fx-cur" aria-current="page" href="#p2">2</a> <a href="#p3">3</a></p>`
		);
		const link = page.locator('#fx-cur');
		const highlightText = await systemColour(page, 'HighlightText');
		const highlight = await systemColour(page, 'Highlight');
		const before = await layout(link);
		await keyboardFocus(page, link);
		const style = await link.evaluate((el) => {
			const cs = getComputedStyle(el);
			return { color: cs.color, fill: cs.backgroundColor, clip: cs.backgroundClip };
		});
		expect(style.color).toBe(highlightText);
		expect(style.fill).toBe(highlight);
		// The fill stays inside the padding box; the ticks sit in the border round it
		expect(style.clip.split(', ').at(-1)).toBe('padding-box');
		expect(await layout(link)).toEqual(before);
	});

	test('a link inside a block the app fills as selected (Highlight) reads LinkText on Canvas while focused', async ({
		page
	}) => {
		await addLinks(
			page,
			`<div style="forced-color-adjust: none; background: Highlight; color: HighlightText">
				<p>A selected row, with <a id="fx-insel" href="#insel">its link</a> inside.</p>
			</div>`
		);
		const link = page.locator('#fx-insel');
		const linkText = await systemColour(page, 'LinkText');
		const canvas = await systemColour(page, 'Canvas');
		const before = await layout(link);
		await keyboardFocus(page, link);
		const style = await link.evaluate((el) => {
			const cs = getComputedStyle(el);
			return { color: cs.color, fill: cs.backgroundColor };
		});
		expect(style.color).toBe(linkText);
		expect(style.fill).toBe(canvas);
		expect(await layout(link)).toEqual(before);
	});

	test('a current-page link without its own state colours takes HighlightText on Highlight while focused', async ({
		page
	}) => {
		await addLinks(
			page,
			`<style>[aria-current='page'] { font-weight: 700; }</style>
			<p>Pages: <a href="#p1">1</a> <a id="fx-curplain" aria-current="page" href="#p2">2</a> <a href="#p3">3</a></p>`
		);
		const link = page.locator('#fx-curplain');
		const highlightText = await systemColour(page, 'HighlightText');
		const highlight = await systemColour(page, 'Highlight');
		const before = await layout(link);
		await keyboardFocus(page, link);
		const style = await link.evaluate((el) => {
			const cs = getComputedStyle(el);
			return { color: cs.color, fill: cs.backgroundColor, layers: cs.backgroundImage };
		});
		expect(style.color).toBe(highlightText);
		expect(style.fill).toBe(highlight);
		expect(style.layers.match(/linear-gradient/g)).toHaveLength(4);
		expect(await layout(link)).toEqual(before);
	});
});

for (const forced of ['active', 'none'] as const) {
	test.describe(`forced colours ${forced}`, () => {
		test.use({ forcedColors: forced });

		test('a standalone icon link with its icon on ::before keeps its brackets and its icon', async ({
			page
		}) => {
			await addLinks(
				page,
				`<style>.fx-before::before { content: '\\\\2197'; padding-right: 4px; }</style>
				<div><a class="fx-before" id="fx-before" href="#shop">Shop</a> after.</div>`
			);
			const link = page.locator('#fx-before');
			const before = await layout(link);
			const icon = await link.evaluate((el) => getComputedStyle(el, '::before').content);
			await keyboardFocus(page, link);
			expect(await layout(link)).toEqual(before);
			expect(await link.evaluate((el) => getComputedStyle(el, '::before').content)).toBe(icon);
			const marks = await link.evaluate((el) => ({
				image: getComputedStyle(el).borderImageSource,
				after: getComputedStyle(el, '::after').backgroundImage,
				outline: getComputedStyle(el).outlineStyle
			}));
			expect(marks.outline).toBe('none');
			if (forced === 'active') {
				// The four brackets: eight layers on ::after
				expect(marks.after.match(/linear-gradient/g)).toHaveLength(8);
			} else {
				// The standalone brackets image (four corners), not the running-text ticks
				expect(marks.image).toContain('M28.5 15.5V28.5H15.5M14.5 28.5H1.5V15.5');
			}
		});
	});
}

/** Every demo page: the library's own pages and components as an app shows them */
const DEMO_PAGES = [
	'/',
	'/reference/actions',
	'/reference/containers',
	'/reference/links',
	'/game',
	'/game/static',
	'/game/error',
	'/game/play'
];

test.describe('standalone links', () => {
	test.use({ forcedColors: 'none' });

	test("no library or demo standalone link carries an ::after of its own (focus.css's brackets need it)", async ({
		page
	}) => {
		const found: string[] = [];
		let checked = 0;
		for (const path of DEMO_PAGES) {
			await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
			const { standalone, own } = await page.evaluate(() => {
				const links = [...document.querySelectorAll('a[href], [role="link"]')].filter(
					(el) =>
						!el.matches(
							'[data-dc-focus], [data-dc-focus="within"] *, :is(p, blockquote, figcaption, caption, dd, td) *'
						)
				);
				return {
					standalone: links.length,
					own: links
						.filter((el) => getComputedStyle(el, '::after').content !== 'none')
						.map((el) => el.outerHTML.slice(0, 80))
				};
			});
			checked += standalone;
			found.push(...own.map((html) => `${path}: ${html}`));
		}
		expect(checked).toBeGreaterThan(10);
		expect(found).toEqual([]);
	});
});

/** WCAG contrast of two computed rgb() colours */
function contrast(a: string, b: string) {
	const lum = (c: string) => {
		const [r, g, b] = c
			.match(/\d+(\.\d+)?/g)!
			.slice(0, 3)
			.map((v) => {
				const s = Number(v) / 255;
				return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
			});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

for (const scheme of ['light', 'dark'] as const) {
	test.describe(`in a ${scheme} forced theme, inside a selected block`, () => {
		test.use({ colorScheme: scheme });

		test("a focused link draws its marks in HighlightText, which reads on the block's Highlight fill (3:1 or better)", async ({
			page
		}) => {
			await addLinks(
				page,
				`<style>.fx-sel { forced-color-adjust: none; background: Highlight; color: HighlightText; padding: 12px; }</style>
				<div class="fx-sel" aria-selected="true">
					<p>A selected row, with <a id="fx-seltext" href="#seltext">its link</a> inside.</p>
					<div><a id="fx-selalone" href="#selalone">A standalone link</a></div>
				</div>`
			);
			const highlight = await systemColour(page, 'Highlight');
			const onFill = await systemColour(page, 'HighlightText');
			// Running text: the four tick layers
			const text = page.locator('#fx-seltext');
			await keyboardFocus(page, text);
			const ticks = await text.evaluate((el) => getComputedStyle(el).backgroundImage);
			const tickColours = [...ticks.matchAll(/linear-gradient\((rgba?\([^)]+\))/g)].map(
				(m) => m[1]
			);
			expect(tickColours).toHaveLength(4);
			for (const c of tickColours) {
				expect(c).toBe(onFill);
				expect(contrast(c, highlight)).toBeGreaterThanOrEqual(3);
			}
			// A standalone link: the brackets on its ::after
			const alone = page.locator('#fx-selalone');
			await keyboardFocus(page, alone);
			const brackets = await alone.evaluate(
				(el) => getComputedStyle(el, '::after').backgroundImage
			);
			const bracketColours = [...brackets.matchAll(/linear-gradient\((rgba?\([^)]+\))/g)].map(
				(m) => m[1]
			);
			expect(bracketColours).toHaveLength(8);
			for (const c of bracketColours) expect(c).toBe(onFill);
		});
	});
}
