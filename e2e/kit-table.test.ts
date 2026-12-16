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

test('wide: a table, its head shown and a row a line', async ({ page }) => {
	const table = await open(page, 1440);
	expect(await table.evaluate((el) => getComputedStyle(el).display)).toBe('table');
	await expect(table.locator('thead th').nth(1)).toBeVisible();
	const row = table.locator('tbody tr').nth(2);
	const tops = await row
		.locator('th, td')
		.evaluateAll((cells) => cells.map((c) => Math.round(c.getBoundingClientRect().top)));
	expect(new Set(tops).size).toBe(1);
});

test('wide: a chosen row and its refusal keep the columns, its edge drawn inside the row', async ({
	page
}) => {
	const table = await open(page, 1440);
	const lefts = (sel: string) =>
		table
			.locator(sel)
			.first()
			.locator(':scope > *')
			.evaluateAll((cells) => cells.map((c) => Math.round(c.getBoundingClientRect().left)));
	const head = await lefts('thead tr');
	expect(await lefts('tbody tr:has(:checked)')).toEqual(head);
	expect(await lefts('tbody tr:not(:has(:checked)):not(.dcg-ledger__says)')).toEqual(head);
});

test('narrow: each row stacks, its cells named by their columns, its box apart from its name', async ({
	page
}) => {
	const table = await open(page, 390);
	expect(await table.evaluate((el) => getComputedStyle(el).display)).toBe('block');
	const row = table.locator('tbody tr').nth(2);
	const kind = row.locator('td[data-key="Kind"]');
	expect(await kind.evaluate((el) => getComputedStyle(el, '::before').content)).toBe('"Kind" / ""'); // drawn, and not said again: the column head says it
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

test('narrower than 20rem: the box stands on a line of its own over the name', async ({ page }) => {
	const table = await open(page, 320);
	const row = table.locator('tbody tr').nth(2);
	const [box, name] = await Promise.all([
		row.locator('.dcg-ledger__pick').boundingBox(),
		row.locator('th').boundingBox()
	]);
	expect(name!.y).toBeGreaterThanOrEqual(box!.y + box!.height - 1);
	expect(Math.abs(name!.x - box!.x)).toBeLessThanOrEqual(1);
});

test('plain, stacked: words take their line, and a link keeps its target without a taller line', async ({
	page
}) => {
	await open(page, 390);
	const plain = page.locator('#table [data-dc="table"]').nth(1);
	const row = plain.locator('tbody tr').first();
	const height = async (sel: string) => (await row.locator(sel).first().boundingBox())!.height;
	const target = 44;
	expect(await height('th')).toBeLessThan(target);
	expect(await height('td[data-key="Who"]')).toBeLessThan(target);
	expect(await height('td[data-key="Who"] a')).toBeGreaterThanOrEqual(target);
});

test('stacked, 320px with the text doubled: a word no line can hold breaks, in a name, a link and a cell', async ({
	page
}) => {
	await open(page, 320);
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	const word = 'Undermarketcatacombsofthegloam';
	// A plain row's name (a time), its link (a QuietLink) and its words, each one long word
	const plain = page.locator('#table [data-dc="table"]').nth(1);
	await plain
		.locator('tbody tr')
		.first()
		.evaluate((row, word) => {
			row.querySelector('th time')!.textContent = word;
			row.querySelector('td[data-key="Who"] .dcg-quiet-link__words')!.textContent = word;
			const what = row.querySelector('td[data-key="What"]')!;
			(what.querySelector('.dcg-ledger__words') ?? what).textContent = word;
		}, word);
	await page.waitForTimeout(100);
	for (const table of [plain, page.locator('#table [data-dc="table"]').first()]) {
		const past = await table.evaluate((frame) => {
			const edge = frame.getBoundingClientRect().right;
			const past: string[] = [];
			const walker = document.createTreeWalker(frame.querySelector('tbody')!, NodeFilter.SHOW_TEXT);
			for (let node = walker.nextNode(); node; node = walker.nextNode()) {
				const range = document.createRange();
				range.selectNodeContents(node);
				if ([...range.getClientRects()].some((r) => r.right > edge + 1))
					past.push(`${node.parentElement!.tagName}: ${node.textContent!.trim().slice(0, 30)}`);
			}
			return past;
		});
		expect(past).toEqual([]);
	}
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const width of [1280, 390]) {
	test(`${width}px: a name of three letters is a link 44 by 44, its words at the cell's start`, async ({
		page
	}) => {
		await open(page, width);
		const name = page.locator('#table tbody th').filter({ hasText: /^Vat$/ });
		const link = name.locator('a');
		const box = (await link.boundingBox())!;
		expect(box.width).toBeGreaterThanOrEqual(44);
		expect(box.height).toBeGreaterThanOrEqual(44);
		// The words stand where they stood: at the link's start, which is the cell's
		const words = await link.evaluate((a) => {
			const range = document.createRange();
			range.selectNodeContents(a);
			return range.getBoundingClientRect().left;
		});
		expect(Math.abs(words - box.x)).toBeLessThanOrEqual(1);
		const cell = (await name.boundingBox())!;
		const inset = await name.evaluate((th) => parseFloat(getComputedStyle(th).paddingLeft));
		expect(Math.abs(box.x - (cell.x + inset))).toBeLessThanOrEqual(1);
	});
}

// Review of the Ops step: the drawn mark took the pointer, so a click by a test landed on it
for (const width of [1280, 390]) {
	test(`${width}px: a row's box and a list's checkbox row take a click themselves`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL.replace('#table', ''), { waitUntil: 'networkidle' });
		const box = page.locator('#table').getByRole('checkbox', { name: 'Choose Dimm City' });
		await box.check({ timeout: 2000 });
		await expect(box).toBeChecked();
		await box.uncheck({ timeout: 2000 });
		await expect(box).not.toBeChecked();
		const row = page.getByRole('checkbox', { name: 'Toxins of the Trade Link 4' });
		await row.check({ timeout: 2000 });
		await expect(row).toBeChecked();
	});
}

// Review of the Ops step: a box ticked before the page's scripts have run was unticked as they
// drew the table. The tick is kept, a row's box and a list's checkbox row alike
test("a tick made before the page's scripts run is kept when they do", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	const held: (() => Promise<void>)[] = [];
	let holding = true;
	await page.route(
		(url) => /\.(js|ts|svelte)(\?|$)/.test(url.pathname) || url.pathname.includes('/@'),
		async (route) => {
			if (!holding) return route.continue();
			await new Promise<void>((go) => held.push(async () => (await route.continue(), go())));
		}
	);
	await page.goto(URL.replace('#table', ''), { waitUntil: 'commit' });
	const box = page.locator('#table').getByRole('checkbox', { name: 'Choose Dimm City' });
	const row = page.getByRole('checkbox', { name: 'Toxins of the Trade Link 4' });
	const chosen = page.locator('#table').getByRole('checkbox', { name: 'Choose The Burrows' });
	await expect(box).toBeAttached();
	await expect(chosen).toBeChecked(); // as the server drew it
	await box.check();
	await row.check();
	await chosen.uncheck();
	holding = false;
	for (const go of held.splice(0)) await go();
	// The scripts have drawn the page once Svelte keeps its own note on a box
	await page.waitForFunction(() =>
		[...document.querySelectorAll('#table input, #list input')].every(
			(box) => Object.getOwnPropertySymbols(box).length > 0
		)
	);
	await page.waitForTimeout(500);
	await expect(box).toBeChecked();
	await expect(row).toBeChecked();
	await expect(chosen).not.toBeChecked();
});

