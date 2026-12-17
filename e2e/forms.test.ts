/**
 * The form controls (Field, Switch, Range, Meter) on /reference/forms: axe in each look, keyboard
 * operation, the focus marks, a file field's button, post and size limit, large text on a narrow
 * screen, and forced colours. Forced colours run in a context of their own: Playwright stops
 * painting them after a full-page screenshot in the same context.
 */
import { test, expect, type Locator, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PNG } from 'pngjs';

const BASE = 'http://localhost:4319';
const PAGE = `${BASE}/reference/forms`;

async function axe(page: Page) {
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
		.analyze();
	return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
}

for (const [theme, colorScheme] of [
	['system', 'light'],
	['system', 'dark'],
	['paper', 'light'],
	['print', 'light'],
	['neon', 'dark'],
	['brand', 'dark']
] as const) {
	test(`forms (${theme}, ${colorScheme}) has no axe violations`, async ({ page }) => {
		await page.emulateMedia({ colorScheme });
		await page.goto(`${PAGE}?theme=${theme}`, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		expect(await axe(page)).toEqual([]);
	});
}

/** The colours an element shows on screen, read back from its screenshot */
async function coloursIn(target: Locator) {
	const png = PNG.sync.read(await target.screenshot());
	const seen = new Set<string>();
	for (let i = 0; i < png.data.length; i += 4) {
		seen.add(`rgb(${png.data[i]}, ${png.data[i + 1]}, ${png.data[i + 2]})`);
	}
	return seen;
}

/** Reach a control with the keyboard, so it matches :focus-visible */
async function tabTo(page: Page, name: string, role: 'switch' | 'slider' | 'textbox') {
	const control = page.getByRole(role, { name, exact: true });
	await control.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(control).toBeFocused();
	return control;
}

test('a Switch toggles with Space, and its wrapper shows the focus marks', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const sw = await tabTo(page, 'Sound effects', 'switch');
	await expect(sw).toBeChecked();
	const host = sw.locator('xpath=ancestor::label[1]');
	expect(await host.evaluate((el) => getComputedStyle(el, '::after').clipPath)).toContain(
		'polygon'
	);
	expect(await sw.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
	await page.keyboard.press('Space');
	await expect(sw).not.toBeChecked();
	// The demo's volume follows the switch
	await expect(page.getByRole('slider', { name: 'Volume', exact: true })).toBeDisabled();
	await page.keyboard.press('Space');
	await expect(sw).toBeChecked();
});

test('a Range moves with the arrow keys, Home and End, and says its value', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const slider = await tabTo(page, 'Brush width', 'slider');
	await page.keyboard.press('ArrowRight');
	await expect(slider).toHaveValue('65');
	await page.keyboard.press('End');
	await expect(slider).toHaveValue('400');
	await page.keyboard.press('Home');
	await expect(slider).toHaveValue('10');
	const volume = await tabTo(page, 'Volume', 'slider');
	await page.keyboard.press('ArrowRight');
	await expect(volume).toHaveAttribute('aria-valuetext', '41%');
	const delay = await tabTo(page, 'Advance delay', 'slider');
	await page.keyboard.press('ArrowLeft');
	await expect(delay).toHaveAttribute('aria-valuetext', '2.0s');
});

test('a Field takes typing, a select starts at its value, and the Meter follows HP', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const name = await tabTo(page, 'Your name', 'textbox');
	await page.keyboard.type('Ada');
	await expect(name).toHaveValue('Ada');
	await expect(page.getByRole('combobox', { name: 'Reading speed' })).toHaveValue('normal');
	await page.getByRole('combobox', { name: 'Reading speed' }).selectOption('fast');
	await expect(page.getByRole('combobox', { name: 'Reading speed' })).toHaveValue('fast');
	const hp = page.getByRole('meter', { name: 'HP' });
	await expect(hp).toHaveAttribute('aria-valuetext', '12 / 15');
	await (await tabTo(page, 'Set HP', 'slider')).press('Home');
	await expect(hp).toHaveAttribute('aria-valuetext', '0 / 15');
});

/** A plain form, which no script sends, that takes the field by its form attribute */
const plainForm = (input: Locator) =>
	input.evaluate((el) => {
		const form = document.createElement('form');
		form.id = 'file-post';
		form.method = 'post';
		form.enctype = 'multipart/form-data';
		form.action = '/sent';
		form.innerHTML = '<button type="submit">Send the picture</button>';
		document.body.append(form);
		el.setAttribute('form', 'file-post');
	});

/** A picture file of these bytes, as a person chooses one */
const picture = (buffer: Buffer) => ({ name: 'mox.png', mimeType: 'image/png', buffer });

