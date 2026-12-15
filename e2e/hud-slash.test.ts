/**
 * The Hud's slash: the ink between "/" and the maximum is the same whatever the maximum's digits
 * ("6/10" beside "14/20": the LED face's "1" has a wide side bearing, so the maximum is in the
 * mono face, whose digits have the same). Measured on the ink the font draws, not the boxes.
 */
import { test, expect } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit`;

for (const width of [375, 1280]) {
	test(`the slash has one gap before every maximum at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		await page.evaluate(() => document.fonts.ready);
		const gaps = await page.evaluate(() => {
			const ctx = document.createElement('canvas').getContext('2d')!;
			const inkGap = (slash: Element, max: Element) => {
				const font = (el: Element) => {
					const s = getComputedStyle(el);
					return `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
				};
				ctx.font = font(slash);
				const sm = ctx.measureText(slash.textContent!.trim());
				// the room after the slash's ink, inside its own box
				const right = sm.width - sm.actualBoundingBoxRight;
				ctx.font = font(max);
				const text = max.textContent!.trim();
				const mm = ctx.measureText(text);
				const left = -mm.actualBoundingBoxLeft;
				const between = max.getBoundingClientRect().left - slash.getBoundingClientRect().right;
				return right + between + left;
			};
			return [...document.querySelectorAll('.dcg-hud-cell__slash')].map((slash) => {
				const max = slash.nextElementSibling!;
				return { max: max.textContent!.trim(), gap: inkGap(slash, max) };
			});
		});
		expect(gaps.length).toBeGreaterThan(2);
		const values = gaps.map((g) => g.gap);
		expect(Math.max(...values) - Math.min(...values), JSON.stringify(gaps)).toBeLessThanOrEqual(1);
	});
}
