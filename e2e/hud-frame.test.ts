/**
 * Hud's frame takes its line and width from --dcg-hud-frame-line and --dcg-hud-frame-width, so a
 * screen can give the row a plain line of its own without touching the game frame's gradient.
 */
import { test, expect } from '@playwright/test';

test('the frame reads its line and width from the Hud tokens, and the row its padding', async ({
	page
}) => {
	await page.goto('http://localhost:4319/game/hud', { waitUntil: 'networkidle' });
	const hud = page.locator('.dcg-hud').first();
	await hud.evaluate((e) => {
		e.style.setProperty('--dcg-hud-frame-line', 'rgb(1, 2, 3)');
		e.style.setProperty('--dcg-hud-frame-width', '5px');
	});
	const frame = hud.locator('.dcg-hud__frame');
	const read = (name: string) =>
		frame.evaluate((e, n) => getComputedStyle(e).getPropertyValue(n).trim(), name);
	expect(await read('--aug-border-bg')).toBe('rgb(1, 2, 3)');
	expect(await read('--aug-border-all')).toBe('5px');
	expect(await hud.evaluate((e) => getComputedStyle(e).paddingTop)).toBe('5px');
});

test('by default the frame is the game frame and the Dialog border', async ({ page }) => {
	await page.goto('http://localhost:4319/game/hud', { waitUntil: 'networkidle' });
	const { line, frame, width, dialog } = await page
		.locator('.dcg-hud')
		.first()
		.evaluate((e) => {
			const f = getComputedStyle(e.querySelector('.dcg-hud__frame')!);
			const r = getComputedStyle(e);
			return {
				line: f.getPropertyValue('--aug-border-bg').trim(),
				frame: r.getPropertyValue('--dcg-frame-border').trim(),
				width: f.getPropertyValue('--aug-border-all').trim(),
				dialog: r.getPropertyValue('--dcg-dialog-border-width').trim()
			};
		});
	expect(line).toBe(frame);
	expect(width).toBe(dialog);
});

test('a game frame set below the root restyles the Hud, as it does every frame', async ({
	page
}) => {
	await page.goto('http://localhost:4319/game/hud', { waitUntil: 'networkidle' });
	const hud = page.locator('.dcg-hud').first();
	await hud.evaluate((e) => e.style.setProperty('--dcg-frame-border', 'rgb(4, 5, 6)'));
	expect(
		await hud
			.locator('.dcg-hud__frame')
			.evaluate((e) => getComputedStyle(e).getPropertyValue('--aug-border-bg').trim())
	).toBe('rgb(4, 5, 6)');
});
