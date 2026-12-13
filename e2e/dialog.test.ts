/**
 * L4's checks (design §12): Escape closes, Tab stays inside, focus returns to the opener; the
 * fade-out ends before the native close(); an Overlay keeps its stacking order; a Toast shown
 * during a Dialog is drawn above it; Caption and ConfirmDialog answer as documented.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = 'http://localhost:4319/game';

async function open(page: Page) {
	// Record the dialog's opacity at the moment its native close() runs
	await page.addInitScript(() => {
		const close = HTMLDialogElement.prototype.close;
		HTMLDialogElement.prototype.close = function (...args) {
			(window as unknown as { closedAt: string[] }).closedAt ??= [];
			(window as unknown as { closedAt: string[] }).closedAt.push(getComputedStyle(this).opacity);
			return close.apply(this, args);
		};
	});
	await page.goto(URL, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

const inDialog = (page: Page) =>
	page.evaluate(() => !!document.activeElement?.closest('dialog[open]'));

test('Dialog: focus moves in, Tab stays inside, Escape closes after the fade, focus returns', async ({
	page
}) => {
	await open(page);
	const opener = page.getByRole('button', { name: 'Open the rules' });
	await opener.click();
	const dialog = page.getByRole('dialog', { name: 'Rules' });
	await expect(dialog).toBeVisible();
	expect(await inDialog(page)).toBe(true);

	for (let i = 0; i < 8; i++) {
		await page.keyboard.press('Tab');
		expect(await inDialog(page), `Tab ${i + 1}`).toBe(true);
	}
	for (let i = 0; i < 8; i++) {
		await page.keyboard.press('Shift+Tab');
		expect(await inDialog(page), `Shift+Tab ${i + 1}`).toBe(true);
	}

	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(page.getByTestId('dialog-result')).toContainText('Rules closed (by the visitor)');
	await expect(opener).toBeFocused();
	expect(await page.evaluate(() => (window as unknown as { closedAt: string[] }).closedAt)).toEqual(
		['0']
	);
});

test('Dialog: the close button, Done and the scrim close it', async ({ page }) => {
	await open(page);
	const opener = page.getByRole('button', { name: 'Open the rules' });
	const dialog = page.getByRole('dialog', { name: 'Rules' });

	await opener.click();
	await page.getByRole('button', { name: 'Close Rules' }).click();
	await expect(dialog).toBeHidden();

	await opener.click();
	await page.getByRole('button', { name: 'Done' }).click();
	await expect(dialog).toBeHidden();

	await opener.click();
	await expect(dialog).toBeVisible();
	await page.mouse.click(5, 5);
	await expect(dialog).toBeHidden();
	await expect(opener).toBeFocused();
});

test('Dialog passes axe while open', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open the rules' }).click();
	await expect(page.getByRole('dialog', { name: 'Rules' })).toBeVisible();
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
		.analyze();
	expect(
		results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
	).toEqual([]);
});

test('a Toast shown during a Dialog is drawn above it', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open the rules' }).click();
	await page.getByRole('button', { name: 'Show a toast' }).click();
	const toast = page.locator('.dcg-toast');
	await expect(toast).toHaveText('Rules saved');
	await page.waitForTimeout(400);
	const box = (await toast.boundingBox())!;
	const shown = await page.screenshot({ clip: box });
	await toast.evaluate((el) => (el.style.visibility = 'hidden'));
	const hidden = await page.screenshot({ clip: box });
	expect(shown.equals(hidden), 'the toast is painted over the dialog and its scrim').toBe(false);
});

test('ConfirmDialog: Escape keeps, the confirming answer deletes', async ({ page }) => {
	await open(page);
	const opener = page.getByRole('button', { name: 'Delete the save' });
	const dialog = page.getByRole('dialog', { name: 'Delete the save?' });
	await opener.click();
	await expect(dialog).toContainText('This save is gone for good.');
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(page.getByTestId('dialog-result')).toContainText('Answer: kept');
	await expect(opener).toBeFocused();

	await opener.click();
	await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(dialog).toBeHidden();
	await expect(page.getByTestId('dialog-result')).toContainText('Answer: deleted');
});

test('Overlay keeps its order: the card (5000) stays over the ending opened after it (4900)', async ({
	page
}) => {
	await open(page);
	await page.getByRole('button', { name: 'Draw the last card' }).click();
	const card = page.getByTestId('card-panel');
	await expect(card).toBeVisible();
	await expect(page.getByTestId('ending-panel')).toBeAttached();
	const top = async () =>
		page.evaluate(() => {
			const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
			return el?.closest('[data-testid]')?.getAttribute('data-testid');
		});
	expect(await top()).toBe('card-panel');

	await card.getByRole('button', { name: 'Continue' }).click();
	await expect(card).toBeHidden();
	expect(await top()).toBe('ending-panel');
	await page.getByTestId('ending-panel').getByRole('button', { name: 'Close' }).click();
	await expect(page.getByTestId('ending-panel')).toBeHidden();
});

test('Caption: Escape and a click dismiss it', async ({ page }) => {
	await open(page);
	const caption = page.locator('.dcg-caption');
	await expect(caption).toContainText('Draw a card each turn');
	await page.keyboard.press('Escape');
	await expect(caption).toBeHidden();
	await page.getByRole('button', { name: 'Show the caption' }).click();
	await expect(caption).toBeVisible();
	await caption.click();
	await expect(caption).toBeHidden();
});

test('a toast that arrives while a Dialog fades out is put in after it closes, so it is heard', async ({
	page
}) => {
	await page.addInitScript(() => {
		const w = window as unknown as { insertedWhileModal: boolean[] };
		w.insertedWhileModal = [];
		new MutationObserver((records) => {
			for (const record of records)
				for (const node of record.addedNodes)
					if (node instanceof HTMLElement && node.classList.contains('dcg-toast'))
						w.insertedWhileModal.push(!!document.querySelector('dialog:modal'));
		}).observe(document, { childList: true, subtree: true });
	});
	await open(page);
	await page.getByRole('button', { name: 'Delete the save' }).click();
	await page
		.getByRole('dialog', { name: 'Delete the save?' })
		.getByRole('button', { name: 'Delete', exact: true })
		.click();
	await expect(page.locator('.dcg-toast')).toHaveText('Save deleted');
	expect(
		await page.evaluate(
			() => (window as unknown as { insertedWhileModal: boolean[] }).insertedWhileModal
		)
	).toEqual([false]);
});

test('Dialog at 320px with 200% text: the close button is on screen, DONE and its mark keep one line, a page h2 glow stays off the title', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 640 });
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
	await open(page);
	// A game's own heading glow, as the Solo RPG sets it
	await page.addStyleTag({ content: 'h2 { text-shadow: 0 0 8px yellow; }' });
	await page.getByRole('button', { name: 'Open the rules' }).click();
	const dialog = page.getByRole('dialog', { name: 'Rules' });
	await expect(dialog).toBeVisible();

	const m = await dialog.evaluate((d) => {
		const close = d.querySelector('.dcg-dialog__close')!.getBoundingClientRect();
		const label = d.querySelector('.dcg-dialog__footer .dc-button__label')!;
		const line = parseFloat(getComputedStyle(label).lineHeight);
		return {
			closeRight: close.right,
			closeLeft: close.left,
			// DONE and its mark on one line: neither a broken word nor a mark on a line of its own
			doneLines: Math.round(label.getBoundingClientRect().height / line),
			titleShadow: getComputedStyle(d.querySelector('.dcg-dialog__title')!).textShadow
		};
	});
	expect(m.closeLeft).toBeGreaterThanOrEqual(0);
	expect(m.closeRight).toBeLessThanOrEqual(320);
	expect(m.doneLines).toBe(1);
	expect(m.titleShadow).toBe('none');
});
