/**
 * L5's browser checks (design §12): AmbientBackground pauses while a dialog or an overlay
 * covers the page, while the tab is hidden, and under reduced motion; the layouts pass axe.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = 'http://localhost:4319';

/** Whether the motes' loop runs: the canvas says so in data-running */
const running = (page: Page) => page.locator('.dcg-ambient__motes').first();

test('AmbientBackground runs, and pauses while a Dialog or an Overlay covers the page', async ({
	page
}) => {
	await page.goto(`${BASE}/game`, { waitUntil: 'networkidle' });
	await expect(running(page)).toHaveAttribute('data-running', 'true');

	await page.getByRole('button', { name: 'Open the rules' }).click();
	await expect(running(page)).toHaveAttribute('data-running', 'false');
	await page.keyboard.press('Escape');
	await expect(running(page)).toHaveAttribute('data-running', 'true');

	await page.getByRole('button', { name: 'Draw the last card' }).click();
	await expect(running(page)).toHaveAttribute('data-running', 'false');
	await page.getByTestId('card-panel').getByRole('button', { name: 'Continue' }).click();
	await page.getByTestId('ending-panel').getByRole('button', { name: 'Close' }).click();
	await expect(running(page)).toHaveAttribute('data-running', 'true');
});

test('AmbientBackground pauses while the tab is hidden', async ({ page }) => {
	await page.goto(`${BASE}/game`, { waitUntil: 'networkidle' });
	await expect(running(page)).toHaveAttribute('data-running', 'true');
	const setHidden = (hidden: boolean) =>
		page.evaluate((value) => {
			Object.defineProperty(document, 'hidden', { configurable: true, get: () => value });
			document.dispatchEvent(new Event('visibilitychange'));
		}, hidden);
	await setHidden(true);
	await expect(running(page)).toHaveAttribute('data-running', 'false');
	await setHidden(false);
	await expect(running(page)).toHaveAttribute('data-running', 'true');
});

test('AmbientBackground does not run under reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(`${BASE}/game`, { waitUntil: 'networkidle' });
	await expect(running(page)).toHaveAttribute('data-running', 'false');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await expect(running(page)).toHaveAttribute('data-running', 'true');
});

for (const colorScheme of ['light', 'dark'] as const) {
	test.describe(`in a ${colorScheme} forced theme`, () => {
		test.use({ forcedColors: 'active', colorScheme });

		for (const path of ['/game', '/game/static', '/game/play']) {
			test(`${path} draws no decorative layer, so no text sits on a backplate over art`, async ({
				page
			}) => {
				await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
				await expect(page.locator('.dcg-ambient').first()).toBeAttached();
				const art = await page.evaluate(() =>
					[...document.querySelectorAll('*')].flatMap((el) => {
						if (!el.checkVisibility()) return [];
						const name = `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`;
						const found: string[] = [];
						// Decorative pictures: drawn layers that assistive technology skips
						if (
							['CANVAS', 'IMG', 'VIDEO', 'PICTURE'].includes(el.tagName) &&
							el.closest('[aria-hidden="true"]')
						) {
							found.push(name);
						}
						for (const pseudo of [null, '::before', '::after']) {
							const cs = getComputedStyle(el, pseudo);
							if (pseudo && cs.content === 'none') continue;
							if (cs.backgroundImage !== 'none') found.push(`${name}${pseudo ?? ''}`);
						}
						return found;
					})
				);
				expect(art).toEqual([]);
			});
		}
	});
}

test('AmbientBackground does not run in forced colours', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	await page.goto(`${BASE}/game`, { waitUntil: 'networkidle' });
	await expect(running(page)).toHaveAttribute('data-running', 'false');
	await page.emulateMedia({ forcedColors: 'none' });
	await expect(running(page)).toHaveAttribute('data-running', 'true');
});

test('GameLayout stops the page scrolling while it is on screen', async ({ page }) => {
	await page.goto(`${BASE}/game/play`, { waitUntil: 'networkidle' });
	expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
	await expect(page.getByRole('status')).toHaveText('Shuffling the deck');
});

for (const path of ['/game/static', '/game/error']) {
	test(`${path} passes axe`, async ({ page }) => {
		await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		const results = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze();
		expect(
			results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
		).toEqual([]);
	});
}
