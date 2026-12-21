/**
 * Fold's keyboard: its row is one Tab stop, Enter opens and shuts it, and the glyph at its end
 * says which way it is.
 */
import { test, expect } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit#fold`;

test('Enter opens a shut fold and shuts it again, its glyph following', async ({ page }) => {
	await page.goto(URL, { waitUntil: 'networkidle' });
	const fold = page.locator('#fold details').first();
	const row = fold.locator('summary');
	const shut = row.locator('.dcg-fold__when-shut');
	const open = row.locator('.dcg-fold__when-open');
	await row.focus();
	await expect(row).toBeFocused();
	await expect(shut).toBeVisible();
	await expect(open).toBeHidden();
	await expect(fold.getByText("A form's fields")).toBeHidden();
	await page.keyboard.press('Enter');
	await expect(fold).toHaveAttribute('open', '');
	await expect(open).toBeVisible();
	await expect(open).toHaveCSS('rotate', '90deg');
	await expect(shut).toBeHidden();
	await expect(fold.getByText("A form's fields")).toBeVisible();
	await page.keyboard.press('Enter');
	await expect(fold).not.toHaveAttribute('open');
});

test('openChevron up points up only while open, including after reopening', async ({ page }) => {
	await page.goto(URL, { waitUntil: 'networkidle' });
	const row = page.locator('#fold summary').filter({ hasText: 'What it is for' });
	const mark = row.locator('[data-dc-mark="chevron"]:visible');
	await expect(mark).toHaveCSS('rotate', '-90deg');
	await row.press('Enter');
	await expect(mark).toHaveCSS('rotate', 'none');
	await row.press('Enter');
	await expect(mark).toHaveCSS('rotate', '-90deg');
});
