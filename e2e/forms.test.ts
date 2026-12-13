/**
 * The form controls (Field, Switch, Range, Meter) on /reference/forms: axe in each look, keyboard
 * operation, the focus marks, large text on a narrow screen, and forced colours. Forced colours
 * run in a context of their own: Playwright stops painting them after a full-page screenshot in
 * the same context.
 */
import { test, expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PNG } from 'pngjs';

const BASE = 'http://localhost:4319';
const PAGE = `${BASE}/reference/forms`;

async function axe(page: Page) {
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
		.analyze();
	return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
}

for (const [theme, colorScheme] of [
	['system', 'light'],
	['system', 'dark'],
	['paper', 'light'],
	['neon', 'dark'],
	['brand', 'dark']
] as const) {
	test(`forms (${theme}, ${colorScheme}) has no axe violations`, async ({ page }) => {
		await page.emulateMedia({ colorScheme });
		await page.goto(`${PAGE}?theme=${theme}`, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		expect(await axe(page)).toEqual([]);
	});
}

/** The colours an element shows on screen, read back from its screenshot */
async function coloursIn(target: Locator) {
	const png = PNG.sync.read(await target.screenshot());
	const seen = new Set<string>();
	for (let i = 0; i < png.data.length; i += 4) {
		seen.add(`rgb(${png.data[i]}, ${png.data[i + 1]}, ${png.data[i + 2]})`);
	}
	return seen;
}

/** Reach a control with the keyboard, so it matches :focus-visible */
async function tabTo(page: Page, name: string, role: 'switch' | 'slider' | 'textbox') {
	const control = page.getByRole(role, { name, exact: true });
	await control.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(control).toBeFocused();
	return control;
}

test('a Switch toggles with Space, and its wrapper shows the focus marks', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const sw = await tabTo(page, 'Sound effects', 'switch');
	await expect(sw).toBeChecked();
	const host = sw.locator('xpath=ancestor::label[1]');
	expect(await host.evaluate((el) => getComputedStyle(el, '::after').content)).toBe('""');
	expect(await sw.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
	await page.keyboard.press('Space');
	await expect(sw).not.toBeChecked();
	// The demo's volume follows the switch
	await expect(page.getByRole('slider', { name: 'Volume', exact: true })).toBeDisabled();
	await page.keyboard.press('Space');
	await expect(sw).toBeChecked();
});

test('a Range moves with the arrow keys, Home and End, and says its value', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const slider = await tabTo(page, 'Brush width', 'slider');
	await page.keyboard.press('ArrowRight');
	await expect(slider).toHaveValue('65');
	await page.keyboard.press('End');
	await expect(slider).toHaveValue('400');
	await page.keyboard.press('Home');
	await expect(slider).toHaveValue('10');
	const volume = await tabTo(page, 'Volume', 'slider');
	await page.keyboard.press('ArrowRight');
	await expect(volume).toHaveAttribute('aria-valuetext', '41%');
	const delay = await tabTo(page, 'Advance delay', 'slider');
	await page.keyboard.press('ArrowLeft');
	await expect(delay).toHaveAttribute('aria-valuetext', '2.0s');
});

test('a Field takes typing, a select starts at its value, and the Meter follows HP', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const name = await tabTo(page, 'Your name', 'textbox');
	await page.keyboard.type('Ada');
	await expect(name).toHaveValue('Ada');
	await expect(page.getByRole('combobox', { name: 'Reading speed' })).toHaveValue('normal');
	await page.getByRole('combobox', { name: 'Reading speed' }).selectOption('fast');
	await expect(page.getByRole('combobox', { name: 'Reading speed' })).toHaveValue('fast');
	const hp = page.getByRole('meter', { name: 'HP' });
	await expect(hp).toHaveAttribute('aria-valuetext', '12 / 15');
	await (await tabTo(page, 'Set HP', 'slider')).press('Home');
	await expect(hp).toHaveAttribute('aria-valuetext', '0 / 15');
});

test('every control keeps a 44px target', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const heights = await page.evaluate(() =>
		[...document.querySelectorAll('.dc-field__control, .dc-switch__target, .dc-range__input')].map(
			(el) => Math.round(el.getBoundingClientRect().height)
		)
	);
	expect(heights.length).toBeGreaterThan(10);
	for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
});

