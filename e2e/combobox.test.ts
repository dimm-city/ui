/**
 * Combobox on /reference/combobox: axe in each look; the keyboard (type, Down, Up, Enter, Escape);
 * own words sent with Enter; the open list moves nothing, so a press on the next control lands; a
 * tap takes an option; with JavaScript off it is a text field the form
 * sends; at 320px with text at 200% nothing overflows, an option is a 44px target, and the list
 * scrolls inside its own height.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGE = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/reference/combobox`;

async function open(page: Page, query = '') {
	await page.goto(`${PAGE}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

const species = (page: Page) => page.getByRole('combobox', { name: 'Species', exact: true });

for (const [theme, colorScheme] of [
	['system', 'light'],
	['system', 'dark'],
	['paper', 'light'],
	['print', 'light'],
	['neon', 'dark'],
	['brand', 'dark']
] as const) {
	test(`Combobox (${theme}, ${colorScheme}) has no axe violations, with its list open`, async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme });
		await open(page, `?theme=${theme}`);
		await species(page).fill('spor');
		await page.keyboard.press('ArrowDown');
		await expect(page.getByRole('listbox', { name: 'Species' })).toBeVisible();
		const results = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze();
		expect(
			results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
		).toEqual([]);
	});
}

test('with the keyboard: type, Down, Up and Enter take an option; the line says so', async ({
	page
}) => {
	await open(page);
	const input = species(page);
	await input.focus();
	await page.keyboard.type('spor');
	await expect(input).toHaveAttribute('aria-expanded', 'true');
	await expect(page.getByRole('option')).toHaveText([
		'Sporos',
		'Sporos, monkey kind',
		'Sporos, cat kind',
		'Sporos, rabbit kind'
	]);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowUp');
	const highlighted = page.getByRole('option', { selected: true });
	await expect(highlighted).toHaveText('Sporos');
	await expect(input).toHaveAttribute(
		'aria-activedescendant',
		(await highlighted.getAttribute('id'))!
	);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(input).toHaveValue('Sporos, monkey kind');
	await expect(input).toBeFocused();
	await expect(input).toHaveAttribute('aria-expanded', 'false');
	// Enter took the option: the form was not sent
	await expect(page).toHaveURL(PAGE);
	await expect(page.getByTestId('form').getByText('From the list.')).toBeVisible();
});

test('Escape closes the list and keeps the text; own words and Enter send the form', async ({
	page
}) => {
	await open(page);
	const input = species(page);
	await input.focus();
	await page.keyboard.type('Spor');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Escape');
	await expect(input).toHaveAttribute('aria-expanded', 'false');
	await expect(input).toHaveValue('Spor');
	// Typing opens the list again, with nothing highlighted: Enter sends the typed text
	await page.keyboard.type('o');
	await expect(input).toHaveAttribute('aria-expanded', 'true');
	await expect(page.getByRole('option', { selected: true })).toHaveCount(0);
	await expect(page.getByTestId('form').getByText('Your own words.')).toBeVisible();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\?species=Sporo$/);
	await expect(page.getByTestId('sent')).toHaveText('Sent: “Sporo”');
});

test('the open list moves nothing: a press on the button under the field lands', async ({
	page
}) => {
	await open(page);
	const input = species(page);
	const send = page.getByRole('button', { name: 'Send' });
	await input.focus();
	await page.keyboard.type('gorp');
	await expect(page.getByRole('option')).toHaveText(['Gorpuloni']);
	const where = (await send.boundingBox())!.y;
	await page.keyboard.press('Escape');
	await expect(input).toHaveAttribute('aria-expanded', 'false');
	expect((await send.boundingBox())!.y).toBe(where);
	// Alt+Down opens it again; the press leaves the field, which closes the list, and the button
	// stays where it was pressed
	await page.keyboard.press('Alt+ArrowDown');
	await expect(page.getByRole('option')).toHaveText(['Gorpuloni']);
	await expect(page.getByRole('option', { selected: true })).toHaveCount(0);
	await send.click();
	await expect(page).toHaveURL(/\?species=gorp$/);
});

test('a tap takes an option, and the field keeps the focus', async ({ browser }) => {
	const context = await browser.newContext({
		hasTouch: true,
		viewport: { width: 375, height: 700 }
	});
	const page = await context.newPage();
	await open(page);
	const input = species(page);
	await input.tap();
	await page.keyboard.type('kind');
	await page.getByRole('option', { name: 'Sporos, cat kind' }).tap();
	await expect(input).toHaveValue('Sporos, cat kind');
	await expect(input).toBeFocused();
	await expect(page.getByRole('listbox', { name: 'Species' })).toBeHidden();
	await context.close();
});

test('without JavaScript it is a text field, and the form sends what was typed', async ({
	browser
}) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto(PAGE);
	const input = page.getByRole('textbox', { name: 'Species', exact: true });
	await expect(input).not.toHaveAttribute('role', 'combobox');
	await expect(input).not.toHaveAttribute('aria-expanded');
	await input.fill('Gorpuloni');
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page).toHaveURL(/\?species=Gorpuloni$/);
	await context.close();
});

for (const [width, text] of [
	[320, '200%'],
	[375, '200%'],
	[1440, '100%']
] as const) {
	test(`at ${width}px with text at ${text} nothing overflows, and an option is a 44px target`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await open(page);
		await page.addStyleTag({ content: `html { font-size: ${text} }` });
		const input = page.getByRole('combobox', { name: 'Species, narrow' });
		await input.focus();
		await page.keyboard.press('ArrowDown');
		const list = page.getByRole('listbox', { name: 'Species, narrow' });
		await expect(list).toBeVisible();
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
		).toBeLessThanOrEqual(0);
		// The list scrolls inside its own height, and runs past neither side of its column
		expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
		expect(await list.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
		const column = (await page.getByTestId('narrow').boundingBox())!;
		const box = (await list.boundingBox())!;
		expect(box.x).toBeGreaterThanOrEqual(column.x - 1);
		expect(box.x + box.width).toBeLessThanOrEqual(column.x + column.width + 1);
		for (const option of await list.getByRole('option').all()) {
			const { height } = (await option.boundingBox())!;
			expect(height).toBeGreaterThanOrEqual(44);
		}
		// The last option is reached with the keyboard and scrolled into view
		await page.keyboard.press('ArrowUp');
		await page.keyboard.press('ArrowUp');
		for (let step = 0; step < 12; step += 1) await page.keyboard.press('ArrowDown');
		const last = list.getByRole('option').last();
		await expect(last).toHaveAttribute('aria-selected', 'true');
		await expect(last).toBeInViewport();
	});
}
