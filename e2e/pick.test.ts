/**
 * PickOne (the choice tiles) on /reference/forms#pick: axe in each look, the keyboard (arrows
 * within the group, Tab in and out), the focus marks, contrast of every state, stacking on a
 * narrow screen at 200% text, and forced colours. Forced colours run in a context of their own:
 * Playwright stops painting them after a full-page screenshot in the same context.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = 'http://localhost:4319';
const PAGE = `${BASE}/reference/forms`;

const looks = [
	['system', 'light'],
	['system', 'dark'],
	['paper', 'light'],
	['neon', 'dark'],
	['print', 'light'],
	['brand', 'dark']
] as const;

for (const [theme, colorScheme] of looks) {
	test(`PickOne (${theme}, ${colorScheme}) has no axe violations, chosen and not`, async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme });
		await page.goto(`${PAGE}?theme=${theme}`, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		// A chosen tile, a tile that is not, and a disabled one are all on the page
		await page.getByRole('radio', { name: /Warden/ }).check();
		const results = await new AxeBuilder({ page })
			.include('#pick')
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze();
		expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`)).toEqual([]);
	});
}

/** Contrast of the text in each tile state against the tile's own fill, read from the page */
async function contrasts(page: Page) {
	return page.evaluate(() => {
		const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
		const rgb = (c: string) => {
			ctx.clearRect(0, 0, 1, 1);
			ctx.fillStyle = '#000';
			ctx.fillStyle = c;
			ctx.fillRect(0, 0, 1, 1);
			const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
			return [r, g, b].map((v) => {
				const s = v / 255;
				return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
			});
		};
		const lum = (c: string) => {
			const [r, g, b] = rgb(c);
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		const ratio = (a: string, b: string) => {
			const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
			return (x + 0.05) / (y + 0.05);
		};
		const out: Record<string, number> = {};
		const read = (label: string, tile: Element) => {
			const fill = getComputedStyle(tile).backgroundColor;
			const l = tile.querySelector('.dc-pick__label');
			const h = tile.querySelector('.dc-pick__hint');
			out[`${label} label`] = ratio(getComputedStyle(l!).color, fill);
			if (h) out[`${label} hint`] = ratio(getComputedStyle(h).color, fill);
			out[`${label} edge`] = ratio(getComputedStyle(tile).borderTopColor, fill);
		};
		const tiles = [...document.querySelectorAll('#pick .dc-pick__tile')];
		const chosen = tiles.find(
			(t) => t.querySelector('input:checked') && t.querySelector('.dc-pick__hint')
		);
		const plain = tiles.find(
			(t) =>
				!t.querySelector('input:checked') &&
				!t.querySelector('input:disabled') &&
				t.querySelector('.dc-pick__hint')
		);
		const off = tiles.find((t) => t.querySelector('input:disabled'));
		if (chosen) read('chosen', chosen);
		if (plain) read('plain', plain);
		if (off) read('disabled', off);
		return out;
	});
}

for (const [theme, colorScheme] of looks) {
	test(`PickOne (${theme}, ${colorScheme}) text is 4.5:1 or more in every state`, async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme });
		await page.goto(`${PAGE}?theme=${theme}`, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		const seen = await contrasts(page);
		console.log(
			theme,
			colorScheme,
			JSON.stringify(seen, (_, v) => (typeof v === 'number' ? +v.toFixed(2) : v))
		);
		for (const [what, value] of Object.entries(seen)) {
			// The chosen edge against its tint is a shape's contrast (3:1); text is 4.5:1; an edge at
			// rest is not asserted (the tile's hairline sits beside the text, which is)
			if (what.endsWith('edge') && what !== 'chosen edge') continue;
			expect(value, what).toBeGreaterThanOrEqual(what === 'chosen edge' ? 3 : 4.5);
		}
	});
}

test('the arrow keys move within the group, Tab enters and leaves it, a disabled tile is skipped', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const rival = page.getByRole('group', { name: 'Rival' });
	await expect(page.getByTestId('pick-state')).toContainText('Rival: none');
	// Tab from the radio group before it enters this one at its first radio (none is chosen)
	await page.getByRole('radio', { name: 'Standard kit' }).focus();
	await page.keyboard.press('Tab');
	await expect(rival.getByRole('radio', { name: 'Ghost' })).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(rival.getByRole('radio', { name: /Warden/ })).toBeFocused();
	await expect(rival.getByRole('radio', { name: /Warden/ })).toBeChecked();
	await page.keyboard.press('ArrowRight');
	// Viper is disabled: the arrow goes past it
	await expect(rival.getByRole('radio', { name: /Oracle/ })).toBeChecked();
	await expect(page.getByTestId('pick-state')).toContainText('Rival: oracle');
	// Tab leaves the group, to the next one's chosen radio
	await page.keyboard.press('Tab');
	await expect(page.getByRole('radio', { name: 'Level 2' })).toBeFocused();
	await page.keyboard.press('Shift+Tab');
	await expect(rival.getByRole('radio', { name: /Oracle/ })).toBeFocused();
});

test('keyboard focus puts the target marks on the tile, never an outline', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const radio = page.getByRole('radio', { name: 'Level 2' });
	await radio.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(radio).toBeFocused();
	const tile = radio.locator('xpath=ancestor::label[1]');
	expect(await tile.evaluate((el) => getComputedStyle(el, '::after').clipPath)).toContain(
		'polygon'
	);
	expect(await radio.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
	expect(await tile.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
});

test('every tile keeps a 44px target and the corners are square', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const tiles = await page.evaluate(() =>
		[...document.querySelectorAll('#pick .dc-pick__tile')].map((el) => ({
			h: Math.round(el.getBoundingClientRect().height),
			r: getComputedStyle(el).borderTopLeftRadius
		}))
	);
	expect(tiles.length).toBe(12);
	for (const t of tiles) {
		expect(t.h).toBeGreaterThanOrEqual(44);
		expect(t.r).toBe('0px');
	}
});

