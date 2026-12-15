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
