/**
 * GameCard in a browser: axe in each look (and with the menu open); the cards fit at 320, 375
 * and 1440 and at 200% text, and a row of posters lines up (descriptions and buttons on one
 * line); text is 4.5:1 and a card's edge 3:1 in each look; forced colours (each in a fresh
 * context): the art is hidden and the card keeps a 1px line all round; focus is the library's
 * corner marks, never an outline; no text glow; reduced motion is an instant change; the overflow
 * menu works from the keyboard.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = 'http://localhost:4319/game/gamecard';

async function open(page: Page, query = '') {
	await page.goto(`${URL}${query}`, { waitUntil: 'networkidle' });
	await page.evaluate(() => document.fonts.ready);
}

const axe = async (page: Page) =>
	(
		await new AxeBuilder({ page })
			.include('[data-testid="home-grid"]')
			.include('[data-testid="browse-grid"]')
			.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
			.analyze()
	).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);

const themes = ['', 'paper', 'neon', 'print'] as const;

for (const theme of themes) {
	test(`the cards pass axe (${theme || 'brand'}), with the menu closed and open`, async ({
		page
	}) => {
		await open(page, theme ? `?theme=${theme}` : '');
		await expect(page.locator('.dcg-game-card--poster')).toHaveCount(4);
		await expect(page.locator('.dcg-game-card--entry')).toHaveCount(3);
		expect(await axe(page)).toEqual([]);
		await page.getByRole('button', { name: 'More options for Future Lost' }).click();
		await expect(page.getByRole('menu')).toBeVisible();
		expect(await axe(page)).toEqual([]);
	});
}

test('a card reads as its title, and each button says which game it belongs to', async ({
	page
}) => {
	await open(page);
	const card = page.getByTestId('game-card-district-zero');
	await expect(card.getByRole('heading', { level: 3 })).toHaveText('District Zero');
	const names = await card.getByRole('button').evaluateAll((els) =>
		els.map((el) => {
			const d = el.getAttribute('aria-describedby');
			return [
				el.getAttribute('aria-label') ?? el.textContent?.trim(),
				d ? document.getElementById(d)?.textContent?.trim() : null
			];
		})
	);
	expect(names).toEqual([
		['Continue, Round 3, 5 min ago', 'District Zero'],
		['New game', 'District Zero'],
		['Delete save', 'District Zero']
	]);
	await page.getByTestId('start-btn').first().click();
	await expect(page.getByTestId('note')).toHaveText('Play Future Lost');
});

/** Every part of every card sits inside it, and the page does not scroll sideways */
const fit = (page: Page) =>
	page.evaluate(() => {
		const problems: string[] = [];
		for (const card of document.querySelectorAll<HTMLElement>('.dcg-game-card__frame')) {
			const box = card.getBoundingClientRect();
			for (const part of card.querySelectorAll<HTMLElement>(
				'.dcg-game-card__title, .dcg-game-card__description, .dcg-game-card__meta, .dcg-game-card__badge, .dcg-game-card__actions, .dcg-game-card__open > *, .dcg-game-card__actions button, .dcg-game-card__actions a'
			)) {
				const p = part.getBoundingClientRect();
				if (p.width && (p.left < box.left - 1 || p.right > box.right + 1))
					problems.push(
						`${part.className || part.tagName} wide (${Math.round(p.right - box.right)})`
					);
				if (p.height && p.bottom > box.bottom + 1) problems.push(`${part.className} below`);
				if (
					part.scrollWidth > part.clientWidth + 1 &&
					getComputedStyle(part).overflow === 'visible'
				)
					problems.push(`${part.className || part.tagName} overflows`);
			}
		}
		return { problems, page: document.documentElement.scrollWidth <= innerWidth };
	});

for (const width of [320, 375, 1440]) {
	test(`${width}px: the cards fit and the page does not scroll sideways`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await open(page);
		const r = await fit(page);
		expect(r.problems).toEqual([]);
		expect(r.page).toBe(true);
	});
}

for (const width of [375, 320]) {
	test(`${width}px at 200% text: wraps without overflow, and axe stays clean`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		// The browser's own text size (what a visitor sets), so the em media queries answer too
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } });
		await open(page, '?theme=paper');
		await page.waitForTimeout(300);
		const r = await fit(page);
		expect(r.problems).toEqual([]);
		expect(r.page).toBe(true);
		expect(await axe(page)).toEqual([]);
	});
}

