/**
 * DiceThemePicker on /game/dice: axe in each look, contrast of text and lines, the keyboard (arrows
 * within the group, Tab in and out), the focus marks, the 44px target, the layout at 320, 375 and
 * 1440 (and at 200% text), rapid choices, reduced motion and forced colours. Forced colours run in
 * a context of their own: Playwright stops painting them after a full-page screenshot in the same
 * context.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = process.env.E2E_BASE ?? 'http://localhost:4319';
const PAGE = `${BASE}/game/dice`;

const looks = [
	['system', 'light'],
	['system', 'dark'],
	['paper', 'light'],
	['neon', 'dark'],
	['print', 'light'],
	['brand', 'dark']
] as const;

const tile = (page: Page, name: string) =>
	page.getByRole('radio', { name }).locator('xpath=ancestor::label[1]');

for (const [theme, colorScheme] of looks) {
	test(`DiceThemePicker (${theme}, ${colorScheme}) has no axe violations, before and after a change`, async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme });
		await page.goto(`${PAGE}?theme=${theme}`, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		const scan = async () =>
			(
				await new AxeBuilder({ page })
					.include('#dice')
					.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
					.analyze()
			).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`);
		expect(await scan()).toEqual([]);
		await page.getByRole('radio', { name: 'Ice' }).check();
		await expect(page.getByTestId('dice-state')).toContainText('Chosen: ice');
		expect(await scan()).toEqual([]);
	});
}

for (const [theme, colorScheme] of looks) {
	test(`DiceThemePicker (${theme}, ${colorScheme}) text is 4.5:1 and its lines 3:1`, async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme });
		await page.goto(`${PAGE}?theme=${theme}`, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		const seen = await page.evaluate(() => {
			const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
			// A colour laid over the page's, since a tile's fill is slightly see-through
			const flat = (c: string, under?: number[]) => {
				ctx.clearRect(0, 0, 1, 1);
				ctx.fillStyle = under ? `rgb(${under.join(',')})` : '#000';
				ctx.fillRect(0, 0, 1, 1);
				ctx.fillStyle = c;
				ctx.fillRect(0, 0, 1, 1);
				return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
			};
			const lum = (rgb: number[]) => {
				const [r, g, b] = rgb.map((v) => {
					const s = v / 255;
					return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
				});
				return 0.2126 * r + 0.7152 * g + 0.0722 * b;
			};
			const page = flat(getComputedStyle(document.querySelector('.page')!).backgroundColor);
			const ratio = (a: number[], b: number[]) => {
				const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
				return (x + 0.05) / (y + 0.05);
			};
			const tiles = [...document.querySelectorAll('#dice .dc-pick__tile')];
			const chosen = tiles.find((t) => t.querySelector('input:checked'))!;
			const plain = tiles.find((t) => !t.querySelector('input:checked'))!;
			const glyph = document.querySelector('#dice .dc-dice__glyph')!;
			const out: Record<string, number> = {};
			for (const [label, t] of [
				['chosen', chosen],
				['plain', plain]
			] as const) {
				const fill = flat(getComputedStyle(t).backgroundColor, page);
				const on = (c: string) => flat(c, fill);
				out[`${label} label`] = ratio(
					on(getComputedStyle(t.querySelector('.dc-pick__label')!).color),
					fill
				);
				out[`${label} mark line`] = ratio(
					on(getComputedStyle(t.querySelector('.dc-pick__mark')!).borderTopColor),
					fill
				);
				out[`${label} edge`] = ratio(on(getComputedStyle(t).borderTopColor), fill);
			}
			const gl = glyph.closest('label')!;
			const glFill = flat(getComputedStyle(gl).backgroundColor, page);
			out['outline glyph'] = ratio(flat(getComputedStyle(glyph).color, glFill), glFill);
			return out;
		});
		console.log(
			theme,
			colorScheme,
			JSON.stringify(seen, (_, v) => (typeof v === 'number' ? +v.toFixed(2) : v))
		);
		for (const [what, value] of Object.entries(seen)) {
			// A tile at rest keeps its hairline beside the text (which is asserted); the lines that
			// carry the state, the mark and the chosen edge, are 3:1
			if (what === 'plain edge') continue;
			expect(value, what).toBeGreaterThanOrEqual(/label$/.test(what) ? 4.5 : 3);
		}
	});
}

test('the arrow keys move within the group, Tab enters and leaves it', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const group = page.getByRole('group', { name: 'Dice theme' });
	await expect(page.getByTestId('dice-state')).toContainText('Chosen: fire');
	// Tab lands on the chosen radio, not the first
	await page.getByRole('link', { name: 'Game components' }).focus();
	await page.keyboard.press('Tab');
	await expect(group.getByRole('radio', { name: 'Fire' })).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await expect(group.getByRole('radio', { name: 'Ice' })).toBeFocused();
	await expect(group.getByRole('radio', { name: 'Ice' })).toBeChecked();
	await expect(page.getByTestId('dice-state')).toContainText('Last change heard: ice');
	await page.keyboard.press('ArrowLeft');
	await page.keyboard.press('ArrowLeft');
	await expect(group.getByRole('radio', { name: 'Radiant' })).toBeChecked();
	// Tab leaves the group
	await page.keyboard.press('Tab');
	await expect(group.getByRole('radio', { name: 'Radiant' })).not.toBeFocused();
	await page.keyboard.press('Shift+Tab');
	await expect(group.getByRole('radio', { name: 'Radiant' })).toBeFocused();
});

test('keyboard focus puts the target marks on the tile, never an outline; a picture is hidden from the name', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	await page.getByRole('link', { name: 'Game components' }).focus();
	await page.keyboard.press('Tab');
	const radio = page.getByRole('radio', { name: 'Fire' });
	await expect(radio).toBeFocused();
	const label = tile(page, 'Fire');
	expect(await label.evaluate((el) => getComputedStyle(el, '::after').clipPath)).toContain(
		'polygon'
	);
	expect(await radio.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
	expect(await label.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
	// The name is the theme's, nothing from the picture; the picture says nothing
	await expect(radio).toHaveAccessibleName('Fire');
	expect(
		await page.locator('#dice img').evaluateAll((els) => els.map((e) => e.getAttribute('alt')))
	).toEqual(Array(10).fill(''));
});

test('every tile is 44px or more, square, and holds its picture above its label', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const tiles = await page.evaluate(() =>
		[...document.querySelectorAll('#dice .dc-pick__tile')].map((el) => {
			const r = el.getBoundingClientRect();
			const p = el.querySelector('.dc-pick__preview')!.getBoundingClientRect();
			const l = el.querySelector('.dc-pick__label')!.getBoundingClientRect();
			return {
				h: Math.round(r.height),
				radius: getComputedStyle(el).borderTopLeftRadius,
				above: p.bottom <= l.top + 1,
				centred: Math.abs((l.left + l.right) / 2 - (r.left + r.right) / 2) <= 2,
				corner:
					el.querySelector('.dc-pick__mark')!.getBoundingClientRect().right <= r.right &&
					el.querySelector('.dc-pick__mark')!.getBoundingClientRect().top - r.top < 12,
				image: Math.round(el.querySelector('.dc-dice__image')!.getBoundingClientRect().width)
			};
		})
	);
	expect(tiles.length).toBe(11);
	for (const t of tiles) {
		expect(t.h).toBeGreaterThanOrEqual(44);
		expect(t.radius).toBe('0px');
		expect(t.above).toBe(true);
		expect(t.centred).toBe(true);
		expect(t.corner).toBe(true);
		expect(t.image).toBe(64);
	}
});

for (const [width, text] of [
	[320, '100%'],
	[320, '200%'],
	[375, '100%'],
	[375, '200%'],
	[1440, '100%']
] as const) {
	test(`tiles fit at ${width}px, ${text} text, without overflow`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(`${PAGE}?theme=neon`, { waitUntil: 'networkidle' });
		await page.addStyleTag({ content: `html { font-size: ${text} }` });
		await page.evaluate(() => document.fonts.ready);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
		).toBeLessThanOrEqual(0);
		const info = await page.evaluate(() => {
			const tiles = [...document.querySelectorAll('#dice .dc-pick__tile')];
			const group = document.querySelector('#dice .dc-pick__tiles')!.getBoundingClientRect();
			return {
				columns: new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().left))).size,
				outside: tiles.filter((t) => {
					const r = t.getBoundingClientRect();
					return r.left < group.left - 1 || r.right > group.right + 1;
				}).length,
				over: [...document.querySelectorAll('#dice .dc-pick__label')].filter(
					(el) => el.scrollWidth > el.clientWidth + 1
				).length
			};
		});
		expect(info.over).toBe(0);
		expect(info.outside).toBe(0);
		if (width === 1440) expect(info.columns).toBeGreaterThanOrEqual(5);
		if (width === 320 && text === '200%') expect(info.columns).toBe(1);
		if (text === '100%' && width < 1440) expect(info.columns).toBe(3);
	});
}

test('rapid choices leave one chosen tile and the state of the last', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const before = await tile(page, 'Fire').evaluate((el) => el.getBoundingClientRect().height);
	for (const name of ['Ice', 'Water', 'Earth', 'White', 'Ice', 'Ice']) {
		await tile(page, name).dblclick();
	}
	await expect(page.getByTestId('dice-state')).toContainText('Chosen: ice');
	expect(await page.locator('#dice input:checked').count()).toBe(1);
	expect(await tile(page, 'Fire').evaluate((el) => el.getBoundingClientRect().height)).toBe(before);
	// The picture count and sizes do not change
	expect(await page.locator('#dice .dc-dice__image').count()).toBe(11);
});

test.describe('reduced motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('a tile does not animate', async ({ page }) => {
		await page.goto(PAGE, { waitUntil: 'networkidle' });
		expect(await tile(page, 'Fire').evaluate((el) => getComputedStyle(el).transitionDuration)).toBe(
			'0s'
		);
	});
});

test('a tile changes over the state duration where motion is allowed', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	// The built CSS is minified: 120ms reads back as .12s
	const seen = await tile(page, 'Fire').evaluate((el) => getComputedStyle(el).transitionDuration);
	expect(seen).not.toBe('0s');
	expect(seen).toMatch(/^0?\.\d+s/);
});

test.describe('forced colours', () => {
	test.use({ forcedColors: 'active', reducedMotion: 'reduce' });

	test('the chosen tile shows by a bar and a check in Highlight; the pictures are hidden', async ({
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
				CanvasText: read('CanvasText'),
				HighlightText: read('HighlightText')
			};
			probe.remove();
			return out;
		});
		const chosen = tile(page, 'Fire');
		const plain = tile(page, 'Ice');
		for (const [el, shown] of [
			[chosen, true],
			[plain, false]
		] as const) {
			const bar = await el.evaluate((e) => {
				const s = getComputedStyle(e, '::before');
				return s.content === '""' && s.width !== 'auto';
			});
			expect(bar).toBe(shown);
			expect(
				await el
					.locator('.dc-pick__mark')
					.evaluate((e) => getComputedStyle(e, '::before').visibility)
			).toBe(shown ? 'visible' : 'hidden');
		}
		// A single edge: the tile's own line, Highlight when chosen, CanvasText when not
		expect(await chosen.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(system.Highlight);
		expect(await plain.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(system.CanvasText);
		expect(await chosen.evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe(
			await plain.evaluate((e) => getComputedStyle(e).borderTopWidth)
		);
		// Decorative art is hidden, with no plate behind the names
		for (const display of await page
			.locator('#dice .dc-pick__preview')
			.evaluateAll((els) => els.map((e) => getComputedStyle(e).display))) {
			expect(display).toBe('none');
		}
		await expect(page.getByRole('radio', { name: 'Fire' })).toBeChecked();
	});
});
