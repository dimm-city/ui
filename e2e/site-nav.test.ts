/*
 * The site's navigation: the sidebar marks the current page, the filter narrows the list, the
 * drawer on a phone traps focus, closes on Escape and returns focus, a skip link reaches the
 * content, every page has previous/next, and nothing overflows at 320px.
 */
import { expect, test } from '@playwright/test';

const BASE = 'http://localhost:4319';

test('the sidebar marks the current page and the filter narrows the list', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${BASE}/reference/forms`, { waitUntil: 'networkidle' });
	const side = page.locator('.site-side');
	await expect(side.locator('[aria-current="page"]')).toHaveText('Form controls');
	await side.getByLabel('Filter pages').fill('hud');
	await expect(side.locator('.site-link')).toHaveText(['Hud']);
	await side.getByLabel('Filter pages').fill('zzz');
	await expect(side.getByRole('status')).toHaveText('No page matches.');
});

test('previous and next follow the route list', async ({ page }) => {
	await page.goto(`${BASE}/game/hud`, { waitUntil: 'networkidle' });
	const pager = page.getByRole('navigation', { name: 'Previous and next page' });
	await expect(pager.locator('a')).toHaveText([/GameCard/, /ToastRegion/]);
});

test('the skip link moves focus to the content', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${BASE}/reference/forms`, { waitUntil: 'networkidle' });
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	await expect(page.locator('#content')).toBeFocused();
});

test('the drawer traps focus, closes on Escape and returns focus to the Menu button', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 800 });
	await page.goto(`${BASE}/reference/forms`, { waitUntil: 'networkidle' });
	await expect(page.locator('.site-side')).toBeHidden();
	const menu = page.getByRole('button', { name: 'Menu' });
	await menu.click();
	const drawer = page.getByRole('dialog', { name: 'Pages' });
	await expect(drawer).toBeVisible();
	for (let i = 0; i < 40; i++) {
		await page.keyboard.press('Tab');
		const where = await page.evaluate(() => {
			const a = document.activeElement;
			return a === document.body || !!a?.closest('dialog[open]');
		});
		expect(where, `Tab ${i + 1}`).toBe(true);
	}
	await page.keyboard.press('Escape');
	await expect(drawer).toBeHidden();
	await expect(menu).toBeFocused();
});

for (const path of [
	'/',
	'/game',
	'/game/dice',
	'/game/hud',
	'/game/toasts',
	'/reference/actions',
	'/reference/containers',
	'/reference/focus-room',
	'/reference/forms',
	'/reference/google-signin',
	'/reference/links'
]) {
	test(`${path} does not overflow at 320px`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 800 });
		await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
		const over = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(over).toBeLessThanOrEqual(0);
	});
}

test('home does not overflow at 375px with 200% text', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 800 });
	await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	const over = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(over).toBeLessThanOrEqual(0);
});

test('the chrome follows the page look, and /game/play has a way back', async ({ page }) => {
	await page.goto(`${BASE}/reference/forms`, { waitUntil: 'networkidle' });
	await expect(page.locator('.site')).toHaveAttribute('data-dc-theme', 'system');
	await page.goto(`${BASE}/game/play`, { waitUntil: 'networkidle' });
	await page.getByRole('link', { name: 'Back to Game components' }).click();
	await expect(page).toHaveURL(/\/game$/);
});

test('the bar offers the page its looks, and paper follows the reader to the next page', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${BASE}/reference/forms`, { waitUntil: 'networkidle' });
	const looks = page.getByRole('navigation', { name: 'Look' });
	await expect(looks.locator('[aria-current]')).toHaveText('System');
	await looks.getByRole('link', { name: 'Paper' }).click();
	await expect(page.locator('.site')).toHaveAttribute('data-dc-theme', 'paper');
	await expect(looks.locator('[aria-current]')).toHaveText('Paper');
	await page.locator('.site-side').getByRole('link', { name: 'Combobox' }).click();
	await expect(page).toHaveURL(/\/reference\/combobox\?theme=paper$/);
	await expect(page).toHaveTitle(/Combobox/);
	// A page that shows every look itself offers none
	await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
	await expect(page.getByRole('navigation', { name: 'Look' })).toHaveCount(0);
	await expect(page).toHaveTitle('Tokens and themes | @dimm-city/ui');
});

test("the current page's sections are listed under its name, and one opens clear of the bar", async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`${BASE}/game/kit`, { waitUntil: 'networkidle' });
	const sections = page.locator('.site-side').getByRole('list', { name: 'On this page' });
	await expect(sections.getByRole('link')).toHaveCount(44);
	await sections.getByRole('link', { name: 'Reading' }).click();
	await expect(page).toHaveURL(/#reading$/);
	const top = await page.locator('#reading').evaluate((el) => el.getBoundingClientRect().top);
	const bar = await page.locator('.site-bar').evaluate((el) => el.getBoundingClientRect().bottom);
	expect(top).toBeGreaterThanOrEqual(bar);
	expect(top).toBeLessThan(bar + 40);
});
