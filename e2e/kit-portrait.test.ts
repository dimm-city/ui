/**
 * Portrait in a browser: a picture that is not square (a character's is 3:4) fills the square and
 * is cut to it, at a row's size and a Plate's; the box holds nothing larger than itself.
 */
import { test, expect } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit#portrait`;

for (const id of ['portrait-upright', 'portrait-wide', 'plate-upright', 'plate-wide']) {
	test(`${id}: the picture is the square, and the box holds no more than itself`, async ({
		page
	}) => {
		await page.goto(URL, { waitUntil: 'networkidle' });
		const box = page.getByTestId(id);
		await expect(box.locator('img')).toHaveJSProperty('complete', true);
		const report = await box.evaluate((span) => {
			const img = span.querySelector('img')!;
			const outer = span.getBoundingClientRect();
			const inner = img.getBoundingClientRect();
			return {
				fits: span.scrollHeight === span.clientHeight && span.scrollWidth === span.clientWidth,
				square: Math.abs(inner.width - inner.height) <= 0.5,
				inside: [
					inner.left - (outer.left + span.clientLeft),
					inner.top - (outer.top + span.clientTop),
					inner.width - span.clientWidth,
					inner.height - span.clientHeight
				].every((d) => Math.abs(d) <= 0.5),
				fit: getComputedStyle(img).objectFit
			};
		});
		expect(report).toEqual({ fits: true, square: true, inside: true, fit: 'cover' });
	});
}
