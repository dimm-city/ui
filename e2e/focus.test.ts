/**
 * The link focus marks where the visitor's own colours replace the site's (design §3.4): links
 * take brackets or running-text ticks in the system Highlight, never an outline, and nothing
 * moves.
 */
import { test, expect, type Page, type Locator } from '@playwright/test';

const BASE = 'http://localhost:4319';

test.use({ forcedColors: 'active' });

/** Focus a link by keyboard, so it matches :focus-visible */
async function keyboardFocus(page: Page, link: Locator) {
	await link.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(link).toBeFocused();
}

/** The colour at a point of the page, read back from a screenshot by the browser */
async function colourAt(page: Page, x: number, y: number) {
	const shot = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
	return page.evaluate(async (b64) => {
		const img = new Image();
		img.src = `data:image/png;base64,${b64}`;
		await img.decode();
		const c = new OffscreenCanvas(1, 1).getContext('2d')!;
		c.drawImage(img, 0, 0);
		return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(',');
	}, shot.toString('base64'));
}

for (const [name, selector, corner] of [
	// A standalone link: the top-left bracket's outer corner, 7px left of and 5px above its box
	['a standalone link', 'a[href="#world"]', { dx: -7, dy: -5 }],
	// A link in running text: the top-left tick's outer corner, 4px left and 1px above its line
	['a link in running text', 'a[href="#updates"]', { dx: -4, dy: -1 }]
] as const) {
	test(`forced colours: ${name} shows Highlight marks and no outline, and nothing moves`, async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto(`${BASE}/reference/links`, { waitUntil: 'networkidle' });
		const link = page.locator(selector).first();
		const box = () =>
			link.evaluate((el) => {
				const r = el.getClientRects()[0];
				const next = document.createRange();
				next.selectNode(el.nextSibling ?? el.parentElement!.nextElementSibling!);
				const pad = parseFloat(getComputedStyle(el).paddingLeft);
				return {
					x: r.x + pad,
					y: r.y + parseFloat(getComputedStyle(el).paddingTop),
					next: next.getBoundingClientRect().x
				};
			});
		// Inside the mark's 2px line, 1px in from its outer corner, and along both arms
		const before = await box();
		const x = Math.round(before.x + corner.dx + 1);
		const y = Math.round(before.y + corner.dy + 1);
		const points = [
			[x, y],
			[x + 4, y],
			[x, y + 4]
		];
		const unfocused = await Promise.all(points.map(([px, py]) => colourAt(page, px, py)));

		await keyboardFocus(page, link);

		expect(await link.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
		expect(await box()).toEqual(before);
		// The marks are drawn there now, in the system Highlight
		for (const [k, [px, py]] of points.entries()) {
			expect(await colourAt(page, px, py)).not.toBe(unfocused[k]);
		}
		const { layers, system } = await link.evaluate((el) => {
			const probe = document.createElement('div');
			probe.style.cssText = 'forced-color-adjust:none;background-color:Highlight';
			document.body.append(probe);
			const system = getComputedStyle(probe).backgroundColor;
			probe.remove();
			const own = getComputedStyle(el).backgroundImage;
			return {
				layers: own === 'none' ? getComputedStyle(el, '::after').backgroundImage : own,
				system
			};
		});
		expect(layers).toContain(`linear-gradient(${system}`);
	});
}
