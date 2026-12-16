/**
 * The animations page (/reference/animations): it loads clean, with a section a kind of motion
 * and the tokens' times as the stylesheets have them; nothing overflows at 320px, with text
 * at 200% too; slow motion holds a CSS transition, a Svelte transition and the Dialog at one
 * fifth speed, and lets them go; each control sets off what it says; and the page says when
 * nothing will move.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGE = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/reference/animations`;

async function open(page: Page, query = '') {
	await page.goto(`${PAGE}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

/** The playback rates of the animations running on the elements that match */
const rates = (page: Page, selector: string) =>
	page.evaluate(
		(selector) =>
			document
				.getAnimations()
				.filter((a) => a.playState === 'running')
				.filter((a) => (a.effect as KeyframeEffect).target?.matches(selector))
				.map((a) => a.playbackRate),
		selector
	);

/** A CSS time in milliseconds: `120ms`, or `.12s` as a minified build writes it */
const ms = (time: string) => parseFloat(time) * (time.trim().endsWith('ms') ? 1 : 1000);

test('the page loads clean: no errors, a section a kind, and the tokens as the stylesheets have them', async ({
	page
}) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	page.on('console', (message) => {
		if (message.type() === 'error') errors.push(message.text());
	});
	await open(page);
	expect(errors).toEqual([]);

	await expect(page.locator('main h2')).toHaveText([
		'The motion tokens',
		'Under the pointer',
		'Controls that change state',
		'Opening and closing',
		'Arriving and leaving',
		'Counts and progress',
		'Loops'
	]);
	// Each has an id, for the menu's list of the page's sections
	expect(await page.locator('main h2:not([id])').count()).toBe(0);
	// Every entry says what moves, when, and how long it takes
	const entries = page.getByTestId('entry');
	expect(await entries.count()).toBeGreaterThanOrEqual(30);
	for (const entry of await entries.all()) {
		await expect(entry.locator('h3').first()).not.toBeEmpty();
		await expect(entry.locator('dt').first()).not.toBeEmpty();
		await expect(entry.locator('dd').first()).not.toBeEmpty();
	}

	// A time in the table is the time its custom property has on the page
	const rows = await page
		.getByTestId('tokens')
		.locator('tbody tr')
		.evaluateAll((all) =>
			all.map((row) => {
				const token = row.querySelector('code')!.textContent!;
				const main = document.querySelector('main')!;
				return {
					token,
					shown: row.querySelector('td')!.textContent!.trim(),
					real: getComputedStyle(main).getPropertyValue(token).trim()
				};
			})
		);
	expect(rows.length).toBe(13);
	for (const { token, shown, real } of rows) {
		expect(real, `${token} is not set`).not.toBe('');
		if (token.includes('-dur')) expect(ms(shown), token).toBe(ms(real));
	}
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`the page (${colorScheme}) has no axe violations`, async ({ page }) => {
		await page.emulateMedia({ colorScheme });
		await open(page);
		const results = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze();
		expect(
			results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
		).toEqual([]);
	});
}

for (const text of ['100%', '200%']) {
	test(`nothing overflows at 320px with text at ${text}`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 800 });
		await open(page);
		await page.addStyleTag({ content: `html { font-size: ${text} }` });
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
		).toBeLessThanOrEqual(0);
		for (const entry of await page.getByTestId('entry').all()) {
			expect(
				await entry.evaluate((el) => el.scrollWidth > el.clientWidth + 1),
				`${await entry.getAttribute('id')} is wider than its room`
			).toBe(false);
		}
	});
}

