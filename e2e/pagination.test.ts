/**
 * Pagination on /reference/pagination: axe in each look; the links move through the list by
 * the address, with the keyboard; an end's link is disabled and takes no focus; nothing
 * overflows at 320px or with text at 200%; in a narrow row the links go under the status.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGE = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/reference/pagination`;

const looks = [
	['system', 'light'],
	['system', 'dark'],
	['paper', 'light'],
	['print', 'light'],
	['neon', 'dark'],
	['brand', 'dark']
] as const;

async function open(page: Page, query = '') {
	await page.goto(`${PAGE}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

for (const [theme, colorScheme] of looks) {
	test(`Pagination (${theme}, ${colorScheme}) has no axe violations`, async ({ page }) => {
		await page.emulateMedia({ colorScheme });
		await open(page, `?theme=${theme}`);
		const results = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze();
		expect(
			results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
		).toEqual([]);
	});
}

test('Next and Previous move through the list by the address, from the keyboard', async ({
	page
}) => {
	await open(page);
	const live = page.getByTestId('live');
	await expect(live).toContainText('Page 1 of 7');

	await live.getByRole('link', { name: 'Next' }).focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\?page=2$/);
	await expect(live).toContainText('Page 2 of 7');

	await live.getByRole('link', { name: 'Previous' }).click();
	await expect(page).toHaveURL(/\?page=1$/);
	await expect(live).toContainText('Page 1 of 7');
});

test('the link at an end of the list is disabled: no address, no focus, and a click goes nowhere', async ({
	page
}) => {
	await open(page);
	const previous = page.getByTestId('first').getByRole('link', { name: 'Previous' });
	await expect(previous).toHaveAttribute('aria-disabled', 'true');
	await expect(previous).not.toHaveAttribute('href');
	expect(
		await previous.evaluate((link: HTMLElement) => {
			link.focus();
			return document.activeElement === link;
		})
	).toBe(false);
	await previous.click({ force: true });
	await expect(page).toHaveURL(PAGE);

	const next = page.getByTestId('last').getByRole('link', { name: 'Next' });
	await expect(next).toHaveAttribute('aria-disabled', 'true');
});

test('a list of one page draws nothing', async ({ page }) => {
	await open(page);
	await expect(page.getByTestId('one')).toHaveCount(0);
	await expect(page.getByRole('navigation', { name: 'Pages of people' })).toBeVisible();
});

for (const [width, text] of [
	[320, '100%'],
	[320, '200%'],
	[375, '200%'],
	[1440, '100%']
] as const) {
	test(`nothing overflows at ${width}px with text at ${text}`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await open(page, '?page=4');
		await page.addStyleTag({ content: `html { font-size: ${text} }` });
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
		).toBeLessThanOrEqual(0);
		for (const id of ['live', 'words', 'narrow', 'compact', 'compact-first']) {
			const nav = page.getByTestId(id);
			expect(
				await nav.evaluate((el) => el.scrollWidth > el.clientWidth + 1),
				`${id} is wider than its room`
			).toBe(false);
			// Both links keep a 44px target
			for (const link of await nav.getByRole('link').all()) {
				const box = (await link.boundingBox())!;
				expect(box.height, `${id}: a link is ${box.height}px high`).toBeGreaterThanOrEqual(44);
			}
		}
	});
}

test('on a wide screen the status and the links share a line, the links at its end', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '?page=4');
	const live = page.getByTestId('live');
	const nav = (await live.boundingBox())!;
	const status = (await live.locator('p').boundingBox())!;
	const previous = (await live.getByRole('link', { name: 'Previous' }).boundingBox())!;
	const next = (await live.getByRole('link', { name: 'Next' }).boundingBox())!;
	expect(Math.abs(status.x - nav.x)).toBeLessThan(2);
	expect(status.x + status.width).toBeLessThan(previous.x);
	expect(previous.x + previous.width).toBeLessThan(next.x);
	// The button's plate stands a few pixels past its face
	expect(nav.x + nav.width - (next.x + next.width)).toBeLessThan(8);
	// One line: the status is beside the links, not above them
	expect(status.y).toBeGreaterThan(previous.y);
	expect(status.y + status.height).toBeLessThan(previous.y + previous.height);
});

for (const [name, viewport, id] of [
	['on a phone', 375, 'live'],
	['in a 300px column of a wide page', 1440, 'narrow']
] as const) {
	test(`${name} the links go under the status`, async ({ page }) => {
		await page.setViewportSize({ width: viewport, height: 900 });
		await open(page, '?page=4');
		const nav = page.getByTestId(id);
		const status = (await nav.locator('p').boundingBox())!;
		const previous = (await nav.getByRole('link', { name: 'Previous' }).boundingBox())!;
		const next = (await nav.getByRole('link', { name: 'Next' }).boundingBox())!;
		expect(status.y + status.height).toBeLessThanOrEqual(previous.y);
		expect(previous.y).toBeLessThanOrEqual(next.y);
	});
}

test('compact: the arrows move through the list from the keyboard; an end has no control', async ({
	page
}) => {
	await open(page);
	const compact = page.getByTestId('compact');
	await expect(compact).toContainText('Page 1 / 7');
	await expect(compact.getByRole('link')).toHaveText(['Next']);
	await compact.getByRole('link', { name: 'Next' }).focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\?page=2$/);
	await expect(compact).toContainText('Page 2 / 7');
	await expect(compact.getByRole('link')).toHaveText(['Previous', 'Next']);
	const last = page.getByTestId('compact-last');
	await expect(last.getByRole('link')).toHaveText(['Previous']);
	await expect(last.locator('[aria-disabled], [tabindex]')).toHaveCount(0);
});

test('compact: the status stands between the arrows, one line on a wide screen', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '?page=4');
	const compact = page.getByTestId('compact');
	const status = (await compact.locator('p').boundingBox())!;
	const previous = (await compact.getByRole('link', { name: 'Previous' }).boundingBox())!;
	const next = (await compact.getByRole('link', { name: 'Next' }).boundingBox())!;
	expect(previous.x + previous.width).toBeLessThanOrEqual(status.x);
	expect(status.x + status.width).toBeLessThanOrEqual(next.x);
	expect(Math.abs(previous.y - next.y)).toBeLessThan(1);
	for (const box of [previous, next]) {
		expect(box.width).toBeGreaterThanOrEqual(44);
		expect(box.height).toBeGreaterThanOrEqual(44);
	}
});

test('compact in a flex row, as a panel foot, takes the whole line', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '?page=4');
	const compact = page.getByTestId('compact');
	const widths = await compact.evaluate((nav) => {
		const row = document.createElement('div');
		row.style.cssText = 'display: flex; flex-wrap: wrap; align-items: center; width: 360px';
		nav.replaceWith(row);
		row.append(nav);
		return { row: row.clientWidth, nav: nav.getBoundingClientRect().width };
	});
	expect(widths.nav).toBe(widths.row);
});

for (const colorScheme of ['dark', 'light'] as const) {
	test(`compact in forced colours (${colorScheme}): both arrows drawn, the end's in GrayText`, async ({
		browser
	}) => {
		const context = await browser.newContext({ forcedColors: 'active', colorScheme });
		const page = await context.newPage();
		await open(page);
		const marks = await page
			.getByTestId('compact-first')
			.locator('.dc-pagination__mark')
			.evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
		expect(marks).toHaveLength(2);
		expect(marks[0]).not.toBe(marks[1]);
		expect(marks.every((c) => c !== 'rgba(0, 0, 0, 0)')).toBe(true);
		await context.close();
	});
}
