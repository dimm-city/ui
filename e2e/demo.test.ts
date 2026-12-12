import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const [path, colorScheme] of [
	['/', 'light'],
	['/', 'dark'],
	['/reference/actions', 'light'],
	['/reference/actions', 'dark']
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
