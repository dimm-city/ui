/**
 * A link Button inside a Notice (the Console Hub's empty state) keeps its own label colour: the
 * Notice colours the links of its words, and a page may colour its bare `a`, but neither reaches
 * the button, at rest or under the pointer. Run in the same look with and without a host rule.
 */
import { test, expect, type Page } from '@playwright/test';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit`;
const BUTTON = '[data-testid="notice-button"]';

/** The button's label colour, what the tokens give a primary label, and the link colour */
async function colours(page: Page) {
	return page.locator(BUTTON).evaluate((el) => {
		const resolve = (token: string) => {
			const probe = document.createElement('span');
			probe.style.color = `var(${token})`;
			document.body.append(probe);
			const colour = getComputedStyle(probe).color;
			probe.remove();
			return colour;
		};
		return {
			actual: getComputedStyle(el).color,
			expected: resolve('--dc-text-on-accent'),
			linkColour: resolve('--dc-link')
		};
	});
}

test.describe('a link Button in a Notice', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto(URL);
		await page.locator(BUTTON).scrollIntoViewIfNeeded();
	});

	test('keeps the label colour of a primary button', async ({ page }) => {
		const { actual, expected, linkColour } = await colours(page);
		expect(actual).toBe(expected);
		expect(actual).not.toBe(linkColour);
	});

	for (const [name, css] of [
		['a bare a rule in no layer', 'a { color: rgb(255, 0, 0); }'],
		['a bare a rule with :hover and :visited', 'a, a:visited, a:hover { color: rgb(255, 0, 0); }'],
		['a bare a rule in a cascade layer', '@layer host { a { color: rgb(255, 0, 0); } }']
	] as const) {
		test(`holds against ${name}`, async ({ page }) => {
			const before = await colours(page);
			await page.addStyleTag({ content: css });
			const after = await colours(page);
			expect(after.actual).toBe(before.expected);
			await page.locator(BUTTON).hover();
			const hovered = await page.locator(BUTTON).evaluate((el) => getComputedStyle(el).color);
			expect(hovered).not.toBe('rgb(255, 0, 0)');
		});
	}
});
