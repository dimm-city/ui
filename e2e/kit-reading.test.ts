/**
 * Reading's keyboard: a table wider than its box is a Tab stop, and the arrow keys scroll it
 * (that a box with nothing to scroll is no stop is Reading.test.ts's).
 */
import { test, expect } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit#reading`;

test('a wide table is a Tab stop after the link, and the arrows scroll it', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	// The specimen's table stacks on a phone while its cells carry labels (kit.test.ts): without
	// them it is the wide table that scrolls
	await page
		.locator('#reading td[data-label]')
		.evaluateAll((cells) => cells.forEach((cell) => cell.removeAttribute('data-label')));
	const box = page.getByRole('region', { name: 'Table: Tunnel, Depth, Held by, Notes' });
	await expect(box).toHaveAttribute('tabindex', '0');
	await page.getByRole('link', { name: 'a link in a line' }).focus();
	await page.keyboard.press('Tab');
	await expect(box).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test('a box that arrives after the text is drawn is a stop too', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	// The text changes: the table's box goes and a wide code block takes its place
	await page.locator('#reading [data-dc-focus="scroll"]').evaluate((old) => {
		const pre = document.createElement('pre');
		pre.textContent = 'A line of code far wider than any phone can show it in one go';
		old.replaceWith(pre);
	});
	const pre = page.locator('#reading pre');
	await expect(pre).toHaveAttribute('tabindex', '0');
	await page.getByRole('link', { name: 'a link in a line' }).focus();
	await page.keyboard.press('Tab');
	await expect(pre).toBeFocused();
});

test('a wide table written bare scrolls in its own box and is a stop', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	await page.locator('#reading [data-dc="reading"]').evaluate((reading) => {
		reading.insertAdjacentHTML(
			'beforeend',
			'<table id="bare"><tr><th>Tunnel</th><th>Depth</th><th>Held by</th><th>Notes</th></tr>' +
				'<tr><td>Sporewalk</td><td>12&nbsp;metres</td><td>Rootwardens</td><td>Lit&nbsp;by&nbsp;glowcaps</td></tr></table>'
		);
	});
	const table = page.locator('#bare');
	await expect(table).toHaveAttribute('tabindex', '0');
	const page320 = await page.evaluate(() => document.documentElement.scrollWidth);
	expect(page320).toBeLessThanOrEqual(320);
	await table.focus();
	await page.keyboard.press('ArrowRight');
	await expect.poll(() => table.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});
