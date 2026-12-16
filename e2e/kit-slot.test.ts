/**
 * Slot in Slots: a wide slot takes a whole line of the body, the others share one.
 */
import { test, expect } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit#slot`;

test('a wide slot takes a whole line of the body', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	const body = page.locator('#slot .dcg-slots--body').first();
	const [list, wide, pair] = await Promise.all([
		body.boundingBox(),
		body.locator('.dcg-slot--wide').boundingBox(),
		body.locator('[data-dc="slot"]:not(.dcg-slot--wide)').first().boundingBox()
	]);
	expect(Math.round(wide!.width)).toBe(Math.round(list!.width));
	expect(pair!.width).toBeLessThan(list!.width / 2 + 1);
});

test('a Fold that is an empty slot: dashed, sunk, a whole line of the body, and it opens', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	const fold = page.locator('[data-testid="fold-empty"]');
	const row = fold.locator('summary');
	expect(await row.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
	const body = page.locator('#slot .dcg-slots--controls').first();
	expect(Math.round((await fold.boundingBox())!.width)).toBe(
		Math.round((await body.boundingBox())!.width)
	);
	await row.click();
	await expect(fold.getByRole('combobox', { name: 'Nervous system' })).toBeVisible();
});
