/**
 * The focus mark's opt-in layout rules on /reference/focus-room (design §3.4): a scrolled menu keeps
 * a focused item's marks clear of its edges; a toolbar ending in a rule keeps room under its last
 * row, with transparent rows; a canvas or picture host draws a 1px backing line under its marks,
 * readable (3:1) against the marks, in each look.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = process.env.E2E_BASE ?? 'http://localhost:4319';
const LOOKS = [
	['night', 'brand'],
	['neon', 'neon'],
	['paper', 'paper']
] as const;

async function open(page: Page, theme: string) {
	await page.goto(`${BASE}/reference/focus-room?theme=${theme}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

/** The colour at a pixel of a screenshot, as [r, g, b] */
async function pixels(page: Page, points: [number, number][]) {
	// The marks settle before they are read (focus.css: they arrive over 200ms)
	const shot = await page.screenshot({ fullPage: true, animations: 'disabled' });
	return page.evaluate(
		async ({ b64, points }) => {
			const img = new Image();
			img.src = `data:image/png;base64,${b64}`;
			await img.decode();
			const c = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
			c.drawImage(img, 0, 0);
			return points.map(([x, y]) => Array.from(c.getImageData(x, y, 1, 1).data.slice(0, 3)));
		},
		{ b64: shot.toString('base64'), points }
	);
}

const luminance = ([r, g, b]: number[]) => {
	const f = (v: number) => {
		const s = v / 255;
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: number[], b: number[]) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

/** A colour value (any CSS colour) resolved to [r, g, b] by the browser */
const resolve = (page: Page, css: string) =>
	page.evaluate((value) => {
		const c = new OffscreenCanvas(1, 1).getContext('2d')!;
		c.fillStyle = value;
		c.fillRect(0, 0, 1, 1);
		return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3));
	}, css);

