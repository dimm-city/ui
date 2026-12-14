/**
 * GoogleSignIn on /reference/google-signin: Google's required parts (colours, G, wording, type,
 * padding) are exactly Google's; axe in each look and state; contrast of the label and the line;
 * the library's focus marks, motion and target; no overflow at 320, 375 and 200% text; forced
 * colours (in a context of their own).
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGE = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/reference/google-signin`;

const looks = [
	['system', 'light'],
	['system', 'dark'],
	['paper', 'light'],
	['neon', 'dark'],
	['brand', 'dark']
] as const;

async function open(page: Page, query = '') {
	await page.goto(`${PAGE}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

/** Any computed colour (rgb(), or color(srgb …) as color-mix gives) as 0-255 channels */
function channels(css: string): [number, number, number] {
	const m = css.match(/[\d.]+/g)!.map(Number);
	return css.startsWith('color(') ? [m[0] * 255, m[1] * 255, m[2] * 255] : [m[0], m[1], m[2]];
}
function ratio(a: string, b: string) {
	const lum = (c: string) => {
		const [r, g, bl] = channels(c).map((v) => {
			const s = v / 255;
			return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
	};
	const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}
const hex = (css: string) =>
	'#' +
	channels(css)
		.map((v) => Math.round(v).toString(16).padStart(2, '0'))
		.join('');

const style = (page: Page, id: string, props: string[]) =>
	page.getByTestId(id).evaluate((el, ps) => {
		const cs = getComputedStyle(el);
		return Object.fromEntries(ps.map((p) => [p, cs.getPropertyValue(p)]));
	}, props);

for (const [theme, colorScheme] of looks) {
	test(`GoogleSignIn (${theme}, ${colorScheme}) has no axe violations, at rest, hovered, focused and pressed`, async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme });
		await open(page, `?theme=${theme}`);
		const run = async () =>
			(
				await new AxeBuilder({ page })
					.include('main')
					.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
					.analyze()
			).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`);
		expect(await run()).toEqual([]);
		const light = page.getByTestId('scheme-light');
		await light.hover();
		expect(await run()).toEqual([]);
		await page.keyboard.press('Tab');
		await light.focus();
		expect(await run()).toEqual([]);
		await page.mouse.down();
		expect(await run()).toEqual([]);
		await page.mouse.up();
		expect(await run()).toEqual([]);
	});
}

test("the fill, line and label are Google's, whatever the page's look", async ({ page }) => {
	const want = {
		light: ['#ffffff', '#747775', '#1f1f1f'],
		dark: ['#131314', '#8e918f', '#e3e3e3'],
		neutral: ['#f2f2f2', null, '#1f1f1f']
	} as const;
	for (const theme of ['system', 'paper', 'neon', 'brand']) {
		await open(page, `?theme=${theme}`);
		for (const [scheme, [fill, line, text]] of Object.entries(want)) {
			const s = await style(page, `scheme-${scheme}`, [
				'background-color',
				'border-top-color',
				'border-top-width',
				'color'
			]);
			expect(hex(s['background-color'])).toBe(fill);
			expect(hex(s['color'])).toBe(text);
			expect(s['border-top-width']).toBe('1px');
			if (line) expect(hex(s['border-top-color'])).toBe(line);
			else expect(s['border-top-color']).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
		}
	}
});

test("the type, the padding, the G and the wording are Google's", async ({ page }) => {
	await open(page);
	const button = page.getByTestId('scheme-light');
	await expect(button).toHaveAccessibleName('Sign in with Google');
	const s = await style(page, 'scheme-light', [
		'font-size',
		'line-height',
		'font-weight',
		'text-transform',
		'letter-spacing',
		'font-family',
		'padding-left',
		'padding-right',
		'column-gap',
		'border-top-left-radius'
	]);
	expect(s['font-size']).toBe('14px');
	expect(s['line-height']).toBe('20px');
	expect(s['font-weight']).toBe('500');
	expect(s['text-transform']).toBe('none');
	expect(s['letter-spacing']).toBe('normal');
	expect(s['font-family']).toMatch(/^"?Google Sans"?/);
	expect([s['padding-left'], s['column-gap'], s['padding-right']]).toEqual([
		'12px',
		'10px',
		'12px'
	]);
	expect(s['border-top-left-radius']).toBe('4px');
	const g = await button.locator('svg').evaluate((el) => {
		const r = el.getBoundingClientRect();
		return {
			w: r.width,
			h: r.height,
			html: el.innerHTML,
			ids: [...document.querySelectorAll('[data-dc="google-signin"] svg [id]')].map((e) => e.id),
			opacity: getComputedStyle(el).opacity
		};
	});
	expect([g.w, g.h]).toEqual([20, 20]);
	// Google's current G (its sign-in assets): the gradient's blue, and none of the old flat colours
	expect(g.html).toContain('#3186FF');
	expect(g.html).not.toContain('#FFC107');
	// Every button's ids are its own
	expect(new Set(g.ids).size).toBe(g.ids.length);
	expect(g.opacity).toBe('1');
});

test("the target is 44px high (the library keeps it above Google's 40px)", async ({ page }) => {
	await open(page);
	for (const id of ['scheme-light', 'scheme-dark', 'scheme-neutral', 'link', 'submit']) {
		const h = await page.getByTestId(id).evaluate((el) => el.getBoundingClientRect().height);
		expect(h).toBeGreaterThanOrEqual(44);
	}
});

test('label contrast is 4.5:1 or more in every scheme and state; the line is 3:1 against its fill and the page', async ({
	page
}) => {
	const weakEdge: string[] = [];
	for (const [theme, colorScheme] of looks) {
		await page.emulateMedia({ colorScheme });
		await open(page, `?theme=${theme}`);
		const pageBg = await page
			.locator('main')
			.evaluate((el) => getComputedStyle(el).backgroundColor);
		for (const scheme of ['light', 'dark', 'neutral']) {
			const b = page.getByTestId(`scheme-${scheme}`);
			const read = () =>
				b.evaluate((el) => {
					const cs = getComputedStyle(el);
					return { bg: cs.backgroundColor, fg: cs.color, line: cs.borderTopColor };
				});
			const rest = await read();
			await b.hover();
			await page.waitForTimeout(250);
			const hover = await read();
			await page.mouse.down();
			await page.waitForTimeout(250);
			const pressed = await read();
			await page.mouse.up();
			await page.mouse.move(0, 0);
			for (const [state, c] of Object.entries({ rest, hover, pressed })) {
				expect(ratio(c.fg, c.bg), `${theme} ${scheme} ${state} label`).toBeGreaterThanOrEqual(4.5);
			}
			expect(hex(hover.bg)).not.toBe(hex(rest.bg));
			expect(hex(pressed.bg)).not.toBe(hex(hover.bg));
			if (scheme !== 'neutral') {
				expect(ratio(rest.line, rest.bg), `${theme} ${scheme} line on fill`).toBeGreaterThanOrEqual(
					3
				);
			}
			// The button's edge against the page (WCAG 1.4.11): its line or its fill, whichever is stronger
			const edge = Math.max(
				scheme === 'neutral' ? 0 : ratio(rest.line, pageBg),
				ratio(rest.bg, pageBg)
			);
			if (edge < 3) weakEdge.push(`${theme}/${colorScheme} ${scheme}`);
		}
	}
	// Google's neutral look has no line and a near-white fill, so on a light page it has no 3:1 edge: Google's
	// rule, which the library does not override. Every other scheme keeps one on every look (the dark scheme on a
	// light page by its fill). An app puts neutral on a dark page, or picks light.
	expect(weakEdge).toEqual(['system/light neutral', 'paper/light neutral']);
});

test('keyboard: Tab reaches the button, focus shows the library marks, Enter and Space press it', async ({
	page
}) => {
	await open(page);
	const first = page.getByTestId('scheme-light');
	await page.locator('#content').focus(); // the site's chrome comes before the page in Tab order
	await page.keyboard.press('Tab');
	await expect(first).toBeFocused();
	const marks = await first.evaluate((el) => {
		const after = getComputedStyle(el, '::after');
		return {
			content: after.content,
			clip: after.clipPath,
			outline: getComputedStyle(el).outlineStyle
		};
	});
	expect(marks.content).not.toBe('none');
	expect(marks.clip).not.toBe('none');
	expect(marks.outline).toBe('none');
	await page.keyboard.press('Enter');
	await page.keyboard.press('Space');
	await expect(page.getByTestId('presses')).toHaveText('Pressed 2 times.');
	// Still focused, and its name is unchanged
	await expect(first).toBeFocused();
	await expect(first).toHaveAccessibleName('Sign in with Google');
	await page.keyboard.press('Tab');
	await expect(page.getByTestId('scheme-dark')).toBeFocused();
});

test('a disabled button and a disabled link take no focus and no press', async ({ page }) => {
	await open(page);
	const link = page.getByTestId('disabled-link');
	expect(await link.getAttribute('href')).toBeNull();
	await expect(link).toHaveAttribute('aria-disabled', 'true');
	await expect(page.getByTestId('disabled')).toBeDisabled();
	const lineStyle = await page
		.getByTestId('disabled')
		.evaluate((el) => getComputedStyle(el).borderTopStyle);
	expect(lineStyle).toBe('dashed');
});

test('rapid presses count each once and the button keeps its size', async ({ page }) => {
	await open(page);
	const b = page.getByTestId('scheme-light');
	const before = await b.boundingBox();
	await b.dblclick();
	await b.click({ clickCount: 3, delay: 10 });
	const after = await b.boundingBox();
	await expect(page.getByTestId('presses')).toHaveText('Pressed 5 times.');
	expect(after).toEqual(before);
});

test('motion: the fill changes over --dc-dur-state, and not at all under reduced motion', async ({
	page
}) => {
	await open(page);
	const read = () =>
		page.getByTestId('scheme-light').evaluate((el) => ({
			dur: getComputedStyle(el).transitionDuration,
			prop: getComputedStyle(el).transitionProperty,
			token: getComputedStyle(el).getPropertyValue('--dc-dur-state').trim()
		}));
	const m = await read();
	expect(m.prop).toBe('background-color');
	// Built CSS may write 120ms as .12s: compare in seconds
	const sec = (v: string) => (v.endsWith('ms') ? parseFloat(v) / 1000 : parseFloat(v));
	expect(sec(m.dur)).toBeCloseTo(sec(m.token), 3);
	expect(sec(m.dur)).toBeGreaterThan(0);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	expect(sec((await read()).dur)).toBe(0);
	// It lifts nothing, moves nothing: no transform or shadow on hover
	await page.getByTestId('scheme-light').hover();
	expect(await style(page, 'scheme-light', ['transform', 'box-shadow'])).toEqual({
		transform: 'none',
		'box-shadow': 'none'
	});
});

for (const [width, text] of [
	[320, '100%'],
	[375, '100%'],
	[375, '200%'],
	[320, '200%'],
	[1440, '100%']
] as const) {
	test(`nothing overflows at ${width}px with ${text} text; the label wraps inside the button`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await open(page, '?theme=neon');
		await page.addStyleTag({ content: `html { font-size: ${text} }` });
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
		).toBeLessThanOrEqual(0);
		const bad = await page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>('[data-dc="google-signin"]')]
				.filter((b) => {
					const r = b.getBoundingClientRect();
					const label = b.querySelector('.dc-gsignin__label') as HTMLElement;
					return r.right > innerWidth + 1 || label.scrollWidth > label.clientWidth + 1;
				})
				.map((b) => b.getAttribute('data-testid'))
		);
		expect(bad).toEqual([]);
		// The wide one fills its column
		const wide = await page.getByTestId('wide').evaluate((el) => ({
			w: el.getBoundingClientRect().width,
			col: el.parentElement!.getBoundingClientRect().width
		}));
		expect(Math.abs(wide.w - wide.col)).toBeLessThan(1);
	});
}

test.describe('forced colours', () => {
	test.use({ forcedColors: 'active', reducedMotion: 'reduce' });

	test("Google's colours give way: ButtonText line, the G not drawn, the label is the name", async ({
		page
	}) => {
		await open(page);
		const system = await page.evaluate(() => {
			const probe = document.createElement('div');
			document.body.append(probe);
			const read = (c: string) => {
				probe.style.cssText = `forced-color-adjust:none;background-color:${c}`;
				return getComputedStyle(probe).backgroundColor;
			};
			const out = { ButtonText: read('ButtonText'), GrayText: read('GrayText') };
			probe.remove();
			return out;
		});
		for (const id of ['scheme-light', 'scheme-dark', 'scheme-neutral']) {
			const b = page.getByTestId(id);
			const s = await style(page, id, ['border-top-color', 'border-top-width', 'color']);
			expect(s['border-top-color']).toBe(system.ButtonText);
			expect(s['border-top-width']).toBe('1px');
			expect(s['color']).toBe(system.ButtonText);
			expect(await b.locator('svg').evaluate((el) => getComputedStyle(el).display)).toBe('none');
			await expect(b).toHaveAccessibleName('Sign in with Google');
		}
		const d = await style(page, 'disabled', ['border-top-color', 'border-top-style', 'color']);
		expect(d['color']).toBe(system.GrayText);
		expect(d['border-top-color']).toBe(system.GrayText);
		expect(d['border-top-style']).toBe('dashed');
		// One edge, no shadow, no filter
		expect(await style(page, 'scheme-light', ['box-shadow', 'filter'])).toEqual({
			'box-shadow': 'none',
			filter: 'none'
		});
	});

	test('the focus marks draw in Highlight', async ({ page }) => {
		await open(page);
		await page.locator('#content').focus(); // the site's chrome comes before the page in Tab order
		await page.keyboard.press('Tab');
		const marks = await page.getByTestId('scheme-light').evaluate((el) => {
			const after = getComputedStyle(el, '::after');
			return { bg: after.backgroundColor, content: after.content };
		});
		expect(marks.content).not.toBe('none');
		expect(marks.bg).not.toBe('rgba(0, 0, 0, 0)');
	});
});
