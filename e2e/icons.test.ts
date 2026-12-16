/**
 * The icons on /reference/icons: the whole set is drawn; an icon takes its text's colour and
 * size; one with a label is an image of that name and one without is hidden; axe in each look;
 * nothing overflows at 320px.
 */
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGE = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/reference/icons`;

test('every icon of the set is drawn under its name', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const tiles = page.getByTestId('icon');
	await expect(tiles).toHaveCount(11);
	for (const tile of await tiles.all()) {
		const box = await tile.locator('svg').boundingBox();
		expect(box?.width).toBe(32);
		expect(box?.height).toBe(32);
	}
});

test('an icon takes the colour and the size of its text', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	for (const line of await page.getByTestId('in-text').locator('p').all()) {
		const read = await line.evaluate((p) => {
			const svg = p.querySelector('svg')!;
			const text = getComputedStyle(svg.parentElement!);
			return {
				stroke: getComputedStyle(svg).stroke,
				colour: text.color,
				width: svg.getBoundingClientRect().width,
				size: parseFloat(text.fontSize)
			};
		});
		expect(read.stroke).toBe(read.colour);
		expect(read.width).toBeCloseTo(read.size, 1);
	}
});

test('an icon with a label is an image of that name; one without is hidden', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const named = page.getByTestId('named');
	await expect(named.getByRole('img', { name: 'Saved' })).toHaveCount(1);
	await expect(named.locator('svg[aria-hidden="true"]')).toHaveCount(1);
});

for (const look of ['system', 'paper', 'neon', 'brand']) {
	test(`axe finds nothing in ${look}`, async ({ page }) => {
		await page.goto(`${PAGE}?theme=${look}`, { waitUntil: 'networkidle' });
		const found = await new AxeBuilder({ page }).include('main').analyze();
		expect(found.violations.map((v) => v.id)).toEqual([]);
	});
}

test('nothing overflows at 320px', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const over = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(over).toBeLessThanOrEqual(0);
});
