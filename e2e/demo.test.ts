import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const [path, colorScheme] of [
	['/', 'light'],
	['/', 'dark'],
	['/reference/actions', 'light'],
	['/reference/actions', 'dark'],
	['/game', 'light'],
	['/reference/containers', 'light'],
	['/reference/containers', 'dark']
] as const) {
	test(`${path} has no axe violations (system ${colorScheme})`, async ({ page }) => {
		await page.emulateMedia({ colorScheme });
		await page.goto(`http://localhost:4319${path}`);
		await page.evaluate(() => document.fonts.ready);
		const results = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze();
		expect(
			results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
		).toEqual([]);
	});
}

test('/game: a status and an error toast pass axe, and the error dismisses', async ({ page }) => {
	await page.goto('http://localhost:4319/game', { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
	await page.getByRole('button', { name: 'Show a status' }).click();
	await expect(page.getByRole('status').filter({ hasText: 'Save deleted' })).toBeVisible();
	await page.getByRole('button', { name: 'Show an error' }).click();
	const alert = page.getByRole('alert');
	await expect(alert).toContainText('The game file could not be read');
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
		.analyze();
	expect(
		results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
	).toEqual([]);
	await alert.getByRole('button', { name: 'Dismiss' }).click();
	await expect(alert).toHaveText('');
});