test('a row of posters lines up: descriptions, meta and main buttons share a line', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page);
	const tops = await page.evaluate(() => {
		const cards = [
			...document.querySelectorAll('[data-testid="home-grid"] .dcg-game-card--poster')
		];
		const top = (c: Element, sel: string) =>
			Math.round(c.querySelector(sel)!.getBoundingClientRect().top);
		return [0, 2].map((row) =>
			['.dcg-game-card__description', '.dcg-game-card__meta', '.dcg-game-card__actions'].map(
				(sel) => [top(cards[row], sel), top(cards[row + 1], sel)]
			)
		);
	});
	for (const row of tops) for (const [a, b] of row) expect(a).toBe(b);
});

for (const theme of themes) {
	test(`no glow: no text shadow in a card (${theme || 'brand'}), and no box shadow outside the menu`, async ({
		page
	}) => {
		await open(page, theme ? `?theme=${theme}` : '');
		await page.getByRole('button', { name: 'More options for Future Lost' }).click();
		const r = await page.locator('.dcg-game-card, .dcg-game-card *').evaluateAll((els) =>
			els.map((e) => {
				const cs = getComputedStyle(e);
				return {
					cls: String(e.className),
					text: cs.textShadow,
					box: cs.boxShadow,
					filter: cs.filter
				};
			})
		);
		expect(r.filter((x) => x.text !== 'none')).toEqual([]);
		// the shared Button's hard plate (a drop-shadow with no blur) is not a glow
		expect(
			r.filter(
				(x) =>
					x.filter !== 'none' && !(x.cls.includes('dc-button__plate') && / 0px\)?$/.test(x.filter))
			)
		).toEqual([]);
		expect(
			r.filter((x) => x.box !== 'none' && !x.cls.includes('dcg-game-card__menu-list'))
		).toEqual([]);
	});
}

/* Contrast, measured on the pixels the browser painted: the text's colour against the commonest
   colour in its own box */
async function contrasts(page: Page, selectors: string[]) {
	const out: Record<string, number> = {};
	for (const sel of selectors) {
		const el = page.locator(sel).first();
		await el.scrollIntoViewIfNeeded();
		const box = (await el.boundingBox())!;
		const colour = await el.evaluate((e) => getComputedStyle(e).color);
		const shot = await page.screenshot({
			clip: { x: box.x, y: box.y, width: Math.max(1, box.width), height: Math.max(1, box.height) }
		});
		out[sel] = await page.evaluate(
			async ([b64, fg]) => {
				const img = new Image();
				img.src = `data:image/png;base64,${b64}`;
				await img.decode();
				const c = document.createElement('canvas');
				c.width = img.width;
				c.height = img.height;
				const ctx = c.getContext('2d')!;
				ctx.drawImage(img, 0, 0);
				const data = ctx.getImageData(0, 0, c.width, c.height).data;
				const counts = new Map<string, number>();
				for (let i = 0; i < data.length; i += 4) {
					const k = `${data[i]},${data[i + 1]},${data[i + 2]}`;
					counts.set(k, (counts.get(k) ?? 0) + 1);
				}
				const bg = [...counts.entries()]
					.sort((a, b) => b[1] - a[1])[0][0]
					.split(',')
					.map(Number);
				const probe = document.createElement('i');
				probe.style.color = fg;
				document.body.append(probe);
				const rgb = getComputedStyle(probe)
					.color.match(/[\d.]+/g)!
					.map(Number);
				probe.remove();
				const lum = ([r, g, b]: number[]) => {
					const f = (v: number) =>
						(v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
					return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
				};
				const [hi, lo] = [lum(rgb), lum(bg)].sort((a, b) => b - a);
				return (hi + 0.05) / (lo + 0.05);
			},
			[shot.toString('base64'), colour] as const
		);
	}
	return out;
}

for (const theme of themes) {
	test(`text is 4.5:1 or more in every part (${theme || 'brand'})`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await open(page, theme ? `?theme=${theme}` : '');
		await page.getByRole('button', { name: 'More options for Future Lost' }).click();
		const r = await contrasts(page, [
			'.dcg-game-card__title',
			'.dcg-game-card__description',
			'.dcg-game-card__meta',
			'.dcg-game-card__badge',
			'.dcg-game-card__link',
			'.dcg-game-card__entry-title',
			'.dcg-game-card--accent .dcg-game-card__status',
			'.dcg-game-card--entry:not(.dcg-game-card--accent) .dcg-game-card__status',
			'.dcg-game-card__detail',
			'.dcg-game-card__prompt',
			'.dcg-game-card__menu-item'
		]);
		for (const [sel, ratio] of Object.entries(r)) expect(ratio, sel).toBeGreaterThanOrEqual(4.5);
	});
}

