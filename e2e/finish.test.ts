/**
 * The finish (docs/design.md, "The finish") on the screen kit: every specimen of /game/kit, at a
 * phone's width and a desktop's, breaks no rule finishOf measures (@dimm-city/ui/testing, the
 * helper a site runs on its own screens). Then the specimens together, for the rules that compare
 * pieces with each other (one head, one mark size).
 */
import { test, expect } from '@playwright/test';
import { describeFinish, finishOf } from '../src/lib/testing/index.ts';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit`;

for (const width of [375, 1280]) {
	test.describe(`the kit at ${width}px`, () => {
		test.use({ viewport: { width, height: 900 } });

		test('every specimen keeps the finish', async ({ page }) => {
			await page.goto(URL);
			await page.evaluate(() => document.fonts.ready);
			const ids = await page.$$eval('.kit__specimens > [id]', (els) => els.map((e) => e.id));
			expect(ids.length).toBeGreaterThan(15);
			const found: string[] = [];
			for (const id of ids) found.push(...describeFinish(await finishOf(page, { root: `#${id}` })));
			expect(found).toEqual([]);
		});

		test('the specimens together: one head, one mark size', async ({ page }) => {
			await page.goto(URL);
			await page.evaluate(() => document.fonts.ready);
			const found = await finishOf(page, { root: '.kit__specimens', rules: ['S3', 'K4'] });
			expect(describeFinish(found)).toEqual([]);
		});
	});
}

test('a row’s line and a notice’s text keep the measure in a list as wide as a screen (S7)', async ({
	page
}) => {
	await page.setViewportSize({ width: 1600, height: 900 });
	await page.goto(URL);
	await page.addStyleTag({ content: '#list, #notice { grid-column: 1 / -1 }' });
	await page.evaluate(() => document.fonts.ready);
	for (const root of ['#list', '#notice']) {
		expect(describeFinish(await finishOf(page, { root, rules: ['S7'] }))).toEqual([]);
	}
});

test('doors: one line a title and no door alone on a last row, from a phone to a wide screen (S9)', async ({
	page
}) => {
	await page.goto(URL);
	await page.addStyleTag({ content: '#doors { grid-column: 1 / -1 }' });
	for (const width of [320, 375, 480, 600, 768, 900, 1280, 1600, 1920]) {
		await page.setViewportSize({ width, height: 900 });
		await page.evaluate(() => document.fonts.ready);
		const found = describeFinish(await finishOf(page, { root: '#doors', rules: ['S9'] }));
		expect(found, `at ${width}px`).toEqual([]);
	}
});

test('tabs that filter a list keep the finish where the panel is as wide as a screen (S2, S6)', async ({
	page
}) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto(URL);
	await page.addStyleTag({ content: '#tabs-filter { grid-column: 1 / -1 }' });
	await page.evaluate(() => document.fonts.ready);
	expect(describeFinish(await finishOf(page, { root: '#tabs-filter' }))).toEqual([]);
});