test('200% text at 320px: nothing runs past the screen and no word breaks', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 900 });
	await page.goto(`${PAGE}?theme=neon`, { waitUntil: 'networkidle' });
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	await page.evaluate(() => document.fonts.ready);
	const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(wide).toBeLessThanOrEqual(0);
	// A label, hint, value or end word is never wider than its box (it would break or overflow)
	const over = await page.evaluate(() =>
		[
			...document.querySelectorAll(
				'[data-dc="field"] :is(label, p), [data-dc="switch"] :is(span, p), [data-dc="range"] :is(label, p, span), [data-dc="meter"] :is(label, span)'
			)
		]
			.filter((el) => el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0)
			.map((el) => el.textContent)
	);
	expect(over).toEqual([]);
});

for (const theme of ['neon', 'paper']) {
	for (const width of [320, 375]) {
		test(`a row select shows its whole value at 200% text (${theme}, ${width}px)`, async ({
			page
		}) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto(`${PAGE}?theme=${theme}`, { waitUntil: 'networkidle' });
			await page.addStyleTag({ content: 'html { font-size: 200% }' });
			await page.evaluate(() => document.fonts.ready);
			const fit = await page.evaluate(() => {
				const select = document.querySelector<HTMLSelectElement>('.dc-field--row select')!;
				const style = getComputedStyle(select);
				// The value's own width, set in the select's font
				const probe = document.createElement('span');
				probe.style.cssText = `position:absolute;white-space:nowrap;font:${style.font};letter-spacing:${style.letterSpacing}`;
				probe.textContent = select.selectedOptions[0].text;
				document.body.append(probe);
				const text = probe.getBoundingClientRect().width;
				probe.remove();
				const room =
					select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
				return { scroll: select.scrollWidth, client: select.clientWidth, text, room };
			});
			expect(fit.scroll).toBeLessThanOrEqual(fit.client);
			expect(fit.text).toBeLessThanOrEqual(fit.room);
		});
	}
}

test.describe('forced colours', () => {
	// No slide: the fills are read back from the screen
	test.use({ forcedColors: 'active', reducedMotion: 'reduce' });

	for (const colorScheme of ['light', 'dark'] as const) {
		test(`(${colorScheme}) on is Highlight, off is Canvas, disabled is GrayText`, async ({
			page
		}) => {
			await page.emulateMedia({ colorScheme, forcedColors: 'active' });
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
					Canvas: read('Canvas'),
					GrayText: read('GrayText'),
					CanvasText: read('CanvasText')
				};
				probe.remove();
				return out;
			});
			const bg = (name: string) =>
				page
					.getByRole('switch', { name, exact: true })
					.evaluate((el) => getComputedStyle(el).backgroundColor);
			expect(await bg('Sound effects')).toBe(system.Highlight);
			expect(await bg('Music')).toBe(system.Canvas);
			expect(
				await page
					.getByRole('switch', { name: 'Captions' })
					.evaluate((el) => getComputedStyle(el).borderTopColor)
			).toBe(system.GrayText);
			// The thumb, off: CanvasText
			expect(
				await page
					.getByRole('switch', { name: 'Music' })
					.evaluate((el) => getComputedStyle(el, '::before').backgroundColor)
			).toBe(system.CanvasText);
			// The meter's fill and the slider's filled part, read back from the screen: Highlight
			for (const target of [
				page.getByRole('meter', { name: 'HP' }),
				page.getByRole('slider', { name: 'Set HP' })
			]) {
				expect(await coloursIn(target)).toContain(system.Highlight);
			}
			// The focus marks on a control's wrapper take Highlight too
			const sw = await tabTo(page, 'Music', 'switch');
			expect(
				await sw
					.locator('xpath=ancestor::label[1]')
					.evaluate((el) => getComputedStyle(el, '::after').backgroundColor)
			).toBe(system.Highlight);
		});
	}
});

test.describe('reduced motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('the switch thumb and track and the field line do not animate', async ({ page }) => {
		await page.goto(PAGE, { waitUntil: 'networkidle' });
		const sw = page.getByRole('switch', { name: 'Music' });
		expect(await sw.evaluate((el) => getComputedStyle(el, '::before').transitionDuration)).toBe(
			'0s'
		);
		expect(await sw.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
		expect(
			await page
				.getByRole('textbox', { name: 'Your name' })
				.evaluate((el) => getComputedStyle(el).transitionDuration)
		).toBe('0s');
	});
});
