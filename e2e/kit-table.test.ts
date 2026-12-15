/**
 * Table in a browser: a table where it fits; under 40rem of its own width each row stacks, its
 * cells named by their columns, with a small space between its box and its name; a chosen row's
 * refusal reads with it.
 */
import { test, expect, type Page } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit#table`;

async function open(page: Page, width: number) {
	await page.setViewportSize({ width, height: 900 });
	await page.goto(URL, { waitUntil: 'networkidle' });
	return page.locator('[data-testid="ledger-chosen"]');
}

test('in 60rem: a table, its head shown and a row a line', async ({ page }) => {
	const table = await open(page, 1440);
	// The kit's column is narrow: the specimen is given the room a list screen's panel has
	await page.locator('#table').evaluate((el) => (el.style.inlineSize = '60rem'));
	expect(await table.evaluate((el) => getComputedStyle(el).display)).toBe('table');
	await expect(table.locator('thead th').nth(1)).toBeVisible();
	const row = table.locator('tbody tr').nth(2);
	const tops = await row
		.locator('th, td')
		.evaluateAll((cells) => cells.map((c) => Math.round(c.getBoundingClientRect().top)));
	expect(new Set(tops).size).toBe(1);
});

test('narrow: each row stacks, its cells named by their columns, its box apart from its name', async ({
	page
}) => {
	const table = await open(page, 390);
	expect(await table.evaluate((el) => getComputedStyle(el).display)).toBe('block');
	const row = table.locator('tbody tr').nth(2);
	const kind = row.locator('td[data-key="Kind"]');
	expect(await kind.evaluate((el) => getComputedStyle(el, '::before').content)).toBe('"Kind"');
	const name = row.locator('th');
	const [box, words] = await Promise.all([
		row.locator('.dcg-ledger__pick').boundingBox(),
		name.locator('a').boundingBox()
	]);
	// Review 21: a small space between the box's cell and the name
	expect(words!.x - (box!.x + box!.width)).toBeGreaterThanOrEqual(8);
	// The cells stand under the name, not beside it
	expect((await kind.boundingBox())!.y).toBeGreaterThan(words!.y);
});

test('a refused row is chosen, and its reason is the row under it and its description', async ({
	page
}) => {
	const table = await open(page, 390);
	const box = table.getByRole('checkbox', { name: 'Choose UniArm 100' });
	await expect(box).toBeChecked();
	await expect(box).toHaveAccessibleDescription(
		'Not made a draft. It is used by: characters who have it installed.'
	);
	const [row, says] = await Promise.all([
		table.locator('tbody tr').nth(0).boundingBox(),
		table.locator('.dcg-ledger__says').boundingBox()
	]);
	expect(Math.abs(says!.y - (row!.y + row!.height))).toBeLessThanOrEqual(1);
});