test('a file Field has the secondary button, and a plain form posts the file set on it', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const input = page.getByLabel('Character picture', { exact: true });
	await expect(input).toHaveAttribute('type', 'file');
	await expect(input).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp');
	// The browser's button takes the secondary Button's fill, as the look resolves it there
	const [button, fill] = await input.evaluate((el) => {
		const probe = document.createElement('span');
		probe.style.background = 'var(--dc-button-alt-fill)';
		el.after(probe);
		const alt = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return [getComputedStyle(el, '::file-selector-button').backgroundColor, alt];
	});
	expect(button).toBe(fill);
	await plainForm(input);
	await input.setInputFiles(picture(Buffer.from('a picture of Mox')));
	const sent = new Promise<{ type: string; body: string }>((resolve) =>
		page.route('**/sent', async (route) => {
			const request = route.request();
			resolve({
				type: (await request.headerValue('content-type')) ?? '',
				body: request.postDataBuffer()?.toString('latin1') ?? ''
			});
			await route.fulfill({ contentType: 'text/plain', body: 'Sent.' });
		})
	);
	await page.getByRole('button', { name: 'Send the picture' }).click();
	const { type, body } = await sent;
	expect(type).toMatch(/^multipart\/form-data; boundary=/);
	expect(body).toContain('name="picture"; filename="mox.png"');
	expect(body).toContain('Content-Type: image/png');
	expect(body).toContain('a picture of Mox');
});

test('a file Field with maxBytes refuses a larger file before the form sends it, and takes one that fits', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const input = page.getByLabel('Character picture', { exact: true });
	await plainForm(input);
	const posts: string[] = [];
	await page.route('**/sent', async (route) => {
		posts.push(route.request().method());
		await route.fulfill({ contentType: 'text/plain', body: 'Sent.' });
	});
	const send = page.getByRole('button', { name: 'Send the picture' });

	await input.setInputFiles(picture(Buffer.alloc(10 * 1024 * 1024 + 1)));
	const refused = 'The file is over 10 MB. Choose a smaller one.';
	await expect(input).toHaveAttribute('aria-invalid', 'true');
	await expect(input).toHaveAccessibleDescription(`JPEG, PNG or WebP, up to 10 MB. ${refused}`);
	// The browser keeps the form and puts the keyboard in the field it refuses
	await send.click();
	await expect(input).toBeFocused();
	expect(posts).toEqual([]);

	await input.setInputFiles(picture(Buffer.alloc(10 * 1024 * 1024)));
	await expect(input).not.toHaveAttribute('aria-invalid');
	await expect(input).toHaveAccessibleDescription('JPEG, PNG or WebP, up to 10 MB.');
	await send.click();
	await expect(page.getByText('Sent.')).toBeVisible();
	expect(posts).toEqual(['POST']);
});

test('every control keeps a 44px target', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const heights = await page.evaluate(() =>
		[...document.querySelectorAll('.dc-field__control, .dc-switch__target, .dc-range__input')].map(
			(el) => Math.round(el.getBoundingClientRect().height)
		)
	);
	expect(heights.length).toBeGreaterThan(10);
	for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
});

test('200% text at 320px: nothing runs past the screen and no word breaks', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 900 });
	await page.goto(`${PAGE}?theme=neon`, { waitUntil: 'networkidle' });
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	await page.evaluate(() => document.fonts.ready);
	const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(wide).toBeLessThanOrEqual(0);
	// A label, hint, value or end word is never wider than its box (it would break or overflow)
	const over = await page.evaluate(() =>
		[
			...document.querySelectorAll(
				'[data-dc="field"] :is(label, p), [data-dc="switch"] :is(span, p), [data-dc="range"] :is(label, p, span), [data-dc="meter"] :is(label, span)'
			)
		]
			.filter((el) => el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0)
			.map((el) => el.textContent)
	);
	expect(over).toEqual([]);
	// A Switch's word stays on one line: where it and the track don't fit side by side, the track
	// goes under the label
	const split = await page.evaluate(() =>
		[...document.querySelectorAll('.dc-switch__label, .dc-switch__hint')].flatMap((el) => {
			const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
			const words: string[] = [];
			for (let text = walker.nextNode() as Text | null; text; text = walker.nextNode() as Text) {
				for (const { 0: word, index } of text.data.matchAll(/\S+/g)) {
					const range = document.createRange();
					range.setStart(text, index);
					range.setEnd(text, index + word.length);
					if (range.getClientRects().length > 1) words.push(word);
				}
			}
			return words;
		})
	);
	expect(split).toEqual([]);
});