/** A frame's colour against the page, from the values the browser resolved (a 1px edge on a
 *  fractional pixel is painted half and half, so pixels would measure the blur, not the edge) */
async function edgeContrast(page: Page, sel: string, token: string) {
	return page.evaluate(
		([selector, name]) => {
			const card = document.querySelector(selector)!;
			const probe = document.createElement('i');
			probe.style.color = `var(${name})`;
			card.append(probe);
			const rgba = (c: string) => {
				const k = c.startsWith('color(') ? 255 : 1;
				const m = c.match(/[\d.]+/g)!.map(Number);
				return [m[0] * k, m[1] * k, m[2] * k, m[3] ?? 1];
			};
			const edge = rgba(getComputedStyle(probe).color);
			probe.remove();
			const bg = rgba(getComputedStyle(document.querySelector('.page')!).backgroundColor);
			const a = edge[3] ?? 1;
			const mix = [0, 1, 2].map((i) => edge[i] * a + bg[i] * (1 - a));
			const lum = ([r, g, b]: number[]) => {
				const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
				return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
			};
			const [hi, lo] = [lum(mix), lum(bg)].sort((x, y) => y - x);
			return (hi + 0.05) / (lo + 0.05);
		},
		[sel, token]
	);
}

test('on paper every frame is 3:1 or more against the page', async ({ page }) => {
	await open(page, '?theme=paper');
	for (const [sel, token] of [
		['.dcg-game-card--poster', '--dcg-gamecard-frame-1'],
		['.dcg-game-card--poster', '--dcg-gamecard-frame-4'],
		['.dcg-game-card--entry', '--dcg-gamecard-entry-frame'],
		['.dcg-game-card--entry', '--dcg-gamecard-entry-frame-accent']
	]) {
		// a gradient token is a background-image: its colour stops are the rule colour
		const ratio = await edgeContrast(
			page,
			sel,
			token.includes('frame-') && !token.includes('entry') ? '--dc-rule-accent' : token
		);
		expect(ratio, token).toBeGreaterThanOrEqual(3);
	}
});

test('on night and neon the poster and entry frames are 3:1 against the page', async ({ page }) => {
	for (const theme of ['', 'neon']) {
		await open(page, theme ? `?theme=${theme}` : '');
		for (const token of [
			'--dc-link',
			'--dc-accent-alt',
			'--dc-accent',
			'--dcg-gamecard-entry-frame',
			'--dcg-gamecard-entry-frame-accent'
		]) {
			expect(
				await edgeContrast(page, '.dcg-game-card--poster', token),
				`${theme} ${token}`
			).toBeGreaterThanOrEqual(3);
		}
	}
});

