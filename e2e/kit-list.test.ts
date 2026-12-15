/**
 * ListRow's keyboard: a link row is one Tab stop that Enter follows; a checkbox row is one Tab
 * stop that Space checks, its focus marks on the row.
 */
import { test, expect } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit`;

test('Tab reaches a link row, and Enter follows it', async ({ page }) => {
	await page.goto(`${URL}#list`, { waitUntil: 'networkidle' });
	const rows = page.locator('#list a.dcg-row');
	await rows.first().focus();
	await page.keyboard.press('Tab');
	await expect(rows.nth(1)).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/#list$/);
});

test('Space checks a checkbox row, and the row draws the focus marks', async ({ page }) => {
	await page.goto(`${URL}#list`, { waitUntil: 'networkidle' });
	const box = page.getByRole('checkbox', { name: 'Last Word Link 5' });
	await page.getByRole('checkbox', { name: 'Toxins of the Trade Link 4' }).focus();
	await page.keyboard.press('Tab');
	await expect(box).toBeFocused();
	await expect(box).not.toBeChecked();
	await page.keyboard.press('Space');
	await expect(box).toBeChecked();
	const row = page.locator('label', { has: box });
	expect(await row.evaluate((el) => getComputedStyle(el, '::after').content)).not.toBe('none');
	await expect(row).toHaveAttribute('data-dc-focus', 'within');
});
