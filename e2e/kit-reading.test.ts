/**
 * Reading's keyboard: a table wider than its box is a Tab stop, and the arrow keys scroll it
 * (that a box with nothing to scroll is no stop is Reading.test.ts's).
 */
import { test, expect } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit#reading`;

test('a wide table is a Tab stop after the link, and the arrows scroll it', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	const box = page.getByRole('region', { name: 'Table: Tunnel, Depth, Held by, Notes' });
	await expect(box).toHaveAttribute('tabindex', '0');
	await page.getByRole('link', { name: 'a link in a line' }).focus();
	await page.keyboard.press('Tab');
	await expect(box).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});
