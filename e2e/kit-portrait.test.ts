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

for (const width of [1440, 320]) {
	for (const id of ['whole-upright', 'whole-wide', 'whole-tall', 'whole-banner']) {
		test(`${id} at ${width}px: the whole picture, at its own shape, inside its box and the panel`, async ({
			page
		}) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto(URL, { waitUntil: 'networkidle' });
			const box = page.getByTestId(id);
			await expect(box.locator('img')).toHaveJSProperty('complete', true);
			const report = await box.evaluate((span) => {
				const img = span.querySelector('img')!;
				const outer = span.getBoundingClientRect();
				const inner = img.getBoundingClientRect();
				const room = span.parentElement!.getBoundingClientRect();
				const max =
					parseFloat(getComputedStyle(span).getPropertyValue('--dcg-portrait-whole-max')) *
					parseFloat(getComputedStyle(document.documentElement).fontSize);
				return {
					// Drawn at its own shape: its natural ratio, within a pixel
					shape: Math.abs(inner.width - (inner.height * img.naturalWidth) / img.naturalHeight) <= 1,
					// Inside its box, and the box no wider than its place
					inside: [
						inner.left - (outer.left + span.clientLeft),
						inner.top - (outer.top + span.clientTop),
						inner.width - span.clientWidth,
						inner.height - span.clientHeight
					].every((d) => Math.abs(d) <= 0.5),
					room: outer.right <= room.right + 0.5,
					low: inner.height <= max + 0.5
				};
			});
			expect(report).toEqual({ shape: true, inside: true, room: true, low: true });
		});
	}
}