test('on paper the frame is the paper rule colour, and no square shadow lies behind a cut corner', async ({
	page
}) => {
	await open(page, '?theme=paper');
	const frames = await page
		.locator('.dcg-game-card__frame')
		.evaluateAll((els) =>
			els.map((e) => [
				getComputedStyle(e).boxShadow,
				getComputedStyle(e).getPropertyValue('--aug-border-bg').trim()
			])
		);
	for (const [shadow, bg] of frames) {
		expect(shadow).toBe('none');
		expect(bg).toMatch(/rule-accent|#8a0a9a|rgb\(138, 10, 154\)/i);
	}
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`forced colours (${colorScheme}): the art is hidden and each card keeps a 1px line all round`, async ({
		browser
	}) => {
		const context = await browser.newContext({ forcedColors: 'active', colorScheme });
		const page = await context.newPage();
		await open(page, '?theme=system');
		const r = await page.evaluate(() => {
			const frames = [...document.querySelectorAll<HTMLElement>('.dcg-game-card__frame')].map(
				(e) => {
					const cs = getComputedStyle(e);
					return {
						outline: `${cs.outlineWidth} ${cs.outlineStyle}`,
						offset: cs.outlineOffset,
						clip: cs.clipPath,
						colour: cs.outlineColor,
						text: getComputedStyle(document.body).color
					};
				}
			);
			const art = [...document.querySelectorAll<HTMLElement>('.dcg-game-card__art')].map(
				(e) => getComputedStyle(e).display
			);
			return { frames, art };
		});
		expect(r.frames).toHaveLength(7);
		for (const f of r.frames) {
			expect(f.outline).toBe('1px solid');
			expect(f.offset).toBe('-1px');
			expect(f.clip).toBe('none');
		}
		expect(r.art).toEqual(['none', 'none', 'none', 'none']);
		// the line is the system text colour, whole: sample the four edges of a poster and an entry
		for (const selector of [
			'.dcg-game-card--poster .dcg-game-card__frame',
			'.dcg-game-card--entry .dcg-game-card__frame'
		]) {
			const frame = page.locator(selector).first();
			await frame.scrollIntoViewIfNeeded();
			const box = (await frame.boundingBox())!;
			const shot = await page.screenshot({
				clip: {
					x: Math.floor(box.x) - 3,
					y: Math.floor(box.y) - 3,
					width: Math.ceil(box.width) + 6,
					height: Math.ceil(box.height) + 6
				}
			});
			const edges = await page.evaluate(async (b64) => {
				const img = new Image();
				img.src = `data:image/png;base64,${b64}`;
				await img.decode();
				const c = document.createElement('canvas');
				c.width = img.width;
				c.height = img.height;
				const ctx = c.getContext('2d')!;
				ctx.drawImage(img, 0, 0);
				// the line is a pixel that differs from the canvas just inside it
				const px = (x: number, y: number) => [...ctx.getImageData(x, y, 1, 1).data];
				// (a 1px line on a fractional pixel is painted over two: take the stronger)
				const differs = (x: number, y: number, dx: number, dy: number) => {
					const inside = px(x + dx * 5, y + dy * 5);
					return [-1, 0, 1].some((k) => {
						const a = px(x + dx * k, y + dy * k);
						return (
							Math.abs(a[0] - inside[0]) + Math.abs(a[1] - inside[1]) + Math.abs(a[2] - inside[2]) >
							150
						);
					});
				};
				// the card's edges, 3px in from the clip (which has 3px of page round it); corners
				// included: a chamfer would leave the corner pixel bare
				const w = c.width - 3;
				const h = c.height - 3;
				const m = 3;
				const mid = Math.floor(c.width / 2);
				const centre = Math.floor(c.height / 2);
				const line = (pts: [number, number, number, number][]) => pts.every((p) => differs(...p));
				return {
					top: line([
						[m, m, 1, 1],
						[mid, m, 0, 1],
						[w - 1, m, -1, 1]
					]),
					bottom: line([
						[m, h - 1, 1, -1],
						[mid, h - 1, 0, -1],
						[w - 1, h - 1, -1, -1]
					]),
					left: line([[m, centre, 1, 0]]),
					right: line([[w - 1, centre, -1, 0]])
				};
			}, shot.toString('base64'));
			expect(edges, selector).toEqual({ top: true, bottom: true, left: true, right: true });
		}
		await context.close();
	});
}

test('forced colours: the entry card and its menu keep their lines, and the remove button its border', async ({
	browser
}) => {
	const context = await browser.newContext({ forcedColors: 'active' });
	const page = await context.newPage();
	await open(page, '?theme=system');
	await page.getByRole('button', { name: 'More options for Future Lost' }).click();
	const r = await page.evaluate(() => ({
		menu: getComputedStyle(document.querySelector('.dcg-game-card__menu-list')!).borderTopWidth,
		remove: getComputedStyle(document.querySelector('.dcg-game-card__remove')!).borderTopWidth
	}));
	expect(r).toEqual({ menu: '1px', remove: '1px' });
	await context.close();
});

test('focus is the corner marks: the whole card on an entry, the button on a poster; never an outline', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page);
	const marks = (sel: string) =>
		page
			.locator(sel)
			.first()
			.evaluate((el) => {
				const after = getComputedStyle(el, '::after');
				return {
					content: after.content,
					clip: after.clipPath.startsWith('polygon'),
					outline: getComputedStyle(el).outlineStyle,
					mask: after.maskImage !== 'none' || after.webkitMaskImage !== 'none'
				};
			});
	// an entry: Tab to its open button (the first in its card)
	await page.locator('.dcg-game-card__open').first().focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	expect(await page.evaluate(() => document.activeElement?.className)).toContain(
		'dcg-game-card__open'
	);
	const li = await marks('.dcg-game-card--entry');
	expect(li.content).not.toBe('none');
	expect(li.clip).toBe(true);
	expect(li.mask).toBe(true);
	expect(
		await page
			.locator('.dcg-game-card__open')
			.first()
			.evaluate((e) => getComputedStyle(e).outlineStyle)
	).toBe('none');
	// the overflow button marks itself, and the card's marks go dark
	await page.keyboard.press('Tab');
	expect(await page.evaluate(() => document.activeElement?.className)).toContain(
		'dcg-game-card__menu-button'
	);
	expect((await marks('.dcg-game-card__menu-button')).clip).toBe(true);
	// the card holds its marks ready, undrawn (focus.css), while its own button has the focus
	expect((await marks('.dcg-game-card--entry')).clip).toBe(false);
	// a poster's buttons carry their own
	await page.getByTestId('start-btn').first().focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	expect((await marks('[data-testid="start-btn"]')).clip).toBe(true);
	await page.getByRole('button', { name: 'Delete save' }).first().focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	expect((await marks('.dcg-game-card__link')).clip).toBe(true);
});

