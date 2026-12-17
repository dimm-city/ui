/**
 * The book's pieces on /game/book: one page of specimens (each its anchor). axe in each look
 * (night, paper, neon, print); at 320px with 200% text the page does not scroll sideways and
 * nothing leaves its specimen; in forced colours every sheet still shows its edge; the page
 * hydrates with no console error.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/book`;

/** The anchor of each specimen, one a piece (src/routes/game/book/<Name>Specimen.svelte) */
const ids = [
	'ap-chip',
	'callout',
	'choice-card',
	'class-tag',
	'definition',
	'entry',
	'faction-card',
	'outcomes',
	'roll-table',
	'roll-the-die',
	'section',
	'sheet',
	'skill',
	'skill-chain',
	'specialty-card',
	'specialty-intro',
	'stat-block',
	'stat-strip',
	'steps'
];

const looks = ['', 'paper', 'neon', 'print'] as const;

async function open(page: Page, query = '') {
	await page.goto(`${URL}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

const axe = async (page: Page, include = 'main') =>
	(
		await new AxeBuilder({ page })
			.include(include)
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze()
	).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);

test('every specimen is on the page', async ({ page }) => {
	await open(page);
	await expect(page.getByRole('heading', { level: 1, name: 'Book pieces' })).toBeVisible();
	for (const id of ids) await expect(page.locator(`#${id}.spec`)).toHaveCount(1);
});

for (const look of looks) {
	test(`the book passes axe (${look || 'night'})`, async ({ page }) => {
		await open(page, look ? `?theme=${look}` : '');
		expect(await axe(page)).toEqual([]);
	});
}

for (const look of looks) {
	test(`320px with 200% text (${look || 'night'}): the page does not scroll sideways, nothing leaves its specimen`, async ({
		page
	}) => {
		await page.setViewportSize({ width: 320, height: 800 });
		await open(page, look ? `?theme=${look}` : '');
		await page.addStyleTag({ content: 'html { font-size: 200% }' });
		await page.waitForTimeout(300);
		// What reaches past the page's column, innermost first, so a failure names the piece at fault.
		// (The window's own width is no measure: a scrollbar's gutter can hide a few pixels of overflow.)
		const wide = await page.evaluate(() => {
			const edge = document.querySelector('main')!.getBoundingClientRect().right + 1;
			const past = (el: Element) => el.getBoundingClientRect().right > edge;
			return [...document.querySelectorAll<HTMLElement>('main *')]
				.filter((el) => el.getClientRects().length > 0 && past(el))
				.filter((el) => ![...el.children].some(past))
				.map(
					(el) => `${Math.round(el.getBoundingClientRect().right)}px ${el.outerHTML.slice(0, 120)}`
				);
		});
		expect(wide).toEqual([]);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
		const leaving: string[] = [];
		for (const id of ids) {
			const out = await page.locator(`#${id}`).evaluate((root) => {
				const box = root.getBoundingClientRect();
				return (
					[...root.querySelectorAll<HTMLElement>('*')]
						.filter((el) => el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"]'))
						.filter((el) => getComputedStyle(el).position !== 'absolute')
						// What scrolls in a box of its own is inside that box
						.filter((el) => !el.parentElement?.closest('[data-dc-scroll], pre'))
						.filter((el) => {
							for (let up = el.parentElement; up && up !== root; up = up.parentElement)
								if (getComputedStyle(up).clipPath === 'inset(50%)') return false;
							return true;
						})
						.filter((el) => {
							const r = el.getBoundingClientRect();
							return r.left < box.left - 1 || r.right > box.right + 1;
						})
						.map((el) => el.outerHTML.slice(0, 80))
				);
			});
			leaving.push(...out.map((html) => `${id}: ${html}`));
		}
		expect(leaving).toEqual([]);
	});
}

for (const colorScheme of ['dark', 'light'] as const) {
	test(`forced colours (${colorScheme}): every sheet keeps its edge`, async ({ browser }) => {
		const context = await browser.newContext({ forcedColors: 'active', colorScheme });
		const page = await context.newPage();
		await open(page);
		const sheets = page.locator('.dcg-sheet');
		const count = await sheets.count();
		expect(count).toBeGreaterThan(0);
		for (let i = 0; i < count; i++) {
			const sheet = sheets.nth(i);
			const report = await sheet.evaluate((el) => ({
				border: getComputedStyle(el).borderTopStyle,
				width: parseFloat(getComputedStyle(el).borderTopWidth),
				layers: [
					...el.querySelectorAll(
						':scope > .dcg-sheet__shadow, :scope > .dcg-sheet__line, :scope > .dcg-sheet__fill'
					)
				].map((layer) => getComputedStyle(layer).display)
			}));
			expect(report.border, `sheet ${i}`).not.toBe('none');
			expect(report.width, `sheet ${i}`).toBeGreaterThan(0);
			expect(report.layers, `sheet ${i}`).toEqual(['none', 'none', 'none']);
		}
		await context.close();
	});
}

test('the page hydrates with no console error', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	page.on('pageerror', (e) => errors.push(e.message));
	await open(page);
	// The scripts have run: every file is in, and Svelte has hydrated the page
	await page.waitForLoadState('networkidle');
	await page.waitForTimeout(500);
	expect(errors).toEqual([]);
});
