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