for (const [width, text] of [
	[320, '200%'],
	[375, '200%'],
	[375, '100%']
] as const) {
	test(`tiles stay inside the screen at ${width}px, ${text} text, and stack when two don't fit`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(`${PAGE}?theme=neon`, { waitUntil: 'networkidle' });
		await page.addStyleTag({ content: `html { font-size: ${text} }` });
		await page.evaluate(() => document.fonts.ready);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
		).toBeLessThanOrEqual(0);
		const info = await page.evaluate(() => {
			const group = [...document.querySelectorAll('#pick fieldset')][0];
			const tiles = [...group.querySelectorAll('.dc-pick__tile')].map((t) =>
				t.getBoundingClientRect()
			);
			return {
				columns: new Set(tiles.map((t) => Math.round(t.left))).size,
				over: [...document.querySelectorAll('#pick :is(.dc-pick__label, .dc-pick__hint)')].filter(
					(el) => el.scrollWidth > el.clientWidth + 1
				).length,
				remPx: parseFloat(getComputedStyle(document.documentElement).fontSize)
			};
		});
		expect(info.over).toBe(0);
		// 11rem least: two columns need 22.5rem of room, which a phone's group never has
		expect(info.columns).toBe(1);
	});
}

test("a label's long word breaks inside its tile at 320px, 200% text", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 900 });
	await page.goto(`${PAGE}?theme=neon`, { waitUntil: 'networkidle' });
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	const label = page.locator('#pick .dc-pick__label').first();
	await label.evaluate(
		(el) => (el.textContent = 'An unremarkable sentence of ordinary words, written to fill a tile')
	);
	await page.evaluate(() => document.fonts.ready);
	const fit = await label.evaluate((el) => {
		const tile = el.closest('.dc-pick__tile')!.getBoundingClientRect();
		const words = el.getBoundingClientRect();
		return { inside: words.right <= tile.right + 0.5, over: el.scrollWidth > el.clientWidth + 1 };
	});
	expect(fit).toEqual({ inside: true, over: false });
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
	).toBeLessThanOrEqual(0);
});

test('a label is never hyphenated: a word breaks only where its line cannot hold it', async ({
	page
}) => {
	// Chrome does not hyphenate the labels' capitals, Safari and Firefox may: the rule is checked
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const label = page.locator('#pick .dc-pick__label').first();
	expect(await label.evaluate((el) => getComputedStyle(el).hyphens)).toBe('manual');
	expect(await label.evaluate((el) => getComputedStyle(el).overflowWrap)).toBe('break-word');
});

test('PickOne tiles wrap on a wide screen', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const lefts = await page
		.getByRole('group', { name: 'Rival' })
		.locator('.dc-pick__tile')
		.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
	expect(new Set(lefts).size).toBeGreaterThan(1);
});

test.describe('forced colours', () => {
	test.use({ forcedColors: 'active', reducedMotion: 'reduce' });

	test('the chosen tile shows without colour: a bar and a check, in Highlight', async ({
		page
	}) => {
		await page.goto(PAGE, { waitUntil: 'networkidle' });
		const system = await page.evaluate(() => {
			const probe = document.createElement('div');
			document.body.append(probe);
			const read = (c: string) => {
				probe.style.cssText = `forced-color-adjust:none;background-color:${c}`;
				return getComputedStyle(probe).backgroundColor;
			};
			const out = {
				Highlight: read('Highlight'),
				GrayText: read('GrayText'),
				CanvasText: read('CanvasText'),
				HighlightText: read('HighlightText')
			};
			probe.remove();
			return out;
		});
		const tile = (name: RegExp | string) =>
			page.getByRole('radio', { name }).locator('xpath=ancestor::label[1]');
		const chosen = tile('Standard kit');
		const plain = tile(/Small kit/);
		// Shape, not colour: the bar and the check show on the chosen tile only
		for (const [el, shown] of [
			[chosen, true],
			[plain, false]
		] as const) {
			const bar = await el.evaluate((e) => {
				const s = getComputedStyle(e, '::before');
				return { content: s.content, width: s.width };
			});
			expect(bar.content === '""' && bar.width !== 'auto', 'bar').toBe(shown);
			const check = await el
				.locator('.dc-pick__mark')
				.evaluate((e) => getComputedStyle(e, '::before').visibility);
			expect(check).toBe(shown ? 'visible' : 'hidden');
		}
		expect(await chosen.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(system.Highlight);
		// The mark is a Highlight fill with a HighlightText check; an unchosen one is not filled
		const mark = (el: typeof chosen) =>
			el.locator('.dc-pick__mark').evaluate((e) => ({
				fill: getComputedStyle(e).backgroundColor,
				check: getComputedStyle(e, '::before').backgroundColor
			}));
		expect((await mark(chosen)).fill).toBe(system.Highlight);
		expect((await mark(chosen)).check).toBe(system.HighlightText);
		expect((await mark(plain)).fill).not.toBe(system.Highlight);
		expect(await chosen.evaluate((e) => getComputedStyle(e, '::before').backgroundColor)).toBe(
			system.Highlight
		);
		expect(await plain.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(system.CanvasText);
		expect(await tile(/Viper/).evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(
			system.GrayText
		);
	});
});

test.describe('reduced motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('a tile does not animate', async ({ page }) => {
		await page.goto(PAGE, { waitUntil: 'networkidle' });
		const tile = page
			.getByRole('radio', { name: 'Standard kit' })
			.locator('xpath=ancestor::label[1]');
		expect(await tile.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
	});
});
