/**
 * Button `crossfade` on /reference/actions#button: with motion the old label fades out over the
 * new one that fades in, in --dc-dur-state, and the button keeps its width; with reduced motion
 * the label swaps at once; the button's name is the new label alone; axe finds nothing.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = 'http://localhost:4319';
const PAGE = `${BASE}/reference/actions`;

type Frame = {
	t: number;
	labels: number;
	oldOpacity: number | null;
	newOpacity: number | null;
	width: number;
};

/** Press the step button and record every frame for 400ms */
function pressAndSample(page: Page): Promise<Frame[]> {
	return page.evaluate(
		() =>
			new Promise<Frame[]>((resolve) => {
				const button = document.querySelector<HTMLElement>('[data-testid="step"]')!;
				const frames: Frame[] = [];
				const t0 = performance.now();
				button.click();
				const tick = () => {
					const labels = [...button.querySelectorAll<HTMLElement>('.dc-button__swap')];
					const old = labels.find((l) => l.hasAttribute('inert') || l.getAttribute('aria-hidden'));
					const now = labels.find((l) => l !== old);
					frames.push({
						t: performance.now() - t0,
						labels: labels.length,
						oldOpacity: old ? Number(getComputedStyle(old).opacity) : null,
						newOpacity: now ? Number(getComputedStyle(now).opacity) : null,
						width: button.getBoundingClientRect().width
					});
					if (performance.now() - t0 < 400) requestAnimationFrame(tick);
					else resolve(frames);
				};
				requestAnimationFrame(tick);
			})
	);
}

test('with motion the old label fades out as the new one fades in, and the width holds', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const button = page.getByTestId('step');
	await expect(button).toHaveAccessibleName('Begin round 1');
	const width = (await button.boundingBox())!.width;

	const frames = await pressAndSample(page);
	// Two labels for a while, one at the end
	expect(frames.some((f) => f.labels === 2)).toBe(true);
	expect(frames.at(-1)!.labels).toBe(1);
	// In sequence, never both at once: the old label goes out first (the new one is not yet
	// there), then the new one comes in (the old one is gone)
	const out = frames.find(
		(f) => f.oldOpacity !== null && f.oldOpacity > 0.05 && f.oldOpacity < 0.95
	);
	expect(out, 'a frame with the old label part way out').toBeTruthy();
	expect(out!.newOpacity).toBe(0);
	const into = frames.find(
		(f) => f.newOpacity !== null && f.newOpacity > 0.05 && f.newOpacity < 0.95
	);
	expect(into, 'a frame with the new label part way in').toBeTruthy();
	expect(into!.oldOpacity === null || into!.oldOpacity === 0).toBe(true);
	for (const f of frames)
		expect((f.oldOpacity ?? 0) > 0.3 && (f.newOpacity ?? 0) > 0.3, `overlap at ${f.t}`).toBe(false);
	expect(frames.at(-1)!.newOpacity).toBe(1);
	// It takes about --dc-dur-state (120ms): not instant, not long
	const gone = frames.find((f) => f.labels === 1)!;
	expect(gone.t).toBeGreaterThan(60);
	expect(gone.t).toBeLessThan(260);
	// One width the whole time
	for (const f of frames) expect(Math.abs(f.width - width)).toBeLessThan(0.5);
	// The new label is the name
	await expect(button).toHaveAccessibleName('Roll the dice');
	await expect(button.locator('.dc-button__swap')).toHaveCount(1);
});

test('the name is the new label alone from the first frame, with no live region', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const button = page.getByTestId('step');
	const name = await page.evaluate(() => {
		const b = document.querySelector<HTMLElement>('[data-testid="step"]')!;
		b.click();
		return new Promise<string[]>((resolve) =>
			queueMicrotask(() =>
				requestAnimationFrame(() =>
					resolve(
						[...b.querySelectorAll('.dc-button__swap')].map(
							(l) => l.getAttribute('aria-hidden') ?? ''
						)
					)
				)
			)
		);
	});
	// Mid-fade there are two labels; the old one is hidden from the accessibility tree
	expect(name.sort()).toEqual(['', 'true']);
	await expect(button).toHaveAccessibleName('Roll the dice');
	await expect(button.locator('[aria-live], [role="status"]')).toHaveCount(0);
});

test('with reduced motion the label swaps at once, with no fade', async ({ browser }) => {
	const context = await browser.newContext({ reducedMotion: 'reduce' });
	const page = await context.newPage();
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const frames = await pressAndSample(page);
	for (const f of frames.slice(0, 6)) {
		expect(f.labels).toBe(1);
		expect(f.newOpacity).toBe(1);
	}
	await expect(page.getByTestId('step')).toHaveAccessibleName('Roll the dice');
	await context.close();
});

test('the keyboard changes the label too, and focus stays on the button', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const button = page.getByTestId('step');
	await button.focus();
	await page.keyboard.press('Enter');
	await expect(button).toHaveAccessibleName('Roll the dice');
	await expect(button).toBeFocused();
	await page.keyboard.press('Space');
	await expect(button).toHaveAccessibleName('Read the result');
	await expect(button).toBeFocused();
});

for (const [theme, colorScheme] of [
	['system', 'light'],
	['paper', 'light'],
	['print', 'light'],
	['neon', 'dark']
] as const) {
	test(`the crossfade demo has no axe violations, before and after a change (${theme})`, async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
		await page.goto(PAGE, { waitUntil: 'networkidle' });
		// The page has no theme switch of its own: set the look on its main, as /reference/forms does
		await page.evaluate(
			(t) => document.querySelector('main')!.setAttribute('data-dc-theme', t),
			theme
		);
		const scan = () =>
			new AxeBuilder({ page })
				.include('[data-testid="step"]')
				.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
				.analyze();
		expect((await scan()).violations).toEqual([]);
		await page.getByTestId('step').click();
		// Not mid-fade: a label part way to transparent has no contrast to measure
		await expect(page.getByTestId('step').locator('.dc-button__swap')).toHaveCount(1);
		expect((await scan()).violations).toEqual([]);
	});
}