test('slow motion holds a CSS transition, a toast and the Dialog at one fifth speed, and lets them go', async ({
	page
}) => {
	await open(page);
	const slow = page.getByRole('switch', { name: 'Slow motion: one fifth speed' });
	const sound = page.getByRole('switch', { name: 'Sound effects' });

	// Off: a transition runs at its own speed
	await sound.click();
	expect(await rates(page, '.dc-switch__track')).not.toContain(0.2);

	// On, from the keyboard
	await slow.focus();
	await page.keyboard.press('Space');
	await expect(slow).toBeChecked();

	// A CSS transition: the switch's track and thumb
	await sound.click();
	await expect.poll(() => rates(page, '.dc-switch__track')).toContain(0.2);
	expect(new Set(await rates(page, '.dc-switch__track'))).toEqual(new Set([0.2]));

	// A Svelte transition: a toast flying in
	await page.getByRole('button', { name: 'Show a toast' }).click();
	await expect.poll(() => rates(page, '.dcg-toast')).toEqual([0.2]);

	// The Dialog's own animations, its scrim's too: 200ms takes about a second
	const dialog = page.getByRole('dialog', { name: 'Rules' });
	const before = Date.now();
	await page.getByRole('button', { name: 'Open the dialog' }).click();
	await expect.poll(() => rates(page, 'dialog')).toEqual([0.2, 0.2]);
	await expect.poll(() => rates(page, 'dialog')).toEqual([]);
	expect(Date.now() - before).toBeGreaterThan(800);
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();

	// A part the browser draws (the meter's fill) takes the slowed time from its token
	expect(
		await page
			.getByTestId('meter')
			.evaluate((el) => getComputedStyle(el).getPropertyValue('--dc-dur-beat'))
	).toBe('2000ms');

	// Off again: what is running goes back to its own speed, and so does what starts next
	await slow.click();
	await expect(slow).not.toBeChecked();
	await expect.poll(() => rates(page, '.dcg-loading__ring')).toEqual([1]);
	await sound.click();
	await page.waitForTimeout(50);
	expect(await rates(page, '.dc-switch__track')).not.toContain(0.2);
	expect(
		await page
			.getByTestId('meter')
			.evaluate((el) => getComputedStyle(el).getPropertyValue('--dc-dur-beat'))
	).toBe('400ms');
});

test('each control sets off what it says', async ({ page }) => {
	await open(page);

	// A toast arrives
	await page.getByRole('button', { name: 'Show a toast' }).click();
	await expect(page.locator('.dcg-toast')).toHaveText('Save deleted.');

	// The Dialog opens, closes on Escape and gives focus back; the question does too
	for (const [control, name] of [
		['Open the dialog', 'Rules'],
		['Ask a question', 'Delete the save?']
	]) {
		const button = page.getByRole('button', { name: control });
		await button.click();
		await expect(page.getByRole('dialog', { name })).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog', { name })).toBeHidden();
		await expect(button).toBeFocused();
	}

	// The Overlay, from the keyboard
	const overlay = page.getByRole('button', { name: 'Open the overlay' });
	await overlay.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByTestId('overlay-panel')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(page.getByTestId('overlay-panel')).toBeHidden();
	await expect(overlay).toBeFocused();

	// The Caption shows, and Escape dismisses it
	await page.getByRole('button', { name: 'Show the caption' }).click();
	await expect(page.locator('.dcg-caption')).toContainText('Draw a card each turn.');
	await page.keyboard.press('Escape');
	await expect(page.locator('.dcg-caption')).toBeHidden();

	// The counts change
	await page.locator('#meter').getByRole('button', { name: 'Change the value' }).click();
	await expect(page.locator('#meter')).toContainText('3 / 15');
	await expect(page.locator('#meter meter')).toHaveJSProperty('value', 3);
	await page.getByRole('button', { name: 'Change the count' }).click();
	await expect(page.getByTestId('pips')).toContainText('5 of 6 spent');
	await expect(page.getByTestId('pips').locator('.is-on')).toHaveCount(5);
	await page.locator('#hud-cell').getByRole('button', { name: 'Change the value' }).click();
	await expect(page.getByTestId('hud-cell')).toContainText('11 of 20');
	await expect(page.getByTestId('hud-cell')).toContainText('Warning');

	// The label swaps, and the busy button says so
	await page.getByRole('button', { name: 'Swap the label' }).click();
	await expect(page.getByTestId('crossfade')).toHaveAccessibleName('Roll the dice');
	await page.getByRole('button', { name: 'Toggle busy' }).click();
	await expect(page.getByRole('button', { name: 'Rolling…' })).toHaveAttribute('aria-busy', 'true');

	// The Picker's list opens, and the Fold
	const picker = page.locator('#picker').getByRole('button');
	await picker.click();
	await expect(picker).toHaveAttribute('aria-expanded', 'true');
	await expect(page.getByRole('navigation', { name: 'Steps' })).toBeVisible();
	await page.getByTestId('fold').locator('summary').click();
	await expect(page.getByTestId('fold')).toHaveAttribute('open', '');

	// The entrance plays again
	const cards = page.getByTestId('cards').locator('.dcg-game-card__frame');
	await expect.poll(() => rates(page, '.dcg-game-card__frame')).toEqual([]);
	const first = await cards.elementHandle();
	await page.getByRole('button', { name: 'Replay the entrance' }).click();
	await expect.poll(async () => first?.evaluate((el) => el.isConnected)).toBe(false);
	await expect(cards).toBeVisible();
});