for (const width of [1280, 320]) {
	test(`a 300-letter word in a cell, a name and a link breaks, at ${width}px: nothing scrolls sideways`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL, { waitUntil: 'networkidle' });
		const word = 'Undermarketcatacombs'.repeat(15);
		await page.evaluate((word) => {
			const table = document.querySelector('#table');
			const set = (selector: string) => {
				const el = table?.querySelector(selector);
				if (!el) throw new Error(`no ${selector}`);
				const text = [...el.childNodes].find(
					(n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()
				);
				(text ?? el).textContent = word;
			};
			set('tbody td .dcg-ledger__words');
			set('tbody th a');
			set('tbody td [data-dc="quiet-link"] .dcg-quiet-link__words');
		}, word);
		await page.waitForTimeout(200);
		const report = await page.evaluate(() => ({
			page: document.documentElement.scrollWidth - window.innerWidth,
			frames: [...document.querySelectorAll('#table [data-dc="table"]')].map((frame) => {
				const table = frame.querySelector('table')!;
				return Math.round(
					table.getBoundingClientRect().right - frame.getBoundingClientRect().right
				);
			})
		}));
		expect(report.page).toBeLessThanOrEqual(0);
		for (const over of report.frames) expect(over).toBeLessThanOrEqual(0);
	});
}
