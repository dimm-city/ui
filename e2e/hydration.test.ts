/**
 * What a person chooses or types before the page's scripts have run is kept when they do: a
 * Slot's select, a Field's select, text and textarea, a Combobox's text. The scripts are held
 * back, the controls changed, then the scripts let through; once Svelte has hydrated the page
 * the controls say what the person chose, as the Table's ticks do (kit-table.test.ts). A text
 * and a textarea were kept by Svelte already; a select was not.
 */
import { test, expect, type Page } from '@playwright/test';

const ORIGIN = process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319';

/** Opens a page with its scripts held back; the returned function lets them through */
async function heldBack(page: Page, path: string) {
	const held: (() => Promise<void>)[] = [];
	let holding = true;
	await page.route(
		(url) => /\.(js|ts|svelte)(\?|$)/.test(url.pathname) || url.pathname.includes('/@'),
		async (route) => {
			if (!holding) return route.continue();
			await new Promise<void>((go) => held.push(async () => (await route.continue(), go())));
		}
	);
	await page.goto(`${ORIGIN}${path}`, { waitUntil: 'commit' });
	return async (hydrated: string) => {
		holding = false;
		for (const go of held.splice(0)) await go();
		// The page's scripts have run: every file is in, and Svelte has bound the controls (its
		// own note on a select, `__value`, and on any element, a symbol)
		await page.waitForLoadState('networkidle');
		await page.waitForFunction((selector) => {
			const all = [...document.querySelectorAll(selector)];
			return (
				all.length > 0 &&
				all.every((el) =>
					el instanceof HTMLSelectElement
						? '__value' in el
						: Object.getOwnPropertySymbols(el).length > 0
				)
			);
		}, hydrated);
		await page.waitForTimeout(500);
	};
}

test("a Slot's choice made before the scripts run is kept, and its onchange hears it", async ({
	page
}) => {
	const release = await heldBack(page, '/game/kit');
	const left = page.locator('#slot select[name="aug-left-eye"]');
	const right = page.locator('#slot select[name="aug-right-eye"]');
	await expect(left).toHaveValue('lens'); // as the server drew them
	await expect(right).toHaveValue('');
	await left.selectOption('night');
	await right.selectOption('lens');
	await release('#slot select');
	await expect(left).toHaveValue('night');
	await expect(right).toHaveValue('lens');
	// The slot is drawn by what it holds now: the right eye is filled
	await expect(page.locator('#slot label:has(select[name="aug-right-eye"])')).toHaveClass(
		/dcg-slot--filled/
	);
	await expect(page.locator('#slot')).toHaveAttribute('data-changed', 'night');
});

test("a Field's select, text and textarea keep what was chosen and typed before the scripts run", async ({
	page
}) => {
	const release = await heldBack(page, '/reference/forms');
	const speed = page.getByRole('combobox', { name: 'Reading speed' });
	const journal = page.getByRole('combobox', { name: 'Journal', exact: true });
	const name = page.getByRole('textbox', { name: 'Your name' });
	const notes = page.getByRole('textbox', { name: 'Journal entry' });
	await expect(speed).toHaveValue('normal');
	await speed.selectOption('fast');
	await journal.selectOption('skip');
	await name.fill('Mox Ashgrin');
	await notes.fill('The rain stopped.');
	await release('select, textarea');
	await expect(speed).toHaveValue('fast');
	await expect(journal).toHaveValue('skip');
	await expect(name).toHaveValue('Mox Ashgrin');
	await expect(notes).toHaveValue('The rain stopped.');
});

test("a Combobox's text typed before the scripts run is kept", async ({ page }) => {
	const release = await heldBack(page, '/reference/combobox');
	const species = page
		.getByRole('textbox', { name: 'Species' })
		.or(page.getByRole('combobox', { name: 'Species' }));
	await species.first().fill('Sporos');
	await release('input[name="species"]');
	await expect(species.first()).toHaveValue('Sporos');
});

test('a Fold opened or shut before the scripts run stays as the person left it, with no animation', async ({
	page
}) => {
	const release = await heldBack(page, '/game/kit');
	const folds = page.locator('#fold details');
	const shut = folds.nth(0); // drawn shut
	const open = folds.nth(1); // drawn open
	await expect(shut).not.toHaveAttribute('open');
	await expect(open).toHaveAttribute('open', '');
	await shut.locator('summary').click(); // the browser opens it itself
	await open.locator('summary').click(); // and shuts this one
	await expect(shut).toHaveAttribute('open', '');
	await expect(open).not.toHaveAttribute('open');
	await release('#fold details');
	await expect(shut).toHaveAttribute('open', '');
	await expect(open).not.toHaveAttribute('open');
	await expect(shut.getByText("A form's fields")).toBeVisible();
	// Nothing animates for it: no press reached the scripts
	await expect(shut).not.toHaveClass(/dcg-fold--pressed/);
	await expect(open).not.toHaveClass(/dcg-fold--pressed/);
	// The bound state is the person's: the next press goes the other way
	await shut.locator('summary').click();
	await expect(shut).not.toHaveAttribute('open');
	await open.locator('summary').click();
	await expect(open).toHaveAttribute('open', '');
});
