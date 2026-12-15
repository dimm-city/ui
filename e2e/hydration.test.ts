/**
 * What a person chooses before the page's scripts have run is kept when they do: a Slot's
 * select. The scripts are held back, the controls changed, then the scripts let through; once
 * Svelte has hydrated the page the controls say what the person chose, as the Table's ticks do
 * (kit-table.test.ts).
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
