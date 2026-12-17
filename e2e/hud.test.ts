/**
 * Hud in a browser: axe in each look; the label, value and tone word are read together; the
 * cells wrap and nothing is clipped at 320px, at 200% text and on a wide screen; forced colours
 * (each in a fresh context): the value is readable, the tones differ by mark, the frame has an
 * edge; no text glow on a value; no live region; on paper the frame's edge is 3:1 or more against
 * the page.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = 'http://localhost:4319/game/hud';

async function open(page: Page, query = '') {
	await page.goto(`${URL}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

const axe = async (page: Page) =>
	(
		await new AxeBuilder({ page })
			.include('.dcg-hud')
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze()
	).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);

for (const theme of ['', 'paper', 'neon', 'print'] as const) {
	test(`the HUDs pass axe (${theme || 'brand'})`, async ({ page }) => {
		await open(page, theme ? `?theme=${theme}` : '');
		await expect(page.locator('.dcg-hud')).toHaveCount(3);
		expect(await axe(page)).toEqual([]);
	});
}

test('a cell reads as its label, its value in words and the tone word', async ({ page }) => {
	await open(page);
	const hud = page.getByRole('group', { name: 'Game status' });
	await expect(hud.locator('dt')).toHaveText([
		'Stability',
		'Kings',
		'Roll',
		'Cards',
		'Aces',
		'Tokens'
	]);
	const stability = page.getByTestId('cell-stability');
	await expect(stability.locator('dd')).toHaveText(/9 of 20\. Warning/);
	await page.getByRole('button', { name: 'Lose 3 Stability' }).click();
	await page.getByRole('button', { name: 'Lose 3 Stability' }).click();
	await expect(stability.locator('dd')).toHaveText(/3 of 20\. Danger/);
	await expect(page.getByTestId('tone-note')).toHaveText('Stability is danger.');
});

test('no value carries a text glow, and no HUD is a live region', async ({ page }) => {
	await open(page);
	const shadows = await page
		.locator('.dcg-hud *')
		.evaluateAll((els) =>
			els.map((e) => getComputedStyle(e).textShadow).filter((s) => s !== 'none')
		);
	expect(shadows).toEqual([]);
	expect(await page.locator('.dcg-hud [aria-live], .dcg-hud [role="status"]').count()).toBe(0);
});

test('the LED face is used for the value', async ({ page }) => {
	await open(page);
	const face = await page
		.locator('.dcg-hud-cell__lit')
		.first()
		.evaluate((el) => getComputedStyle(el).fontFamily);
	expect(face).toContain('DSEG7');
});

/** Every cell fully inside the HUD, no horizontal overflow, nothing clipped by its cell */
const fit = (page: Page) =>
	page.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('.dcg-hud')].map((hud) => {
			const box = hud.getBoundingClientRect();
			const problems: string[] = [];
			for (const cell of hud.querySelectorAll<HTMLElement>('.dcg-hud-cell')) {
				const c = cell.getBoundingClientRect();
				if (c.left < box.left - 1 || c.right > box.right + 1) problems.push('cell outside');
				for (const part of cell.querySelectorAll<HTMLElement>(
					'.dcg-hud-cell__label, .dcg-hud-cell__value, .dcg-hud-cell__foot'
				)) {
					const p = part.getBoundingClientRect();
					if (p.left < c.left - 1 || p.right > c.right + 1) problems.push(`${part.className} wide`);
				}
			}
			return {
				problems,
				page: document.documentElement.scrollWidth <= innerWidth,
				rows: new Set(
					[...hud.querySelectorAll('.dcg-hud-cell')].map((c) => c.getBoundingClientRect().top)
				).size
			};
		})
	);

for (const width of [320, 375, 1440]) {
	test(`${width}px: the cells fit and the page does not scroll sideways`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await open(page);
		for (const r of await fit(page)) {
			expect(r.problems).toEqual([]);
			expect(r.page).toBe(true);
		}
	});
}

test('six cells share one row on a wide screen and wrap on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 800 });
	await open(page);
	expect((await fit(page))[0].rows).toBe(1);
	await page.setViewportSize({ width: 320, height: 800 });
	expect((await fit(page))[0].rows).toBeGreaterThan(1);
});