test('focused card: marks are not clipped by the card or its list (screenshot-free check)', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page);
	await page.locator('.dcg-game-card__open').first().focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	const r = await page.evaluate(() => {
		const host = document.querySelector('.dcg-game-card--entry') as HTMLElement;
		const clipped: string[] = [];
		for (let el: HTMLElement | null = host; el && el !== document.body; el = el.parentElement) {
			const cs = getComputedStyle(el);
			if (cs.overflow !== 'visible' || cs.clipPath !== 'none')
				clipped.push(el.tagName + '.' + el.className);
		}
		return clipped;
	});
	expect(r).toEqual([]);
});

test('the overflow menu opens from the keyboard, holds focus on its item, and Escape returns it', async ({
	page
}) => {
	await open(page);
	const button = page.getByRole('button', { name: 'More options for Future Lost' });
	await button.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('menuitem', { name: 'Delete story…' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('menu')).toHaveCount(0);
	await expect(button).toBeFocused();
	await button.click();
	await page.getByRole('menuitem', { name: 'Delete story…' }).click();
	await expect(page.getByTestId('note')).toHaveText('Delete Future Lost');
	await expect(page.getByRole('menu')).toHaveCount(0);
});

test('a press outside the open menu closes it', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'More options for Future Lost' }).click();
	await expect(page.getByRole('menu')).toBeVisible();
	await page.mouse.click(5, 5);
	await expect(page.getByRole('menu')).toHaveCount(0);
});

test('rapid presses on the menu button leave one menu, and the card does not move', async ({
	page
}) => {
	await open(page);
	const button = page.getByRole('button', { name: 'More options for Future Lost' });
	const size = () =>
		page
			.locator('.dcg-game-card--entry')
			.first()
			.evaluate((e) => [e.getBoundingClientRect().width, e.getBoundingClientRect().height]);
	const before = await size();
	for (let i = 0; i < 5; i++) await button.click();
	await expect(page.getByRole('menu')).toHaveCount(1);
	expect(await size()).toEqual(before);
});

test('motion: the card comes in over the library duration, and reduced motion is instant', async ({
	browser
}) => {
	const motion = async (reduced: boolean) => {
		const context = await browser.newContext({
			reducedMotion: reduced ? 'reduce' : 'no-preference'
		});
		const page = await context.newPage();
		await open(page);
		const r = await page.evaluate(() => {
			const poster = getComputedStyle(
				document.querySelector('.dcg-game-card--poster .dcg-game-card__frame')!
			);
			const entry = getComputedStyle(
				document.querySelector('.dcg-game-card--entry .dcg-game-card__frame')!
			);
			const prompt = getComputedStyle(document.querySelector('.dcg-game-card__prompt svg')!);
			return {
				poster: [poster.animationName, poster.animationDuration],
				entry: [entry.animationName, entry.animationDuration, entry.animationDelay],
				bg: entry.transitionDuration,
				arrow: prompt.transitionDuration
			};
		});
		await context.close();
		return r;
	};
	// The core's scale: --dc-dur-enter, --dc-dur-overlay and, for the hover changes, --dc-dur-state
	const normal = await motion(false);
	expect(normal.poster[0]).toMatch(/dcg-game-card-in$/);
	expect(normal.poster[1]).toBe('0.2s');
	expect(normal.entry[1]).toBe('0.3s');
	expect(normal.bg).toBe('0.12s');
	expect(normal.arrow).toBe('0.12s');
	const reduced = await motion(true);
	expect(reduced.poster[0]).toBe('none');
	expect(reduced.entry[0]).toBe('none');
	expect(reduced.bg).toBe('0s');
	expect(reduced.arrow).toBe('0s');
});
