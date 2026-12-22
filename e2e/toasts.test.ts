/**
 * ToastRegion in a browser: axe in each look; the queue's order and limit; a toast pushed while
 * a Dialog is open is drawn above it; each new toast goes into its live region once; reduced
 * motion; large text at 320px; forced colours, each in a fresh context (Playwright stops painting
 * forced colours after a full-page screenshot in the same context).
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = 'http://localhost:4319/game/toasts';

async function open(page: Page, query = '') {
	await page.goto(`${URL}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

// The toasts only: the demo's own Buttons are not under test here
const axe = async (page: Page) =>
	(
		await new AxeBuilder({ page })
			.include('.dcg-toasts')
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze()
	).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);

for (const theme of ['', 'paper', 'neon', 'print'] as const) {
	test(`three toasts pass axe (${theme || 'brand'})`, async ({ page }) => {
		await open(page, `?hold${theme ? `&theme=${theme}` : ''}`);
		await page.getByRole('button', { name: 'Show three' }).click();
		await expect(page.locator('.dcg-toast')).toHaveCount(3);
		await page.waitForTimeout(300);
		expect(await axe(page)).toEqual([]);
	});
}

test('shows three of five, oldest first; the rest come in as the shown ones go', async ({
	page
}) => {
	await open(page, '?hold');
	await page.getByRole('button', { name: 'Show five' }).click();
	const status = page.getByRole('status').filter({ has: page.locator('.dcg-toast') });
	await expect(status.locator('.dcg-toast__text')).toHaveText([
		'Roll 1: 2d6 = 5',
		'Roll 2: 2d6 = 6',
		'Roll 3: 2d6 = 7'
	]);
	await expect(page.getByTestId('queue-count')).toHaveText('5 in the queue');
	await status.getByRole('button', { name: 'Dismiss' }).first().click();
	await expect(status.locator('.dcg-toast__text')).toHaveText([
		'Roll 2: 2d6 = 6',
		'Roll 3: 2d6 = 7',
		'Roll 4: 2d6 = 8'
	]);
});

test('each toast is added to its live region once; the others are left alone', async ({ page }) => {
	await open(page, '?hold');
	await page.evaluate(() => {
		const w = window as unknown as { added: string[]; removed: number };
		w.added = [];
		w.removed = 0;
		for (const region of document.querySelectorAll('.dcg-toasts [role]'))
			new MutationObserver((records) => {
				for (const r of records) {
					for (const n of r.addedNodes)
						if (n instanceof HTMLElement)
							w.added.push(`${region.getAttribute('role')}: ${n.textContent?.trim()}`);
					w.removed += [...r.removedNodes].filter((n) => n instanceof HTMLElement).length;
				}
			}).observe(region, { childList: true, subtree: true, characterData: true });
	});
	await page.getByRole('button', { name: 'Show three' }).click();
	await expect(page.locator('.dcg-toast')).toHaveCount(3);
	await page.getByRole('button', { name: 'Show a status' }).click();
	await expect(page.locator('.dcg-toast')).toHaveCount(3);
	const { added, removed } = await page.evaluate(() => {
		const w = window as unknown as { added: string[]; removed: number };
		return { added: w.added, removed: w.removed };
	});
	expect(added).toEqual([
		'status: Kai rolled 2d6: 9',
		'status: Warning: Connection lost. Reconnecting…',
		'alert: Error: You must provide your name to enter a portal.'
	]);
	expect(removed).toBe(0);
	await expect(page.getByTestId('queue-count')).toHaveText('4 in the queue');
});

test('a toast never takes focus, and one pushed during a Dialog is drawn above it', async ({
	page
}) => {
	await open(page, '?hold');
	await page.getByRole('button', { name: 'Open a dialog' }).click();
	const copy = page.getByRole('button', { name: 'Copy the invite' });
	await copy.click();
	const toast = page.locator('.dcg-toast');
	await expect(toast).toHaveText(/Invite link copied/);
	await expect(copy).toBeFocused();
	await page.waitForTimeout(400);
	const box = (await toast.boundingBox())!;
	const shown = await page.screenshot({ clip: box });
	await toast.evaluate((el) => (el.style.visibility = 'hidden'));
	const hidden = await page.screenshot({ clip: box });
	expect(shown.equals(hidden), 'the toast is painted over the dialog and its scrim').toBe(false);
});

test('a status leaves after its timeout; the pointer on its button holds it', async ({ page }) => {
	await page.clock.install();
	await open(page);
	await page.getByRole('button', { name: 'Show a status' }).click();
	const toast = page.locator('.dcg-toast');
	await expect(toast).toHaveCount(1);
	await toast.getByRole('button', { name: 'Dismiss' }).hover();
	await page.clock.runFor(10_000);
	await expect(toast).toHaveCount(1);
	await page.mouse.move(5, 5);
	await page.clock.runFor(4_000);
	await expect(toast).toHaveCount(0);
});

test('under reduced motion a toast comes in without moving', async ({ browser }) => {
	const context = await browser.newContext({ reducedMotion: 'reduce' });
	const page = await context.newPage();
	await open(page, '?hold');
	await page.getByRole('button', { name: 'Show a warning' }).click();
	await expect(page.locator('.dcg-toast')).toHaveCount(1);
	expect(await page.locator('.dcg-toast').evaluate((el) => el.getAnimations().length)).toBe(0);
	await context.close();
});

test('200% text at 320px: nothing clipped, no word broken, 44px dismiss targets', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await open(page, '?hold&theme=paper');
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	await page.getByRole('button', { name: 'Show three' }).click();
	await expect(page.locator('.dcg-toast')).toHaveCount(3);
	await page.waitForTimeout(300);
	const report = await page.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('.dcg-toast')].map((toast) => {
			const text = toast.querySelector<HTMLElement>('.dcg-toast__text')!;
			const node = [...text.childNodes].find(
				(n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim()
			)!;
			const broken: string[] = [];
			const re = /\S+/g;
			let m;
			while ((m = re.exec(node.textContent!))) {
				const range = document.createRange();
				range.setStart(node, m.index);
				range.setEnd(node, m.index + m[0].length);
				const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
				if (tops.size > 1) broken.push(m[0]);
			}
			const box = toast.getBoundingClientRect();
			const button = toast.querySelector('button')!.getBoundingClientRect();
			return {
				broken,
				overflow: toast.scrollWidth > toast.clientWidth || text.scrollWidth > text.clientWidth,
				inside: box.left >= 0 && box.right <= innerWidth,
				target: Math.min(button.width, button.height)
			};
		})
	);
	for (const r of report) {
		expect(r.broken).toEqual([]);
		expect(r.overflow).toBe(false);
		expect(r.inside).toBe(true);
		expect(r.target).toBeGreaterThanOrEqual(44);
	}
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`forced colours (${colorScheme}): every toast has an edge, warning and error their marks`, async ({
		browser
	}) => {
		const context = await browser.newContext({ forcedColors: 'active', colorScheme });
		const page = await context.newPage();
		await open(page, '?hold&theme=system');
		await page.getByRole('button', { name: 'Show three' }).click();
		await expect(page.locator('.dcg-toast')).toHaveCount(3);
		const looks = await page.locator('.dcg-toast').evaluateAll((toasts) =>
			toasts.map((t) => {
				const s = getComputedStyle(t);
				const mark = t.querySelector('.dcg-toast__mark');
				return {
					tone: [...t.classList].find((c) => /--(status|warning|error)$/.test(c)),
					border: s.borderTopWidth,
					edge: s.borderTopColor === s.color,
					mark: mark ? getComputedStyle(mark).stroke === s.color : null
				};
			})
		);
		expect(looks).toEqual([
			{ tone: 'dcg-toast--status', border: '2px', edge: true, mark: null },
			{ tone: 'dcg-toast--warning', border: '2px', edge: true, mark: true },
			{ tone: 'dcg-toast--error', border: '2px', edge: true, mark: true }
		]);
		await context.close();
	});
}

test('a press on a toast’s words reaches the page under it; its buttons take theirs', async ({
	page
}) => {
	await open(page, '?hold');
	await page.getByRole('button', { name: 'Show a question' }).click();
	const toast = page.locator('.dcg-toast');
	await expect(toast).toHaveCount(1);
	const hit = (selector: string) =>
		toast.locator(selector).evaluate((el) => {
			const r = el.getBoundingClientRect();
			const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
			return { inToasts: !!at?.closest('.dcg-toasts'), own: el.contains(at) };
		});
	expect(await hit('.dcg-toast__text')).toEqual({ inToasts: false, own: false });
	expect(await hit('.dcg-toast__dismiss')).toEqual({ inToasts: true, own: true });
	expect(await hit('.dcg-toast__action [data-dc="button"]')).toEqual({ inToasts: true, own: true });
});
