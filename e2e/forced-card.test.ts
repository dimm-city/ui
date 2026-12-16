/**
 * Card in forced colours (design §3.4): the fill is taken away, so a line all round keeps the
 * card a box, and nothing moves. Each check runs in a fresh context with no full-page
 * screenshot before it, so the page is painted truly forced.
 */
import { test, expect, type Page } from '@playwright/test';

const BASE = 'http://localhost:4319';

/** The colour at a point of the page, read back from a screenshot by the browser */
async function colourAt(page: Page, x: number, y: number) {
	const shot = await page.screenshot({
		clip: { x, y, width: 1, height: 1 },
		animations: 'disabled'
	});
	return page.evaluate(async (b64) => {
		const img = new Image();
		img.src = `data:image/png;base64,${b64}`;
		await img.decode();
		const c = new OffscreenCanvas(1, 1).getContext('2d')!;
		c.drawImage(img, 0, 0);
		return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(',');
	}, shot.toString('base64'));
}

/** A system colour as the page paints it */
async function system(page: Page, name: string) {
	return page.evaluate((n) => {
		const probe = document.createElement('div');
		probe.style.cssText = `forced-color-adjust:none;color:${n}`;
		document.body.append(probe);
		const [r, g, b] = getComputedStyle(probe).color.match(/\d+/g)!.map(Number);
		probe.remove();
		return `${r},${g},${b}`;
	}, name);
}

for (const colorScheme of ['light', 'dark'] as const) {
	test.describe(`forced colours, ${colorScheme}`, () => {
		test.use({ forcedColors: 'active', colorScheme });

		test('a Card draws a CanvasText line on all four sides, inside its box', async ({ page }) => {
			await page.goto(`${BASE}/reference/containers`);
			const card = page.locator('.card').first();
			await card.scrollIntoViewIfNeeded();
			const box = (await card.boundingBox())!;
			const line = await system(page, 'CanvasText');
			const midX = Math.round(box.x + box.width / 2);
			const midY = Math.round(box.y + box.height / 2);
			const edges = {
				top: await colourAt(page, midX, Math.ceil(box.y)),
				right: await colourAt(page, Math.ceil(box.x + box.width) - 1, midY),
				bottom: await colourAt(page, midX, Math.ceil(box.y + box.height) - 1),
				left: await colourAt(page, Math.ceil(box.x), midY)
			};
			expect(edges).toEqual({ top: line, right: line, bottom: line, left: line });
		});

		test('the line moves nothing: the card and its contents keep their place', async ({
			browser
		}) => {
			const place = async (forcedColors: 'active' | 'none') => {
				const context = await browser.newContext({ forcedColors, colorScheme });
				const page = await context.newPage();
				await page.goto(`${BASE}/reference/containers`);
				const rects = await page
					.locator('.card')
					.first()
					.evaluate((el) =>
						[el, ...el.querySelectorAll('*')].map((n) => {
							const r = n.getBoundingClientRect();
							return [r.x, r.y, r.width, r.height].join(' ');
						})
					);
				await context.close();
				return rects;
			};
			expect(await place('active')).toEqual(await place('none'));
		});
	});
}
