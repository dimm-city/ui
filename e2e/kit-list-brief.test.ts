/**
 * List `brief`: a narrow list beside an open pane draws its rows' titles and meta, no line.
 */
import { test, expect } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit#list`;

test('a brief list draws no line, and its rows keep their title and meta', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	const brief = page.getByTestId('list-brief');
	await expect(brief.locator('.dcg-row__line').first()).toBeHidden();
	await expect(brief.locator('.dcg-row__title').first()).toBeVisible();
	await expect(brief.locator('.dcg-row__meta').first()).toBeVisible();
	// A list that is not brief still draws its lines
	await expect(page.locator('#list .dcg-row__line').first()).toBeVisible();
});