test('a word of 30 letters in a Switch’s label or hint breaks inside a narrow box', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
	// An inline Switch and a row Switch with a hint, each moved into a box of 10rem, their words
	// one of 30 letters
	const over = await page.evaluate(() => {
		const word = 'Abcdefghijklmnopqrstuvwxyzabcd';
		const switches = [
			document.querySelector<HTMLElement>('[data-dc="switch"]:not(.dc-switch--row)')!,
			document.querySelector<HTMLElement>('[data-dc="switch"].dc-switch--row')!
		];
		return switches.flatMap((control) => {
			const box = document.createElement('div');
			box.style.inlineSize = '10rem';
			control.before(box);
			box.append(control);
			const words = [
				...control.querySelectorAll<HTMLElement>('.dc-switch__label, .dc-switch__hint')
			];
			for (const text of words) text.textContent = word;
			const edge = box.getBoundingClientRect().right;
			return [control, ...words]
				.filter(
					(el) =>
						el.getBoundingClientRect().right > edge + 0.5 || el.scrollWidth > el.clientWidth + 1
				)
				.map(
					(el) => `${el.className}: ${Math.round(el.getBoundingClientRect().right - edge)}px past`
				);
		});
	});
	expect(over).toEqual([]);
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
	).toBeLessThanOrEqual(0);
});

for (const theme of ['neon', 'paper']) {
	for (const width of [320, 375]) {
		test(`a row select shows its whole value at 200% text (${theme}, ${width}px)`, async ({
			page
		}) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto(`${PAGE}?theme=${theme}`, { waitUntil: 'networkidle' });
			await page.addStyleTag({ content: 'html { font-size: 200% }' });
			await page.evaluate(() => document.fonts.ready);
			const fit = await page.evaluate(() => {
				const select = document.querySelector<HTMLSelectElement>('.dc-field--row select')!;
				const style = getComputedStyle(select);
				// The value's own width, set in the select's font
				const probe = document.createElement('span');
				probe.style.cssText = `position:absolute;white-space:nowrap;font:${style.font};letter-spacing:${style.letterSpacing}`;
				probe.textContent = select.selectedOptions[0].text;
				document.body.append(probe);
				const text = probe.getBoundingClientRect().width;
				probe.remove();
				const room =
					select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
				return { scroll: select.scrollWidth, client: select.clientWidth, text, room };
			});
			expect(fit.scroll).toBeLessThanOrEqual(fit.client);
			expect(fit.text).toBeLessThanOrEqual(fit.room);
		});
	}
}

test.describe('forced colours', () => {
	// No slide: the fills are read back from the screen
	test.use({ forcedColors: 'active', reducedMotion: 'reduce' });

	for (const colorScheme of ['light', 'dark'] as const) {
		test(`(${colorScheme}) on is Highlight, off is Canvas, disabled is GrayText`, async ({
			page
		}) => {
			await page.emulateMedia({ colorScheme, forcedColors: 'active' });
			await page.goto(PAGE, { waitUntil: 'networkidle' });
			const system = await page.evaluate(() => {
				const probe = document.createElement('div');
				document.body.append(probe);
				const read = (c: string) => {
					probe.style.cssText = `forced-color-adjust:none;background-color:${c}`;
					return getComputedStyle(probe).backgroundColor;
				};
				const out = {
					Highlight: read('Highlight'),
					Canvas: read('Canvas'),
					GrayText: read('GrayText'),
					CanvasText: read('CanvasText')
				};
				probe.remove();
				return out;
			});
			const bg = (name: string) =>
				page
					.getByRole('switch', { name, exact: true })
					.evaluate((el) => getComputedStyle(el).backgroundColor);
			expect(await bg('Sound effects')).toBe(system.Highlight);
			expect(await bg('Music')).toBe(system.Canvas);
			expect(
				await page
					.getByRole('switch', { name: 'Captions' })
					.evaluate((el) => getComputedStyle(el).borderTopColor)
			).toBe(system.GrayText);
			// The thumb, off: CanvasText
			expect(
				await page
					.getByRole('switch', { name: 'Music' })
					.evaluate((el) => getComputedStyle(el, '::before').backgroundColor)
			).toBe(system.CanvasText);
			// The meter's fill and the slider's filled part, read back from the screen: Highlight
			for (const target of [
				page.getByRole('meter', { name: 'HP' }),
				page.getByRole('slider', { name: 'Set HP' })
			]) {
				expect(await coloursIn(target)).toContain(system.Highlight);
			}
			// The focus marks on a control's wrapper take Highlight too
			const sw = await tabTo(page, 'Music', 'switch');
			expect(
				await sw
					.locator('xpath=ancestor::label[1]')
					.evaluate((el) => getComputedStyle(el, '::after').backgroundColor)
			).toBe(system.Highlight);
		});
	}
});

test.describe('reduced motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('the switch thumb and track and the field line do not animate', async ({ page }) => {
		await page.goto(PAGE, { waitUntil: 'networkidle' });
		const sw = page.getByRole('switch', { name: 'Music' });
		expect(await sw.evaluate((el) => getComputedStyle(el, '::before').transitionDuration)).toBe(
			'0s'
		);
		expect(await sw.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
		expect(
			await page
				.getByRole('textbox', { name: 'Your name' })
				.evaluate((el) => getComputedStyle(el).transitionDuration)
		).toBe('0s');
	});
});