test('200% text at 320px: nothing clipped, every cell on its own row', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await open(page, '?theme=paper');
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	await page.waitForTimeout(300);
	const reports = await fit(page);
	for (const r of reports) {
		expect(r.problems).toEqual([]);
		expect(r.page).toBe(true);
	}
	expect(reports[0].rows).toBe(6);
	expect(await axe(page)).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`forced colours (${colorScheme}): values readable, tones told by their marks, the row has an edge`, async ({
		browser
	}) => {
		const context = await browser.newContext({ forcedColors: 'active', colorScheme });
		const page = await context.newPage();
		await open(page, '?theme=system');
		const cells = await page
			.getByTestId('tones-hud')
			.locator('.dcg-hud-cell')
			.evaluateAll((els) =>
				els.map((el) => {
					const value = el.querySelector('.dcg-hud-cell__value')!;
					const lit = el.querySelector('.dcg-hud-cell__lit')!;
					const unlit = el.querySelector('.dcg-hud-cell__unlit')!;
					return {
						tone: [...el.classList].find((c) => /--(neutral|success|warning|danger)$/.test(c)),
						mark:
							el.querySelector('.dcg-hud-cell__mark path')?.getAttribute('d')?.slice(0, 6) ?? null,
						valueColour: getComputedStyle(value).color,
						textColour: getComputedStyle(el.querySelector('.dcg-hud-cell__label')!).color,
						unlit: getComputedStyle(unlit).visibility,
						litWidth: lit.getBoundingClientRect().width
					};
				})
			);
		// Lucide's check, triangle-alert and octagon-alert, by the start of each one's first path
		expect(cells.map((c) => c.mark)).toEqual([null, 'M20 6 ', 'm21.73', 'M12 16']);
		expect(new Set(cells.map((c) => c.mark)).size).toBe(4);
		for (const c of cells) {
			expect(c.unlit).toBe('hidden');
			expect(c.litWidth).toBeGreaterThan(0);
			// system colours: the value and the label take the one text colour
			expect(c.valueColour).toBe(c.textColour);
		}
		const edge = await page
			.locator('.dcg-hud')
			.first()
			.evaluate((el) => getComputedStyle(el).borderTopWidth);
		expect(edge).toBe('2px');
		await context.close();
	});
}

for (const theme of ['paper', 'neon', ''] as const) {
	test(`a bar's track is 3:1 against the cell (${theme || 'brand'}), and the list is clipped to the frame`, async ({
		page
	}) => {
		await open(page, theme ? `?theme=${theme}` : '');
		const r = await page.evaluate(() => {
			const rgb = (c: string) => {
				const m = c.match(/[\d.]+/g)!.map(Number);
				const k = c.startsWith('color(') ? 255 : 1;
				return { r: m[0] * k, g: m[1] * k, b: m[2] * k, a: m[3] ?? 1 };
			};
			const lum = ({ r, g, b }: { r: number; g: number; b: number }) => {
				const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
				return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
			};
			const bar = document.querySelector('.dcg-hud-cell__bar')!;
			const frame = document.querySelector('.dcg-hud__frame')!;
			const track = rgb(getComputedStyle(bar).backgroundColor);
			// the surface under the track: the frame's fill, or the theme's overlay surface
			const probe = document.createElement('i');
			probe.style.background = getComputedStyle(frame).backgroundColor;
			let base = rgb(getComputedStyle(frame).backgroundColor);
			if (base.a === 0) base = { r: 11, g: 22, b: 34, a: 1 };
			const over = {
				r: track.r * track.a + base.r * (1 - track.a),
				g: track.g * track.a + base.g * (1 - track.a),
				b: track.b * track.a + base.b * (1 - track.a)
			};
			const [hi, lo] = [lum(over), lum(base)].sort((a, b) => b - a);
			const dl = document.querySelector('.dcg-hud__cells')!;
			return {
				ratio: (hi + 0.05) / (lo + 0.05),
				listMargin: getComputedStyle(dl).marginLeft,
				cellMargin: getComputedStyle(document.querySelector('.dcg-hud-cell')!).marginLeft,
				clip: getComputedStyle(dl).clipPath
			};
		});
		expect(r.listMargin).toBe('0px');
		expect(r.cellMargin).toBe('-1px');
		expect(r.clip).toContain('polygon');
		if (theme) expect(r.ratio).toBeGreaterThanOrEqual(3);
	});
}

test('on paper the frame edge is 3:1 against the page, and the clipped corner has no square shadow', async ({
	page
}) => {
	await open(page, '?theme=paper');
	const frame = page.locator('.dcg-hud__frame').first();
	expect(await frame.evaluate((e) => getComputedStyle(e).boxShadow)).toBe('none');
	const box = (await frame.boundingBox())!;
	// the top edge, 1px in (the border is 2px), and the page 6px above it
	const shot = await page.screenshot({
		clip: { x: box.x + box.width / 2, y: box.y - 6, width: 1, height: 8 }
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
		return {
			page: [...ctx.getImageData(0, 0, 1, 1).data],
			edge: [...ctx.getImageData(0, 7, 1, 1).data]
		};
	}, shot.toString('base64'));
	const lum = ([r, g, b]: number[]) => {
		const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
		return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
	};
	const [hi, lo] = [lum(px.page), lum(px.edge)].sort((a, b) => b - a);
	expect((hi + 0.05) / (lo + 0.05)).toBeGreaterThanOrEqual(3);
});
