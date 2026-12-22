/**
 * Menu in a browser: axe in each look with the list open; the WAI-ARIA menu button keys (Enter,
 * Down and Up on the trigger, Down, Up, Home and End in the list, Escape and Tab); a press outside
 * shuts it; choosing an item shuts it, returns the focus and acts, a disabled one does nothing; at
 * 375px with the text doubled the list stays on screen, nothing scrolls sideways and no word breaks;
 * every item is a 44px target.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = 'http://localhost:4319/game/menu';

async function open(page: Page, query = '') {
	await page.goto(`${URL}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

const focused = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim());

for (const theme of ['', 'paper', 'neon', 'print', 'system'] as const) {
	test(`the open menu passes axe (${theme || 'night'})`, async ({ page }) => {
		await open(page, theme ? `?theme=${theme}` : '');
		await page.getByRole('button', { name: 'More tools' }).click();
		await expect(page.getByRole('menu', { name: 'More tools' })).toBeVisible();
		const { violations } = await new AxeBuilder({ page })
			.include('[data-testid="toolbar"]')
			.include('[role="menu"]')
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze();
		expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual(
			[]
		);
	});
}

test('the menu button keys: open on the first or last item, move round, Escape returns', async ({
	page
}) => {
	await open(page);
	const trigger = page.getByRole('button', { name: 'More tools' });
	await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	await trigger.focus();
	await page.keyboard.press('Enter');
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	expect(await focused(page)).toBe('Save scene');
	await page.keyboard.press('ArrowDown');
	expect(await focused(page)).toBe('Load scene');
	await page.keyboard.press('ArrowDown');
	// A disabled item takes the focus, as the pattern allows
	expect(await focused(page)).toBe('Clear the fog');
	await page.keyboard.press('End');
	expect(await focused(page)).toBe('About the Portal');
	await page.keyboard.press('ArrowDown');
	expect(await focused(page)).toBe('Save scene');
	await page.keyboard.press('ArrowUp');
	expect(await focused(page)).toBe('About the Portal');
	await page.keyboard.press('Home');
	expect(await focused(page)).toBe('Save scene');
	await page.keyboard.press('Escape');
	await expect(page.getByRole('menu', { name: 'More tools' })).toBeHidden();
	await expect(trigger).toBeFocused();
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');

	await page.keyboard.press('ArrowUp');
	expect(await focused(page)).toBe('About the Portal');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('menu', { name: 'More tools' })).toBeHidden();
});

test('choosing an item shuts the menu, returns the focus and acts; a disabled one does nothing', async ({
	page
}) => {
	await open(page);
	const trigger = page.getByRole('button', { name: 'More tools' });
	await trigger.click();
	// aria-disabled: Playwright would wait for it to be enabled
	await page.getByRole('menuitem', { name: 'Clear the fog' }).click({ force: true });
	await expect(page.getByRole('menu', { name: 'More tools' })).toBeVisible();
	await expect(page.getByTestId('chosen')).toHaveText('Chosen: Nothing yet');
	await page.getByRole('menuitem', { name: 'Load scene' }).click();
	await expect(page.getByRole('menu', { name: 'More tools' })).toBeHidden();
	await expect(page.getByTestId('chosen')).toHaveText('Chosen: Load scene');
	await expect(trigger).toBeFocused();

	await trigger.focus();
	await page.keyboard.press('ArrowUp');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/#about$/);
	await expect(page.getByRole('menu', { name: 'More tools' })).toBeHidden();
});

test('a press outside shuts it, and a second press on the trigger too', async ({ page }) => {
	await open(page);
	const trigger = page.getByRole('button', { name: 'More tools' });
	const menu = page.getByRole('menu', { name: 'More tools' });
	await trigger.click();
	await expect(menu).toBeVisible();
	await page.mouse.click(5, 5);
	await expect(menu).toBeHidden();
	await trigger.click();
	await expect(menu).toBeVisible();
	await trigger.click();
	await expect(menu).toBeHidden();
});

test('375px with the text doubled: on screen, no sideways scroll, no word broken, 44px items', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 700 });
	await open(page, '?theme=paper');
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	for (const name of ['More tools', 'Start tools']) {
		await page.getByRole('button', { name }).click();
		const menu = page.getByRole('menu', { name });
		await expect(menu).toBeVisible();
		const box = (await menu.boundingBox())!;
		expect(box.x).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width).toBeLessThanOrEqual(375);
		expect(box.y).toBeGreaterThanOrEqual(0);
		expect(box.y + box.height).toBeLessThanOrEqual(700);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
		).toBeLessThanOrEqual(0);
		const items = await menu.getByRole('menuitem').evaluateAll((els) =>
			els.map((el) => {
				const label = el.querySelector('.dcg-menu__label') as HTMLElement;
				return {
					height: el.getBoundingClientRect().height,
					broken: label.scrollWidth > label.clientWidth + 1
				};
			})
		);
		for (const item of items) {
			expect(item.height).toBeGreaterThanOrEqual(44);
			expect(item.broken).toBe(false);
		}
		await page.keyboard.press('Escape');
		await page.mouse.click(5, 5);
	}
});

test('without anchor positioning the list is centred: the fallback rule gives margin auto', async ({
	page
}) => {
	await open(page);
	// Chromium has anchor positioning and cannot be told to drop it, so the rule inside
	// `@supports not (position-area: …)` is read from the stylesheet and applied outright with
	// the anchor placement taken off: that is the box such a browser draws
	const found = await page.evaluate(() => {
		let css = '';
		const walk = (rules: CSSRuleList) => {
			for (const rule of rules) {
				if (rule instanceof CSSSupportsRule && /not\s*\(\s*position-area/.test(rule.conditionText))
					for (const inner of rule.cssRules)
						if (inner.cssText.includes('dcg-menu__list')) css = inner.cssText;
			}
		};
		for (const sheet of document.styleSheets) {
			try {
				walk(sheet.cssRules);
			} catch {
				/* cross-origin sheet */
			}
		}
		if (css) {
			const style = document.createElement('style');
			style.textContent = `${css} .dcg-menu__list { position-area: none !important; }`;
			document.head.append(style);
		}
		return css;
	});
	expect(found).toContain('margin: auto');
	await page.getByRole('button', { name: 'More tools' }).click();
	const menu = page.getByRole('menu', { name: 'More tools' });
	await expect(menu).toBeVisible();
	const box = (await menu.boundingBox())!;
	const view = await page.evaluate(() => ({
		width: document.documentElement.getBoundingClientRect().width,
		height: innerHeight
	}));
	expect(Math.abs(box.x + box.width / 2 - view.width / 2)).toBeLessThanOrEqual(1);
	expect(Math.abs(box.y + box.height / 2 - view.height / 2)).toBeLessThanOrEqual(1);
});

test('Tab from inside the list shuts it and the focus goes on to the element after the trigger', async ({
	page
}) => {
	await open(page);
	const trigger = page.getByRole('button', { name: 'Start tools' });
	await trigger.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('menu', { name: 'Start tools' })).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('menu', { name: 'Start tools' })).toBeHidden();
	await expect(page.getByRole('button', { name: 'Close the table' })).toBeFocused();
});