test('the page says when nothing will move, as the setting changes', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	await expect(page.getByTestId('reduced')).toContainText('nothing on this page moves');
	// Nothing does: a switch changes at once
	await page.getByRole('switch', { name: 'Sound effects' }).click();
	expect(await rates(page, '.dc-switch__track')).toEqual([]);
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await expect(page.getByTestId('reduced')).toBeHidden();
});

test('a hover shows: a linked card in paper, and a ticked row keeps its own tint', async ({
	page
}) => {
	await open(page, '?theme=paper');

	// Paper's bar and title are the accent at rest: under the pointer both take the link's colour
	const title = page.locator('#card .card .title');
	const colour = () => title.evaluate((node) => getComputedStyle(node).color);
	const atRest = await colour();
	await title.hover();
	await expect.poll(colour).not.toBe(atRest);
	await page.mouse.move(0, 0);

	// A ticked row under the pointer is as it is without it
	const ticked = page.locator('.dcg-row:has(:checked)').first();
	await ticked.scrollIntoViewIfNeeded();
	const fill = () => ticked.evaluate((node) => getComputedStyle(node).backgroundColor);
	const chosen = await fill();
	await ticked.hover();
	await page.waitForTimeout(300);
	expect(await fill()).toBe(chosen);
});

test('what shuts fades out first: a Fold and a Combobox list', async ({ page }) => {
	await open(page);
	// Long enough to be caught on the way
	await page.addStyleTag({ content: ':root { --dc-dur-state: 1s; }' });

	const fold = page.getByTestId('fold');
	const summary = fold.locator('summary');
	await summary.click();
	await expect(fold).toHaveAttribute('open', '');
	await summary.click();
	// What a fold holds is still drawn, part of the way out (its fade is not in getAnimations())
	const partWay = (opacity: number) => opacity > 0 && opacity < 1;
	const content = () =>
		fold.evaluate((node) => {
			const style = getComputedStyle(node, '::details-content');
			return style.contentVisibility === 'visible' ? Number(style.opacity) : 0;
		});
	await expect.poll(async () => partWay(await content())).toBe(true);
	await expect(fold.locator('.dcg-fold__body')).toBeHidden();

	// The list holds the options it showed while it fades, and takes no press
	const field = page.locator('#combobox').getByRole('combobox');
	await field.focus();
	await page.keyboard.press('Alt+ArrowDown');
	const list = page.locator('#combobox .dc-combobox__list');
	await expect(list).toBeVisible();
	const held = await list.locator('li').count();
	const opacity = async () => Number(await list.evaluate((node) => getComputedStyle(node).opacity));
	// Once it has faded in (a list shut while it still fades in goes at once)
	await expect.poll(opacity).toBe(1);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect.poll(async () => partWay(await opacity())).toBe(true);
	expect(await list.locator('li').count()).toBe(held);
	expect(await list.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe('none');
	await expect(list).toBeHidden();
});
