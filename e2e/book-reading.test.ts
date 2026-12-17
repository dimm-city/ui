/**
 * The plugin's HTML in a panel's Reading (/game/book#reading), as a site's screen has a record's
 * text: a skill card with a long outcome ladder and a table, an entry of the gear, a lightbox.
 * It keeps to the window with the text doubled on a phone, and keeps the finish.
 */
import { test, expect, type Page } from '@playwright/test';
import { describeFinish, finishOf } from '../src/lib/testing/index.ts';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/book`;

/** The browser's own text size, twice the usual (a reader who asks for large text) */
async function textDoubled(page: Page) {
	const devTools = await page.context().newCDPSession(page);
	await devTools.send('Page.enable');
	await devTools.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
}

for (const width of [320, 375]) {
	test(`the book in a Reading keeps to a ${width}px window with the text doubled`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await textDoubled(page);
		await page.goto(URL, { waitUntil: 'networkidle' });
		// The Reading alone: the fixtures drawn bare above it are the book page's own
		await page
			.locator('.book__fixture:not(:has(#reading))')
			.evaluateAll((sections) => sections.forEach((section) => section.remove()));
		const sideways = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(sideways, 'the page scrolls sideways').toBeLessThanOrEqual(0);
	});
}

/**
 * The words in `scope` broken letter by letter: a word wider than its line breaks, but each of its
 * lines but the last is then a good part of the column it stands in (a quarter of it or more), not
 * a few letters beside a badge or in a squeezed cell. A word broken at its own dash is whole.
 */
function wordsInLetters(scope: string) {
	const out: string[] = [];
	const walker = document.createTreeWalker(document.querySelector(scope)!, NodeFilter.SHOW_TEXT);
	for (let n = walker.nextNode(); n; n = walker.nextNode()) {
		const text = n as Text;
		const column = text.parentElement!.closest('.dcg-reading, .book__html > *');
		if (!column) continue;
		const width = column.getBoundingClientRect().width;
		for (const m of text.data.matchAll(/[^\s\-–—]+/g)) {
			const range = document.createRange();
			range.setStart(text, m.index);
			range.setEnd(text, m.index + m[0].length);
			const lines = new Map<number, number>();
			for (const r of range.getClientRects())
				if (r.width > 0)
					lines.set(Math.round(r.top), (lines.get(Math.round(r.top)) ?? 0) + r.width);
			const pieces = [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, w]) => w);
			const narrowest = Math.min(...pieces.slice(0, -1));
			if (pieces.length > 1 && narrowest < width / 4)
				out.push(
					`${m[0]}: ${pieces.length} pieces, ${Math.round(narrowest)} of ${Math.round(width)}px`
				);
		}
	}
	return out;
}

for (const width of [320, 375]) {
	test(`the whole book page keeps to a ${width}px window with the text doubled, its words whole`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await textDoubled(page);
		await page.goto(URL, { waitUntil: 'networkidle' });
		const sideways = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(sideways, 'the page scrolls sideways').toBeLessThanOrEqual(0);
		expect(await page.evaluate(wordsInLetters, '.book__screen')).toEqual([]);
		// A stat strip in a skill card stands each label over its value: the value has the width
		const strip = page.locator('#reading .dc-skill-card .dc-stat-strip').first();
		const stripWidth = (await strip.boundingBox())!.width;
		for (const cell of await strip.locator('td').all())
			expect((await cell.boundingBox())!.width).toBeGreaterThan(stripWidth * 0.9);
	});
}

for (const width of [375, 1280]) {
	test(`the book in a Reading keeps the finish at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL, { waitUntil: 'networkidle' });
		expect(describeFinish(await finishOf(page, { root: '#reading' }))).toEqual([]);
	});
}

test("a table's head in a book's sheet in a Reading keeps the sheet's colours", async ({
	page
}) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	const th = page.locator('#reading .dc-stat-strip th').first();
	const outside = page.locator('.book__html .dc-stat-strip th').first();
	const look = (el: Element) => {
		const s = getComputedStyle(el);
		return [s.color, s.backgroundColor, s.font];
	};
	expect(await th.evaluate(look)).toEqual(await outside.evaluate(look));
});

