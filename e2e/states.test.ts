/**
 * C6, the states: every piece a pointer presses is hovered and pressed on the kit page, and each
 * draws one hover, one press, with the state duration and none under reduced motion.
 */
import { test, expect } from '@playwright/test';
import { describeFinish, statesOf } from '../src/lib/testing/index.ts';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit`;

test('hover and press are drawn one way across the pieces', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto(URL);
	await page.evaluate(() => document.fonts.ready);
	expect(describeFinish(await statesOf(page, { root: '.kit__specimens' }))).toEqual([]);
});