for (const [name, theme] of LOOKS) {
	test.describe(`in ${name}`, () => {
		test('a focused menu item scrolled to the edge stays fully in view, marks and all', async ({
			page
		}) => {
			await open(page, theme);
			const menu = page.getByTestId('menu');
			expect(await menu.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
			const targets = await menu.locator('button, input').count();
			await menu.locator('button').first().focus();
			const worst = { top: Infinity, bottom: Infinity };
			for (let i = 0; i < targets; i++) {
				await page.keyboard.press(i === 0 ? 'Shift+Tab' : 'Tab');
				if (i === 0) await page.keyboard.press('Tab');
				const clear = await menu.evaluate((scroller) => {
					const focused = document.activeElement as HTMLElement;
					// The marks stand on the host: a field's wrapper, else the control itself
					const host = (focused.closest('[data-dc-focus="within"]') ?? focused) as HTMLElement;
					const s = scroller.getBoundingClientRect();
					const h = host.getBoundingClientRect();
					const reach = 5; // --dc-focus-room: the marks stand this far outside the host
					return {
						top: h.top - reach - (s.top + scroller.clientTop),
						bottom: s.top + scroller.clientTop + scroller.clientHeight - (h.bottom + reach)
					};
				});
				worst.top = Math.min(worst.top, clear.top);
				worst.bottom = Math.min(worst.bottom, clear.bottom);
				// The marks are inside the scroller (3px clear of its edge) at every stop
				expect(clear.top, `stop ${i} top`).toBeGreaterThanOrEqual(3 - 0.5);
				expect(clear.bottom, `stop ${i} bottom`).toBeGreaterThanOrEqual(3 - 0.5);
			}
			// The last item was reached
			await expect(menu.getByRole('button', { name: 'Last item' })).toBeFocused();
		});

		test('without the attribute the same list lets marks touch or pass the edge', async ({
			page
		}) => {
			// The proof that the rule does the work: the same menu, attribute removed
			await open(page, theme);
			const menu = page.getByTestId('menu');
			await menu.evaluate((el) => el.removeAttribute('data-dc-focus-room'));
			await menu.getByRole('button', { name: 'Last item' }).focus();
			await page.keyboard.press('Shift+Tab');
			await page.keyboard.press('Tab');
			const bottom = await menu.evaluate((scroller) => {
				const h = document.activeElement!.getBoundingClientRect();
				const s = scroller.getBoundingClientRect();
				return s.top + scroller.clientTop + scroller.clientHeight - (h.bottom + 5);
			});
			expect(bottom).toBeLessThan(3 - 0.5);
		});

		test('the bar keeps room above and 3px more under its last row; its rows are transparent', async ({
			page
		}) => {
			await open(page, theme);
			const bar = page.getByTestId('bar');
			const css = await bar.evaluate((el) => {
				const cs = getComputedStyle(el);
				const rows = [...el.children].map((r) => getComputedStyle(r).backgroundColor);
				return { top: cs.paddingTop, bottom: cs.paddingBottom, rows };
			});
			expect(css.top).toBe('5px');
			expect(css.bottom).toBe('8px');
			expect(css.rows).toEqual(['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
			// The last row's bottom marks stop 3px above the rule
			const gap = await bar.evaluate((el) => {
				const last = [...el.querySelectorAll('button')].pop()!.getBoundingClientRect();
				const b = el.getBoundingClientRect();
				return b.bottom - parseFloat(getComputedStyle(el).borderBottomWidth) - last.bottom - 5;
			});
			expect(gap).toBeGreaterThanOrEqual(3 - 0.5);
		});

		test('the backing line is drawn under the marks and reads (3:1) against them', async ({
			page
		}) => {
			await open(page, theme);
			// Start the page at the left edge, so the host stands on whole pixels
			await page.addStyleTag({
				content: '.ref-frame{margin-inline:0!important;max-width:none!important}'
			});
			const art = page.getByTestId('art');
			// Off: no backing without focus
			expect(await art.evaluate((el) => getComputedStyle(el, '::before').content)).toBe('none');
			await art.locator('textarea').focus();
			await page.keyboard.press('Shift+Tab');
			await page.keyboard.press('Tab');
			await expect(art.locator('textarea')).toBeFocused();
			expect(await art.evaluate((el) => getComputedStyle(el, '::before').content)).toBe('""');

			const page_ = await resolve(
				page,
				await page.evaluate(() => getComputedStyle(document.querySelector('main')!).backgroundColor)
			);
			const focus = await resolve(
				page,
				await art.evaluate((el) => getComputedStyle(el).getPropertyValue('--dc-focus'))
			);
			// The host box is on whole pixels (above); the marks stand 3-5px outside it, the backing 2-6px
			const { x, y } = await art.evaluate((el) => {
				const r = el.getBoundingClientRect();
				return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY) };
			});
			const [outside, mark1, mark2, inside, marksAlone] = await pixels(page, [
				[x - 6, y + 4],
				[x - 5, y + 4],
				[x - 4, y + 4],
				[x - 3, y + 4],
				[x - 8, y + 4]
			]);
			expect(outside, 'the backing line just outside the marks').toEqual(page_);
			expect(inside, 'the backing line just inside the marks').toEqual(page_);
			expect(mark1).toEqual(focus);
			expect(mark2).toEqual(focus);
			expect(marksAlone, 'beyond the backing is the art').not.toEqual(page_);
			expect(ratio(page_, focus), 'backing against the marks').toBeGreaterThanOrEqual(3);
			expect(ratio(outside, mark1)).toBeGreaterThanOrEqual(3);
			expect(ratio(inside, mark1)).toBeGreaterThanOrEqual(3);

			// The picture button takes it too
			const pic = page.getByTestId('pic');
			await pic.focus();
			await page.keyboard.press('Shift+Tab');
			await page.keyboard.press('Tab');
			await expect(pic).toBeFocused();
			expect(await pic.evaluate((el) => getComputedStyle(el, '::before').content)).toBe('""');
		});

		test('axe is clean with the marks showing', async ({ page }) => {
			await open(page, theme);
			await page.getByTestId('art').locator('textarea').focus();
			await page.keyboard.press('Shift+Tab');
			await page.keyboard.press('Tab');
			const result = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
				.analyze();
			expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`)).toEqual([]);
		});
	});
}

test.describe('forced colours', () => {
	test.use({ forcedColors: 'active' });
	test('the backing line is dropped; the marks stay the system Highlight', async ({ page }) => {
		await open(page, 'system');
		const art = page.getByTestId('art');
		await art.locator('textarea').focus();
		await page.keyboard.press('Shift+Tab');
		await page.keyboard.press('Tab');
		expect(await art.evaluate((el) => getComputedStyle(el, '::before').content)).toBe('none');
		expect(await art.evaluate((el) => getComputedStyle(el, '::after').clipPath)).toContain(
			'polygon'
		);
	});
});