/** The contrast of the words an element's ::before draws on its own fill, as the browser paints both */
function badgeContrast(el: Element) {
	const before = getComputedStyle(el, '::before');
	const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
	const pixel = (colour: string) => {
		ctx.fillStyle = '#000';
		ctx.fillRect(0, 0, 1, 1);
		ctx.fillStyle = colour;
		ctx.fillRect(0, 0, 1, 1);
		return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
	};
	const luminance = (rgb: number[]) => {
		const [r, g, b] = rgb.map((c) => {
			const s = c / 255;
			return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const [a, b] = [luminance(pixel(before.color)), luminance(pixel(before.backgroundColor))].sort(
		(x, y) => y - x
	);
	return (a + 0.05) / (b + 0.05);
}

/** The book's sheets whose words the contrast check must reach, each a kind of its own */
const MEASURED_SHEETS = [
	'.dc-entry.dc-gear',
	'.dc-entry.dc-augment',
	'.dc-entry.dc-treasure',
	'.dc-entry.dc-vehicle',
	'.dc-entry.dc-drug',
	'.dc-entry.dc-program',
	'.dc-faction-megacorp',
	'.dc-faction-cabal',
	'.dc-faction-cult',
	'.dc-faction-enforcer',
	'.dc-faction[data-label]:not([data-faction])',
	'.dc-faction:not([data-label], [data-faction])',
	'.dc-npc-stat:not(.dc-npc-compact)',
	'.dc-npc-stat.dc-npc-compact',
	'.dc-flaws > .dc-card',
	'.dc-ideals > .dc-card',
	'.dc-dreams > .dc-card',
	'.dc-card-lightbox'
];

for (const width of [375, 1280]) {
	test(`the contrast check reaches the words of each book sheet at ${width}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL, { waitUntil: 'networkidle' });
		for (const [i, sheet] of MEASURED_SHEETS.entries()) {
			const found = page.locator(`.book__html ${sheet}`).first();
			await expect(found, sheet).toHaveCount(1);
			await found.evaluate((el, id) => (el.id = id), `measured-${i}`);
			const root = `#measured-${i}`;
			// The words keep 4.5:1 (3:1 large) on the sheet's own surface
			expect(describeFinish(await finishOf(page, { root, rules: ['C4'] })), sheet).toEqual([]);
			// Each line of words is measured: with the words drawn in the sheet's own fill, every one
			// of them is reported
			const words = await found.evaluate((el) =>
				[...el.querySelectorAll('*')]
					.filter(
						(e) =>
							[...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) &&
							e.checkVisibility({ visibilityProperty: true }) &&
							e.getBoundingClientRect().width > 1
					)
					.map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 32))
			);
			const style = await page.addStyleTag({
				content: `${root}, ${root} * { color: transparent !important }`
			});
			const reported = describeFinish(await finishOf(page, { root, rules: ['C4'] })).join('\n');
			await style.evaluate((el) => (el as Element).remove());
			for (const w of words) expect(reported, `${sheet}: "${w}" is measured`).toContain(`"${w}"`);
			// An entry's kind badge is its stylesheet's words (::before), which no text node holds
			if (sheet.startsWith('.dc-entry'))
				expect(await found.evaluate(badgeContrast), `${sheet}'s badge`).toBeGreaterThanOrEqual(4.5);
		}
	});
}

test("a lightbox's lit number carries no tracking, and its name wraps in its plate", async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await textDoubled(page);
	await page.goto(URL, { waitUntil: 'networkidle' });
	const plate = page.locator('.book__html .dc-card-heading', { hasText: 'Unfaltering' });
	const inPlate = await plate.evaluate((el) => {
		const box = el.getBoundingClientRect();
		const range = document.createRange();
		range.selectNodeContents(el);
		return [...range.getClientRects()].every((r) => r.right <= box.right + 0.5);
	});
	expect(inPlate, 'the name stays in its plate').toBe(true);
	const value = page
		.locator('.book__html .dc-card-heading', { hasText: 'Body Tax' })
		.locator('.dc-lit-value');
	expect(await value.evaluate((el) => getComputedStyle(el).letterSpacing)).toMatch(
		/^(0px|normal)$/
	);
});

for (const width of [375, 1280]) {
	test(`a lightbox titled "Body Tax: 2" keeps the finish at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL, { waitUntil: 'networkidle' });
		await page
			.locator('.book__html .dc-card-lightbox')
			.filter({ has: page.locator('.dc-card-heading', { hasText: 'Body Tax' }) })
			.evaluate((el) => (el.id = 'body-tax'));
		expect(describeFinish(await finishOf(page, { root: '#body-tax' }))).toEqual([]);
	});

	test(`a wide Reading gives its cards the width and its text the measure at ${width}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL, { waitUntil: 'networkidle' });
		const sizes = await page.locator('#wide [data-dc="reading"]').evaluate((reading) => {
			const probe = document.createElement('div');
			probe.style.maxInlineSize = 'none';
			probe.style.inlineSize = 'var(--dc-measure)';
			reading.append(probe);
			const measure = probe.getBoundingClientRect().width;
			probe.style.inlineSize = 'var(--dcg-reading-card-max)';
			const cardMax = probe.getBoundingClientRect().width;
			probe.remove();
			const width = (sel: string) =>
				[...reading.querySelectorAll(`:scope > ${sel}`)].map(
					(el) => el.getBoundingClientRect().width
				);
			return {
				measure,
				cardMax,
				reading: reading.getBoundingClientRect().width,
				cards: width('.dc-entry'),
				text: width('.dc-field')
			};
		});
		expect(sizes.cards.length).toBeGreaterThan(0);
		for (const card of sizes.cards)
			expect(card).toBeCloseTo(Math.min(sizes.reading, sizes.cardMax), 0);
		for (const text of sizes.text) expect(text).toBeLessThanOrEqual(sizes.measure + 0.5);
		if (width === 1280) expect(sizes.cards[0]).toBeGreaterThan(sizes.measure);
		expect(describeFinish(await finishOf(page, { root: '#wide' }))).toEqual([]);
	});
}
