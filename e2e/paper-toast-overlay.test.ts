/**
 * Toast, the Overlay scrim and the Dialog's scrim in paper (game/theme.css declares them again
 * where the theme stands), and the Caption's edge in forced colours: a paper panel under ink text
 * (4.5:1), an edge 3:1, no shadow behind the toast; the Dialog's edge 3:1 against the scrimmed page;
 * a 1px CanvasText line all round the Caption.
 */
import { test, expect, type Page } from '@playwright/test';

const URL = 'http://localhost:4319/game';

async function open(page: Page, theme?: string) {
	await page.goto(URL, { waitUntil: 'networkidle' });
	await page.evaluate((t) => {
		if (t) document.documentElement.dataset.dcTheme = t;
		return document.fonts.ready;
	}, theme);
}

const rgb = (value: string): number[] => {
	const srgb = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/.exec(value);
	if (srgb) return [1, 2, 3].map((i) => Number(srgb[i]) * 255);
	const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)/.exec(value);
	expect(m, value).not.toBeNull();
	return [Number(m![1]), Number(m![2]), Number(m![3])];
};
const lum = ([r, g, b]: number[]) => {
	const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: number[], b: number[]) => {
	const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

for (const [name, button] of [
	['status', 'Show a status'],
	['warning', 'Show a warning'],
	['error', 'Show an error']
] as const) {
	test(`paper Toast (${name}): ink on a paper panel 4.5:1, an edge 3:1, no shadow`, async ({
		page
	}) => {
		await open(page, 'paper');
		await page.getByRole('button', { name: button }).click();
		const toast = page.locator('.dcg-toast').first();
		await expect(toast).toBeVisible();
		const s = await toast.evaluate((e) => {
			const c = getComputedStyle(e);
			return {
				bg: c.backgroundColor,
				color: c.color,
				edge: c.borderTopColor,
				shadow: c.boxShadow
			};
		});
		expect(s.shadow).toBe('none');
		const surface = rgb(s.bg);
		expect(ratio(rgb(s.color), surface), 'text').toBeGreaterThanOrEqual(4.5);
		expect(ratio(rgb(s.edge), surface), 'edge').toBeGreaterThanOrEqual(3);
	});
}

test('paper Overlay: a paper scrim, not the night gradient', async ({ page }) => {
	await open(page, 'paper');
	await page.getByRole('button', { name: 'Draw the last card' }).click();
	const scrim = page.locator('.dcg-overlay__scrim').first();
	await expect(scrim).toBeVisible();
	const bg = await scrim.evaluate((e) => {
		const c = getComputedStyle(e);
		return { image: c.backgroundImage, colour: c.backgroundColor };
	});
	expect(bg.image).toBe('none');
	// the page's own paper, so the panel's ink text keeps its 4.5:1
	expect(ratio(rgb(bg.colour), [30, 29, 28])).toBeGreaterThanOrEqual(4.5);
});

test('paper Dialog: its edge is 3:1 against the page under the scrim', async ({ page }) => {
	await open(page, 'paper');
	await page.getByRole('button', { name: 'Open the rules' }).click();
	const dialog = page.getByRole('dialog', { name: 'Rules' });
	await expect(dialog).toBeVisible();
	await page.waitForTimeout(400);
	const box = (await dialog.locator('.dcg-dialog__frame').boundingBox())!;
	// the top edge at the middle of the panel, and the scrimmed page 6px above it
	const shot = await page.screenshot({
		clip: { x: box.x + box.width / 2, y: box.y - 6, width: 1, height: 10 }
	});
	const px = await page.evaluate(async (b64) => {
		const img = new Image();
		img.src = `data:image/png;base64,${b64}`;
		await img.decode();
		const c = document.createElement('canvas');
		c.width = img.width;
		c.height = img.height;
		const ctx = c.getContext('2d')!;
		ctx.drawImage(img, 0, 0);
		const d = ctx.getImageData(0, 0, 1, img.height).data;
		return [...Array(img.height).keys()].map((y) => [d[y * 4], d[y * 4 + 1], d[y * 4 + 2]]);
	}, shot.toString('base64'));
	// row 0 is the page under the scrim; row 6 is the frame's top row, its edge
	expect(ratio(px[0], px[6])).toBeGreaterThanOrEqual(3);
});

test('forced colours: the Caption keeps a 1px CanvasText line all round', async ({ browser }) => {
	const context = await browser.newContext({ forcedColors: 'active' });
	const page = await context.newPage();
	await open(page);
	await page.getByRole('button', { name: 'Show the caption' }).click();
	const caption = page.locator('.dcg-caption');
	await expect(caption).toBeVisible();
	const edge = await caption.evaluate((e) => {
		const probe = document.createElement('i');
		probe.style.color = 'CanvasText';
		document.body.append(probe);
		const canvasText = getComputedStyle(probe).color;
		probe.remove();
		const s = getComputedStyle(e);
		return {
			canvasText,
			sides: (['Top', 'Right', 'Bottom', 'Left'] as const).map((side) => ({
				width: s.getPropertyValue(`border-${side.toLowerCase()}-width`),
				style: s.getPropertyValue(`border-${side.toLowerCase()}-style`),
				color: s.getPropertyValue(`border-${side.toLowerCase()}-color`)
			}))
		};
	});
	for (const side of edge.sides) {
		expect(side).toEqual({ width: '1px', style: 'solid', color: edge.canvasText });
	}
	await context.close();
});
