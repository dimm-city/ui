/**
 * The screen kit on /game/kit: one table of specimens (each its anchor on the page), each run
 * through the same checks. axe in each look (night, paper, neon); every focus host is a 44px
 * target and every control is a host or inside one; at 320px with 200% text nothing leaves its
 * specimen and the page does not scroll sideways; in forced colours, each piece's own check. A
 * piece with a keyboard of its own has its test beside this one, e2e/kit-<piece>.test.ts.
 */
import { test, expect, type Locator, type Page } from '@playwright/test';
import { describeFinish, finishOf } from '../src/lib/testing/index.ts';
import AxeBuilder from '@axe-core/playwright';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit`;

interface Specimen {
	/** The specimen's anchor on the page */
	id: string;
	/** The piece it shows */
	piece: string;
	/** What forced colours must keep of it (run in a fresh context, dark and light) */
	forced?: (specimen: Locator) => Promise<void>;
}

/** Forced colours drop a Sheet's three layers for a plain edge: each sheet in the specimen keeps it */
async function sheetsKeepTheirEdge(specimen: Locator) {
	const sheets = specimen.locator('.dcg-sheet');
	const count = await sheets.count();
	expect(count).toBeGreaterThan(0);
	for (let i = 0; i < count; i++) {
		const report = await sheets.nth(i).evaluate((el) => ({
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
}

/** The book's sheets (game/book.css): the hosts whose ::before is the line and ::after the fill */
const BOOK_SHEETS = [
	'.dc-card-tab',
	'.dc-skill-card > .dc-card-body',
	'.dc-card-lightbox > .dc-card-body',
	'.dc-path-shell',
	'.dc-alert',
	'.dc-outcomes',
	'.dc-roll-table',
	'.dc-steps',
	'.dc-section-panel',
	'.dc-block',
	'.dc-faction',
	':is(.dc-flaws, .dc-ideals, .dc-dreams) > .dc-card',
	'.dc-specialty-intro',
	'.dc-specialty-card',
	'.dc-at-a-glance-card'
].join(', ');

/** Forced colours drop a book sheet's two layers: each keeps an edge of its own instead */
async function bookSheetsKeepTheirEdge(specimen: Locator) {
	const sheets = specimen.locator(BOOK_SHEETS);
	const count = await sheets.count();
	expect(count).toBeGreaterThan(0);
	for (let i = 0; i < count; i++) {
		const report = await sheets.nth(i).evaluate((el) => {
			const s = getComputedStyle(el);
			const edges = ['Top', 'Right', 'Bottom', 'Left'] as const;
			return {
				edge: edges.some(
					(side) =>
						s.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none' &&
						parseFloat(s.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0
				),
				layers: [getComputedStyle(el, '::before').display, getComputedStyle(el, '::after').display]
			};
		});
		expect(report.edge, `sheet ${i}`).toBe(true);
		expect(report.layers, `sheet ${i}`).toEqual(['none', 'none']);
	}
}

/** One line a piece, in the order the pieces were added */
const specimens: Specimen[] = [
	{ id: 'field-row', piece: 'FieldRow' },
	{
		id: 'panel',
		piece: 'Panel',
		forced: async (specimen) => {
			// The frame's layers are dropped: the lit panel draws its own edge
			const lit = specimen.locator('.dcg-panel--lit');
			expect(await lit.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('2px');
			expect(await lit.evaluate((el) => getComputedStyle(el, '::before').display)).toBe('none');
		}
	},
	{ id: 'name', piece: 'Name' },
	{
		id: 'reading',
		piece: 'Reading',
		forced: async (specimen) => {
			// The system draws the table's box; the edges that say there is more are gone
			const box = specimen.locator('[data-dc-scroll]');
			expect(await box.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe('none');
			expect(await box.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('solid');
		}
	},
	{
		id: 'chip',
		piece: 'Chip',
		forced: async (specimen) => {
			// The tone is not colour alone: the marks are drawn, the draft's line stays dashed
			for (const word of ['Chosen', 'To fix 2', 'Refused']) {
				const mark = specimen.getByText(word).locator('svg');
				expect(await mark.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(0);
				expect(await mark.evaluate((el) => getComputedStyle(el).stroke)).not.toBe('none');
			}
			const draft = specimen.getByText('Private');
			expect(await draft.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
		}
	},
	{ id: 'readout', piece: 'Readout' },
	{
		id: 'list',
		piece: 'List, ListRow',
		forced: async (specimen) => {
			// A current or chosen row is the system's selection, every word of it (review 6); a
			// refusal keeps its octagon
			const on = await specimen.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.color = 'HighlightText';
				document.body.append(probe);
				const colour = getComputedStyle(probe).color;
				probe.remove();
				return colour;
			});
			for (const row of [
				specimen.locator('a[aria-current]'),
				specimen.locator('label', { hasText: 'Dead or Alive' })
			]) {
				const colours = await row.evaluate((el) =>
					[...el.querySelectorAll('.dcg-row__title, .dcg-row__meta, .dcg-row__line')].map(
						(part) => getComputedStyle(part).color
					)
				);
				expect(colours.length).toBeGreaterThan(0);
				for (const colour of colours) expect(colour).toBe(on);
			}
			const refused = specimen.locator('label', { hasText: 'Toxins of the Trade' });
			await expect(refused.locator('.dcg-row__tone')).toBeVisible();
		}
	},
	{
		id: 'notice',
		piece: 'Notice',
		forced: async (specimen) => {
			// The tone is a mark and an edge, both drawn by the system's text colour
			for (const notice of await specimen.locator('.dcg-notice:not(.dcg-notice--block)').all()) {
				expect(await notice.evaluate((el) => getComputedStyle(el).borderLeftStyle)).toBe('solid');
				await expect(notice.locator('.dcg-notice__mark svg')).toBeVisible();
			}
			const block = specimen.locator('.dcg-notice--block').first();
			expect(await block.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
		}
	},
	{ id: 'action-bar', piece: 'ActionBar' },
	{
		id: 'quiet-link',
		piece: 'QuietLink',
		forced: async (specimen) => {
			// The danger's octagon and the out mark stay drawn: the tone is not colour alone
			const octagon = specimen.getByRole('button', { name: 'Delete', exact: true }).locator('svg');
			await expect(octagon).toBeVisible();
			// The out mark is a shape filled with the link's system colour, not the Canvas behind it
			const out = specimen.locator('.dcg-quiet-link__out');
			const fill = await out.evaluate((el) => {
				const probe = document.createElement('i');
				probe.style.color = 'LinkText';
				document.body.append(probe);
				const link = getComputedStyle(probe).color;
				probe.remove();
				return [getComputedStyle(el).backgroundColor, link];
			});
			expect(fill[0]).toBe(fill[1]);
		}
	},
	{
		id: 'icon-button',
		piece: 'IconButton',
		forced: async (specimen) => {
			// An arrow that leads nowhere is drawn in the system's disabled colour
			const gray = await specimen.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.color = 'GrayText';
				document.body.append(probe);
				const colour = getComputedStyle(probe).color;
				probe.remove();
				return colour;
			});
			const none = specimen.locator('.dcg-icon-button--none');
			expect(await none.evaluate((el) => getComputedStyle(el).color)).toBe(gray);
		}
	},
	{ id: 'row-group', piece: 'RowGroup' },
	{ id: 'fold', piece: 'Fold' },
	{
		id: 'portrait',
		piece: 'Portrait',
		forced: async (specimen) => {
			// Where there is no picture, the square keeps its dashed line
			const empty = specimen.locator('.dcg-portrait--empty').first();
			expect(await empty.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
		}
	},
	{
		id: 'pips',
		piece: 'Pips',
		forced: async (specimen) => {
			// Each pip a box in the system's line: a lit one filled, an unlit one not
			const on = specimen.locator('.is-on').first();
			const off = specimen.locator('.dcg-pips > i:not(.is-on, .is-over)').first();
			const fill = (pip: Locator) => pip.evaluate((el) => getComputedStyle(el).backgroundColor);
			expect(await fill(on)).not.toBe(await fill(off));
			expect(await on.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
		}
	},
	{
		id: 'slot',
		piece: 'Slot, Slots',
		forced: async (specimen) => {
			// An empty slot keeps its dashed line, a filled one its key
			const empty = specimen.locator('.dcg-slot--empty').first();
			expect(await empty.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
			const filled = specimen.locator('.dcg-slot--filled').first();
			expect(await filled.evaluate((el) => getComputedStyle(el, '::before').content)).not.toBe(
				'none'
			);
		}
	},
	{
		id: 'link-tabs',
		piece: 'LinkTabs',
		forced: async (specimen) => {
			// The current tab is the selection; the states keep their marks
			const current = specimen.locator('[aria-current="page"]');
			const highlight = await specimen.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.color = 'Highlight';
				document.body.append(probe);
				const colour = getComputedStyle(probe).color;
				probe.remove();
				return colour;
			});
			expect(await current.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(highlight);
			await expect(specimen.locator('.dcg-linktab--error svg')).toBeVisible();
		}
	},
	{ id: 'plate', piece: 'Plate' },
	{ id: 'tabs-filter', piece: 'LinkTabs, Table, Pagination' },
	{ id: 'doors', piece: 'Doors, Door' },
	{
		id: 'table',
		piece: 'Table',
		forced: async (specimen) => {
			// A ticked box keeps its box and tick in the line colour; its row is outlined in the highlight
			const box = specimen.locator('.dcg-check:has(:checked) > i').first();
			const style = await box.evaluate((el) => ({
				line: getComputedStyle(el).borderTopColor,
				tick: getComputedStyle(el, '::before').backgroundColor
			}));
			expect(style.tick).toBe(style.line);
			const row = specimen.locator('tbody tr:has(:checked)').first();
			expect(await row.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
			// The edge runs down the row and its refusal, in the highlight
			const highlight = await specimen.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.color = 'Highlight';
				document.body.append(probe);
				const colour = getComputedStyle(probe).color;
				probe.remove();
				return colour;
			});
			const edge = (sel: string) =>
				specimen
					.locator(sel)
					.first()
					.evaluate((el) => getComputedStyle(el, '::before').backgroundColor);
			expect(await edge('tbody tr:has(:checked) > :first-child')).toBe(highlight);
			expect(await edge('tbody tr:has(:checked) + .dcg-ledger__says > :first-child')).toBe(
				highlight
			);
		}
	},
	{ id: 'sheet', piece: 'Sheet', forced: sheetsKeepTheirEdge },
	// The book's pieces draw the plugin's own DOM, styled by game/book.css
	{ id: 'skill', piece: 'Skill, Ability, RollTheDie', forced: bookSheetsKeepTheirEdge },
	{
		id: 'ap-chip',
		piece: 'ApChip',
		forced: async (specimen) => {
			// Each chip keeps a line in the text's colour: the system draws the words and the line
			const chips = specimen.locator('.dc-ap');
			expect(await chips.count()).toBeGreaterThan(0);
			for (const chip of await chips.all()) {
				const edge = await chip.evaluate((el) => ({
					style: getComputedStyle(el).borderTopStyle,
					width: parseFloat(getComputedStyle(el).borderTopWidth),
					colour: getComputedStyle(el).borderTopColor === getComputedStyle(el).color
				}));
				expect(edge.style).not.toBe('none');
				expect(edge.width).toBeGreaterThan(0);
				expect(edge.colour).toBe(true);
			}
		}
	},
	{
		id: 'roll-the-die',
		piece: 'RollTheDie',
		forced: async (specimen) => {
			// The die call is drawn as a plain box: its cut-out layers are dropped
			const call = specimen.locator('.dc-die-call').first();
			expect(await call.evaluate((el) => getComputedStyle(el).borderTopStyle)).not.toBe('none');
			expect(
				await call.evaluate((el) => parseFloat(getComputedStyle(el).borderTopWidth))
			).toBeGreaterThan(0);
			expect(await call.evaluate((el) => getComputedStyle(el, '::before').display)).toBe('none');
		}
	},
	{ id: 'skill-chain', piece: 'SkillChain', forced: bookSheetsKeepTheirEdge },
	{ id: 'specialty-intro', piece: 'SpecialtyIntro', forced: bookSheetsKeepTheirEdge },
	{ id: 'specialty-card', piece: 'SpecialtyCard', forced: bookSheetsKeepTheirEdge },
	{
		id: 'class-tag',
		piece: 'ClassTag',
		forced: async (specimen) => {
			// The dot's fill is dropped: it keeps a box of the text's colour
			const tag = specimen.locator('.dc-classtag').first();
			const dot = (prop: string) =>
				tag.evaluate((el, p) => getComputedStyle(el, '::before').getPropertyValue(p), prop);
			expect(await dot('border-top-style')).toBe('solid');
			expect(parseFloat(await dot('border-top-width'))).toBeGreaterThan(0);
		}
	},
	{ id: 'outcomes', piece: 'Outcomes', forced: bookSheetsKeepTheirEdge },
	{ id: 'roll-table', piece: 'RollTable', forced: bookSheetsKeepTheirEdge },
	{ id: 'callout', piece: 'Callout', forced: bookSheetsKeepTheirEdge },
	{
		id: 'definition',
		piece: 'Definition',
		forced: async (specimen) => {
			// A definition's frames are drawn by its own box: the clip and the inset frames drop, an
			// edge of the text's colour stays
			const blocks = specimen.locator('.dc-definition-block');
			expect(await blocks.count()).toBeGreaterThan(0);
			for (const block of await blocks.all()) {
				const report = await block.evaluate((el) => ({
					clip: getComputedStyle(el).clipPath,
					shadow: getComputedStyle(el).boxShadow,
					edge: getComputedStyle(el).borderTopStyle
				}));
				expect(report).toEqual({ clip: 'none', shadow: 'none', edge: 'solid' });
			}
		}
	},
	{ id: 'steps', piece: 'Steps', forced: bookSheetsKeepTheirEdge },
	{ id: 'stat-block', piece: 'StatBlock', forced: bookSheetsKeepTheirEdge },
	{ id: 'stat-strip', piece: 'StatStrip, GlanceTile', forced: bookSheetsKeepTheirEdge },
	{
		id: 'entry',
		piece: 'Entry, EntryField',
		forced: async (specimen) => {
			// An entry is no sheet but a clipped card: the clip drops and its badge keeps a box
			const entries = specimen.locator('.dc-entry');
			expect(await entries.count()).toBeGreaterThan(0);
			for (const entry of await entries.all()) {
				const report = await entry.evaluate((el) => ({
					clip: getComputedStyle(el).clipPath,
					badge: getComputedStyle(el, '::before').borderTopStyle
				}));
				expect(report).toEqual({ clip: 'none', badge: 'solid' });
			}
		}
	},
	{ id: 'faction-card', piece: 'FactionCard', forced: bookSheetsKeepTheirEdge },
	{ id: 'choice-card', piece: 'ChoiceCard', forced: bookSheetsKeepTheirEdge },
	{ id: 'section', piece: 'Section', forced: bookSheetsKeepTheirEdge }
];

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

for (const theme of ['', 'paper', 'neon', 'print'] as const) {
	test(`the kit passes axe (${theme || 'night'})`, async ({ page }) => {
		await open(page, theme ? `?theme=${theme}` : '');
		await expect(page.getByRole('heading', { level: 1, name: 'Screen kit' })).toBeVisible();
		expect(await axe(page)).toEqual([]);
	});
}

// An app that does not import game/night.css: the core's own surfaces under the kit's
// The answers that destroy, each variant of a danger Button and a danger QuietLink, read where
// they stand (the outline's words were the filled face's colour, on the panel)
for (const theme of ['', 'paper', 'neon', 'print'] as const) {
	test(`the danger specimens pass axe (${theme || 'night'})`, async ({ page }) => {
		await open(page, theme ? `?theme=${theme}` : '');
		expect(await axe(page, '[data-testid="danger"]')).toEqual([]);
		// axe cannot see behind a face that has no fill of its own (it leaves it incomplete), so
		// each control's words are measured against what is behind them, and an outline's line
		// against the panel, at rest and under the pointer (a disabled control is exempt)
		const controls = page.locator(
			'[data-testid="danger"] > :not([aria-disabled="true"], :disabled)'
		);
		const low: string[] = [];
		for (let i = 0; i < (await controls.count()); i++) {
			for (const hover of [false, true]) {
				await page.mouse.move(0, 0);
				if (hover) await controls.nth(i).hover();
				await page.waitForTimeout(250);
				low.push(
					...(await controls.nth(i).evaluate((el, hover) => {
						const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
						const lum = (c: number[]) => {
							const f = (v: number) =>
								(v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
							return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
						};
						const ratio = (a: number[], b: number[]) => {
							const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
							return (x + 0.05) / (y + 0.05);
						};
						const panel = rgb(getComputedStyle(el.closest('[data-dc="panel"]')!).backgroundColor);
						const face = el.querySelector<HTMLElement>('.dc-button__face') ?? el;
						const fill = rgb(getComputedStyle(face).backgroundColor);
						const behind = fill.length === 4 && fill[3] === 0 ? panel : fill;
						const words = el.querySelector('.dc-button__label, .dcg-quiet-link__words') ?? el;
						const name = `${el.textContent?.trim()}${hover ? ' (hover)' : ''}`;
						const found: string[] = [];
						const text = ratio(rgb(getComputedStyle(words).color), behind);
						if (text < 4.5) found.push(`${name}: words ${text.toFixed(2)}`);
						const line = getComputedStyle(face);
						if (parseFloat(line.borderTopWidth) > 0 && behind === panel) {
							const edge = ratio(rgb(line.borderTopColor), panel);
							if (edge < 3) found.push(`${name}: line ${edge.toFixed(2)}`);
						}
						return found;
					}, hover))
				);
			}
		}
		expect(low).toEqual([]);
	});
}

test('the kit passes axe without night.css', async ({ page }) => {
	// night.css gives the core's page surface the void's value; without it the core keeps its own
	const night = () =>
		page.evaluate(() => {
			const root = getComputedStyle(document.documentElement);
			const value = (name: string) => root.getPropertyValue(name).trim();
			return value('--dc-surface-page') === value('--dcg-surface-void');
		});
	await open(page);
	expect(await night()).toBe(true);
	await open(page, '?night=off');
	expect(await night()).toBe(false);
	expect(await axe(page)).toEqual([]);
});

// The look set on the page's root: night.css stands aside, so paper's surfaces resolve
// (--dc-surface-overlay and the panel's surface would otherwise each be the other's value)
test('night.css does nothing under paper set on the root', async ({ page }) => {
	await open(page);
	await page.evaluate(() => document.documentElement.setAttribute('data-dc-theme', 'paper'));
	const panel = await page
		.locator('#panel .dcg-panel:not(.dcg-panel--lit)')
		.first()
		.evaluate((el) => getComputedStyle(el).backgroundColor);
	expect(panel).not.toBe('rgba(0, 0, 0, 0)');
	const paper = await page.evaluate(() => {
		const probe = document.createElement('div');
		probe.style.background = 'var(--dc-palette-paper)';
		document.body.append(probe);
		return getComputedStyle(probe).backgroundColor;
	});
	expect(panel).toBe(paper);
});

test('the kit hydrates with no console error', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	page.on('pageerror', (e) => errors.push(e.message));
	await open(page);
	// The scripts have run: every file is in, and Svelte has hydrated the page
	await page.waitForTimeout(500);
	expect(errors).toEqual([]);
});

test('the kit has one h1, every specimen is on it, and at most one panel is lit', async ({
	page
}) => {
	await open(page);
	await expect(page.locator('h1')).toHaveCount(1);
	for (const { id } of specimens) await expect(page.locator(`#${id}`)).toHaveCount(1);
	expect(await page.locator('.dcg-panel--lit').count()).toBeLessThanOrEqual(1);
});

for (const { id, piece, forced } of specimens) {
	test.describe(piece, () => {
		test('every control is a focus host, or inside one, and every host is a 44px target', async ({
			page
		}) => {
			await open(page);
			const report = await page.locator(`#${id}`).evaluate((root) => {
				const controls = root.querySelectorAll<HTMLElement>(
					// A disabled box (a row a rule keeps) and a hidden input are no controls
					'a[href], button, input:not(:disabled, [type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'
				);
				const loose = [...controls]
					.filter((c) => !c.closest('[data-dc-focus]'))
					// A link in running text takes the text ticks without an attribute
					.filter((c) => !(c.matches('a') && c.closest('p, dd, li, td')))
					.map((c) => c.outerHTML.slice(0, 80));
				const small = [...root.querySelectorAll<HTMLElement>('[data-dc-focus]')]
					.filter((host) => host.getAttribute('data-dc-focus') !== 'text')
					.map((host) => ({ host, box: host.getBoundingClientRect() }))
					.filter(({ box }) => box.height < 43.5 || box.width < 43.5)
					.map(({ host, box }) => `${host.outerHTML.slice(0, 60)}: ${box.width}x${box.height}`);
				return { loose, small };
			});
			expect(report.loose).toEqual([]);
			expect(report.small).toEqual([]);
		});

		test('320px with 200% text: nothing leaves the specimen, no word is split, no sideways scroll', async ({
			page
		}) => {
			await page.setViewportSize({ width: 320, height: 800 });
			await open(page);
			await page.addStyleTag({ content: 'html { font-size: 200% }' });
			await page.waitForTimeout(200);
			const report = await page.locator(`#${id}`).evaluate((root) => {
				const box = root.getBoundingClientRect();
				const out = [...root.querySelectorAll<HTMLElement>('*')]
					.filter((el) => el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"]'))
					.filter((el) => getComputedStyle(el).position !== 'absolute')
					// What scrolls in a box of its own (a wide table) is inside that box
					.filter((el) => !el.parentElement?.closest('[data-dc-scroll], pre'))
					// What a box of a point holds is for a screen reader alone (a stacked table's head)
					.filter((el) => {
						for (let up = el.parentElement; up && up !== root; up = up.parentElement)
							if (getComputedStyle(up).clipPath === 'inset(50%)') return false;
						return true;
					})
					.filter((el) => {
						const r = el.getBoundingClientRect();
						return r.left < box.left - 1 || r.right > box.right + 1;
					})
					.map((el) => el.outerHTML.slice(0, 80));
				const clipped = [...root.querySelectorAll<HTMLElement>('*')]
					.filter((el) => el.scrollWidth > el.clientWidth + 1)
					.filter((el) => /hidden|clip/.test(getComputedStyle(el).overflowX))
					// Words for a screen reader alone are a point, clipped on purpose
					.filter((el) => el.getBoundingClientRect().width > 1)
					.map((el) => el.outerHTML.slice(0, 80));
				// A word split over two lines though a line could hold it whole
				const split: string[] = [];
				const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
				for (let node = walker.nextNode(); node; node = walker.nextNode()) {
					const text = node as Text;
					const parent = text.parentElement!;
					let unseen = false;
					for (let up: Element | null = parent; up && up !== root; up = up.parentElement)
						if (getComputedStyle(up).clipPath === 'inset(50%)') unseen = true;
					if (unseen) continue;
					for (const word of text.data.matchAll(/\S+/g)) {
						const range = document.createRange();
						range.setStart(text, word.index!);
						range.setEnd(text, word.index! + word[0].length);
						const rects = [...range.getClientRects()].filter((r) => r.width > 0);
						const lines = new Set(rects.map((r) => Math.round(r.bottom)));
						if (lines.size < 2) continue;
						// The word set whole in its own font, and the line its block gives it
						const probe = document.createElement('span');
						probe.textContent = word[0];
						probe.style.whiteSpace = 'nowrap';
						probe.style.position = 'absolute';
						parent.append(probe);
						const whole = probe.getBoundingClientRect().width;
						probe.remove();
						let block: Element = parent;
						while (/^inline/.test(getComputedStyle(block).display) && block.parentElement)
							block = block.parentElement;
						const style = getComputedStyle(block);
						const line =
							block.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
						// A word breaks only where its line cannot hold it: never where the box may
						// shrink to a letter (overflow-wrap: anywhere), never where the line could
						if (getComputedStyle(parent).overflowWrap === 'anywhere')
							split.push(`${word[0]} (anywhere)`);
						else if (whole <= line + 1) split.push(`${word[0]} (${Math.round(whole)} in ${line})`);
					}
				}
				return { out, clipped, split, page: document.documentElement.scrollWidth <= innerWidth };
			});
			expect(report.out).toEqual([]);
			expect(report.clipped).toEqual([]);
			expect(report.split).toEqual([]);
			expect(report.page).toBe(true);
			expect(await axe(page, `#${id}`)).toEqual([]);
		});

		if (forced) {
			for (const colorScheme of ['dark', 'light'] as const) {
				test(`forced colours (${colorScheme})`, async ({ browser }) => {
					const context = await browser.newContext({ forcedColors: 'active', colorScheme });
					const page = await context.newPage();
					await open(page);
					await forced(page.locator(`#${id}`));
					await context.close();
				});
			}
		}
	});
}

test("Panel's head, wrapped at 320px with 200% text: it keeps its padding, and its title its words", async ({
	page
}) => {
	await open(page);
	await page.setViewportSize({ width: 320, height: 800 });
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	await page.waitForTimeout(200);
	const heads = await page.locator('#panel .dcg-panel__head').evaluateAll((all) =>
		all.map((el) => {
			const box = el.getBoundingClientRect();
			const title = el.querySelector('.dcg-panel__title')!;
			// The words split across lines: each word's letters on more than one line
			const split: string[] = [];
			const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
			for (let node = walker.nextNode(); node; node = walker.nextNode()) {
				const text = node.textContent ?? '';
				for (const match of text.matchAll(/\S+/g)) {
					const range = document.createRange();
					range.setStart(node, match.index);
					range.setEnd(node, match.index + match[0].length);
					const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
					if (tops.size < 2) continue;
					// A split is the last resort: only for a word no line of the band can hold
					const probe = document.createElement('span');
					const look = getComputedStyle(title);
					probe.style.cssText = `position:absolute;white-space:nowrap;font:${look.font};letter-spacing:${look.letterSpacing};text-transform:${look.textTransform}`;
					probe.textContent = match[0];
					document.body.append(probe);
					const wide = probe.getBoundingClientRect().width;
					probe.remove();
					const band = getComputedStyle(el);
					const room =
						el.clientWidth -
						parseFloat(band.paddingInlineStart) -
						parseFloat(band.paddingInlineEnd);
					if (wide <= room) split.push(match[0]);
				}
			}
			const target = parseFloat(getComputedStyle(el).minBlockSize);
			return {
				title: title.textContent,
				wrapped: box.height > target * 1.5,
				above: Math.round(title.getBoundingClientRect().top - box.top),
				split
			};
		})
	);
	// The full head wraps; every wrapped head keeps a padding over its title
	expect(heads.find((head) => head.title === 'Characters')?.wrapped).toBe(true);
	for (const head of heads) {
		if (head.wrapped) expect(head.above, head.title ?? '').toBeGreaterThanOrEqual(4);
		expect(head.split, head.title ?? '').toEqual([]);
	}
});

for (const width of [320, 375]) {
	test(`Picker's count is whole at ${width}px, never cut`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await open(page);
		const counts = await page.locator('#action-bar .dcg-picker__count').evaluateAll((all) =>
			all.map((el) => ({
				text: el.textContent,
				clipped: el.scrollWidth > el.clientWidth + 0.5,
				ellipsis: getComputedStyle(el).textOverflow === 'ellipsis',
				width: el.getBoundingClientRect().width
			}))
		);
		expect(counts.length).toBe(2);
		for (const c of counts) {
			expect(c.clipped).toBe(false);
			expect(c.ellipsis).toBe(false);
			expect(c.width).toBeGreaterThan(40);
		}
	});
}

test("A bar's quiet links start on the inset, whatever row they wrap to", async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 800 });
	await open(page);
	const lefts = await page.locator('#quiet-link [data-dc="action-bar"]').evaluate((bar) => {
		const left = (el: Element) => {
			// The words' own start: the link's first text or mark, not its box
			const range = document.createRange();
			range.selectNodeContents(el);
			return range.getBoundingClientRect().left;
		};
		const bounds = bar.getBoundingClientRect();
		const pad = parseFloat(getComputedStyle(bar).paddingLeft);
		return {
			inset: bounds.left + pad + parseFloat(getComputedStyle(bar).borderLeftWidth),
			links: [...bar.querySelectorAll('[data-dc="quiet-link"]')].map((l) => ({
				text: l.textContent?.trim(),
				left: left(l),
				top: l.getBoundingClientRect().top
			})),
			count: left(bar.querySelector('.dcg-actionbar__grow')!)
		};
	});
	// Wrapped: more than one row of links
	expect(new Set(lefts.links.map((l) => Math.round(l.top))).size).toBeGreaterThan(1);
	const rowStarts = [...new Set(lefts.links.map((l) => Math.round(l.top)))].map(
		(top) => lefts.links.filter((l) => Math.round(l.top) === top)[0]
	);
	for (const l of rowStarts) expect(Math.abs(l.left - lefts.inset)).toBeLessThan(2);
	expect(Math.abs(lefts.count - lefts.inset)).toBeLessThan(2);
});

for (const [width, size, want] of [
	[1280, '100%', 16],
	[320, '200%', 8]
] as const) {
	test(`ActionBar's inset at ${width}px, ${size} text: ${want}px, the narrow one under 15rem, as a panel's`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await open(page);
		await page.addStyleTag({ content: `html { font-size: ${size} }` });
		await page.waitForTimeout(150);
		const pads = await page
			.locator('#action-bar [data-dc="action-bar"]')
			.evaluateAll((all) => all.map((el) => parseFloat(getComputedStyle(el).paddingLeft)));
		for (const pad of pads) expect(Math.round(pad)).toBe(want * (size === '200%' ? 2 : 1));
	});
}

for (const width of [375, 390, 1280]) {
	test(`ActionBar: the builder's bar (back, picker, next, one primary) is one row at ${width}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await open(page);
		const bar = page.getByTestId('builder-bar').locator('[data-dc="action-bar"]');
		const tops = await bar.evaluate((el) => {
			const kids = [
				...el.querySelectorAll('[data-dc="icon-button"], [data-dc="picker"], [data-dc="button"]')
			];
			const box = el.getBoundingClientRect();
			return {
				rows: kids.map((k) => {
					const r = k.getBoundingClientRect();
					return Math.round(r.top + r.height / 2);
				}),
				over: kids.some((k) => k.getBoundingClientRect().right > box.right + 0.5),
				picker: el.querySelector('[data-dc="picker"]')!.getBoundingClientRect().width
			};
		});
		// one row: every control's centre on one line
		expect(Math.max(...tops.rows) - Math.min(...tops.rows)).toBeLessThanOrEqual(2);
		expect(tops.over).toBe(false);
	});
}

test("Panel's head at 375px has two shapes, both on one left edge: title and action share a line with the count under, or title, count, action stacked", async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 900 });
	await open(page);
	const read = (id: string) =>
		page.getByTestId(id).evaluate((el) => {
			const box = (sel: string) => {
				const r = el.querySelector(`header ${sel}`)!.getBoundingClientRect();
				return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
			};
			const pad = parseFloat(getComputedStyle(el.querySelector('header')!).paddingRight);
			const h = el.querySelector('header')!.getBoundingClientRect();
			return {
				title: box('.dcg-panel__title'),
				meta: box('.dcg-panel__meta'),
				action: box('.dcg-panel__action'),
				end: h.right - pad
			};
		});
	const fits = await read('head-fits');
	// One line of title and action; the count under the title at its left edge
	expect(fits.action.top).toBeLessThan(fits.title.bottom);
	expect(fits.meta.top).toBeGreaterThanOrEqual(fits.title.bottom - 1);
	expect(Math.abs(fits.meta.left - fits.title.left)).toBeLessThan(1);
	expect(Math.abs(fits.action.right - fits.end)).toBeLessThan(1);
	const stack = await read('head-stacks');
	expect(stack.meta.top).toBeGreaterThanOrEqual(stack.title.bottom - 1);
	expect(stack.action.top).toBeGreaterThanOrEqual(stack.meta.bottom - 1);
	expect(Math.abs(stack.meta.left - stack.title.left)).toBeLessThan(1);
	expect(Math.abs(stack.action.left - stack.title.left)).toBeLessThan(1);
});

test("Panel's head: a 570px panel's title, count and button share one line, the button at the end (item 7)", async ({
	page
}) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await open(page);
	const panel = page.getByTestId('head-one-line');
	const parts = await panel.evaluate((el) => {
		const head = el.querySelector('header')!;
		const box = (sel: string) => {
			const r = head.querySelector(sel)!.getBoundingClientRect();
			return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
		};
		const h = head.getBoundingClientRect();
		const pad = parseFloat(getComputedStyle(head).paddingRight);
		const face = el.querySelector('.dcg-panel__action .dc-button__face')!.getBoundingClientRect();
		const rule = parseFloat(getComputedStyle(head).borderBottomWidth);
		return {
			width: h.width,
			above: face.top - h.top,
			below: h.bottom - rule - face.bottom,
			end: h.right - pad,
			title: box('.dcg-panel__title'),
			meta: box('.dcg-panel__meta'),
			action: box('.dcg-panel__action')
		};
	});
	expect(parts.width).toBeGreaterThan(560);
	expect(parts.width).toBeLessThan(600);
	// One line: each part's top is above the others' bottoms
	for (const part of [parts.meta, parts.action]) {
		expect(part.top).toBeLessThan(parts.title.bottom);
		expect(parts.title.top).toBeLessThan(part.bottom);
	}
	// A filled action's face is centred on the head's height, the plate hanging below it
	expect(Math.abs(parts.above - parts.below)).toBeLessThan(1);
	// The count by the title, the button at the end
	expect(parts.meta.left).toBeGreaterThan(parts.title.right - 1);
	expect(Math.abs(parts.action.right - parts.end)).toBeLessThan(1);
});

test('Door at 320px with 200% text: its chevron and its glyph stay on the row of its words', async ({
	page
}) => {
	await open(page);
	await page.setViewportSize({ width: 320, height: 800 });
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	await page.waitForTimeout(200);
	const doors = await page.locator('#doors [data-dc="door"]').evaluateAll((all) =>
		all.map((door) => {
			const text = door.querySelector('.dcg-door__text')!.getBoundingClientRect();
			const mark = door.querySelector('.dcg-mark')!.getBoundingClientRect();
			const glyph = door.querySelector('.dcg-door__glyph');
			const g = glyph?.getBoundingClientRect();
			// Beside the words: its middle within the words' height, at their side
			const beside = (box: DOMRect, after: boolean) =>
				box.width === 0 ||
				(box.top + box.height / 2 > text.top &&
					box.top + box.height / 2 < text.bottom &&
					(after ? box.left >= text.right - 0.5 : box.right <= text.left + 0.5));
			return {
				title: door.querySelector('.dcg-door__title')!.textContent!.trim(),
				mark: beside(mark, true),
				glyph: !g || beside(g, false)
			};
		})
	);
	for (const door of doors) expect(door, door.title).toEqual({ ...door, mark: true, glyph: true });
});

test("a linked Slot: the thing it holds is the link's words, the whole slot its target, its marks inside its edge", async ({
	page
}) => {
	await open(page);
	const link = page.getByTestId('slot-linked');
	await expect(link).toHaveAccessibleName('Grip Plates');
	const slot = page.locator('#slot li[data-dc="slot"]', { has: link });
	await expect(slot.locator('.dcg-slot__label')).toHaveText(/^Left arm/);
	// The socket's place, its number and its facts are the link's target too
	await slot.scrollIntoViewIfNeeded();
	const targets = await slot.evaluate((el) =>
		['.dcg-slot__index', '.dcg-slot__label', '.dcg-slot__meta'].map((part) => {
			const box = el.querySelector(part)!.getBoundingClientRect();
			const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
			return hit?.closest('a')?.getAttribute('data-testid') ?? null;
		})
	);
	expect(targets).toEqual(['slot-linked', 'slot-linked', 'slot-linked']);
	await link.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(link).toBeFocused();
	const inside = await slot.evaluate((el) => {
		const mark = getComputedStyle(el, '::after');
		return { clip: mark.clipPath, top: parseFloat(mark.top), left: parseFloat(mark.left) };
	});
	expect(inside.clip).toContain('polygon');
	expect(inside.top).toBeGreaterThanOrEqual(0);
	expect(inside.left).toBeGreaterThanOrEqual(0);
});

test("Panel's head: the tool's words where its place has room, its glyph alone where not, and a narrow panel's button has no mark", async ({
	page
}) => {
	await open(page);
	const tool = page.locator('#panel .dcg-panel__tools [data-dc="quiet-link"]').first();
	const words = tool.locator('.dcg-quiet-link__words');
	expect(await words.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(40);

	await page.setViewportSize({ width: 320, height: 800 });
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	await page.waitForTimeout(200);
	await expect(tool).toHaveAccessibleName('Edit in Ops: Locations');
	expect(await words.evaluate((el) => el.getBoundingClientRect().width)).toBeLessThanOrEqual(1);
	// The tool is one target square at the end of a line, beside the title or under it (a title
	// that does not fit beside it takes its own line), never over it
	const box = await tool.evaluate((el) => {
		const r = el.getBoundingClientRect();
		const head = el.closest('header')!.getBoundingClientRect();
		const title = el.closest('header')!.querySelector('.dcg-panel__title')!.getBoundingClientRect();
		const apart = title.right <= r.left + 0.5 || title.bottom <= r.top + 0.5;
		const end = Math.abs(
			head.right - parseFloat(getComputedStyle(el.closest('header')!).paddingRight) - r.right
		);
		return { width: r.width, height: r.height, apart: apart && end < 1 };
	});
	expect(box.width).toBeGreaterThanOrEqual(43.5);
	expect(box.height).toBeGreaterThanOrEqual(43.5);
	expect(box.apart).toBe(true);
	// A tool with no glyph keeps its words: there would be nothing else to see
	await tool.locator('.dcg-quiet-link__glyph').evaluate((el) => el.remove());
	expect(await words.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(1);
	const mark = await page
		.locator('#panel .dcg-panel__action [data-dc="button"]')
		.first()
		.evaluate((el) => getComputedStyle(el).getPropertyValue('--dc-button-mark-display').trim());
	expect(mark).toBe('none');
});

for (const [width, size] of [
	[1440, '100%'],
	[320, '200%']
] as const) {
	test(`Panel's empty tools at ${width}px, ${size} text: the place is drawn, and a link that arrives moves nothing`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await open(page);
		await page.addStyleTag({ content: `html { font-size: ${size} }` });
		await page.waitForTimeout(200);
		const panel = page.getByTestId('tools-empty');
		const tools = panel.locator('.dcg-panel__tools');
		await expect(tools).toHaveCount(1);
		expect(await tools.evaluate((el) => el.childElementCount)).toBe(0);
		const where = () =>
			panel.evaluate((el) =>
				['.dcg-panel__head', '.dcg-panel__title', '.dcg-panel__meta'].map((part) => {
					const r = el.querySelector(part)!.getBoundingClientRect();
					return [r.left, r.top, r.width, r.height];
				})
			);
		const before = await where();
		// The link arrives: the other panel's tool, as it is drawn
		await page.evaluate(() => {
			const link = document.querySelector('#panel .dcg-panel__tools [data-dc="quiet-link"]')!;
			document
				.querySelector('[data-testid="tools-empty"] .dcg-panel__tools')!
				.append(link.cloneNode(true));
		});
		await page.waitForTimeout(100);
		expect(await where()).toEqual(before);
	});
}

test('List with columns: rows side by side where two fit, one under another where not, every row keeps its line', async ({
	page
}) => {
	const rows = page.locator('#list ul.dcg-list--columns > li > .dcg-row');
	const tops = () => rows.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page);
	// The kit's columns are narrower than two fields: give the specimen a list's width
	const width = await page.addStyleTag({ content: '#list { inline-size: 50rem }' });
	await page.waitForTimeout(100);
	const wide = await tops();
	expect(wide[0]).toBe(wide[1]);
	expect(await rows.last().evaluate((el) => getComputedStyle(el).borderBottomWidth)).not.toBe(
		'0px'
	);
	await width.evaluate((el) => (el as Element).remove());
	await page.waitForTimeout(100);
	const narrow = await tops();
	expect(narrow[1]).toBeGreaterThan(narrow[0]);
});

test("ActionBar's foot: 0 where its one row fits the window, far below it where not, by its needs", async ({
	page
}) => {
	const foot = (bar: Locator) =>
		bar.evaluate((el) => {
			// The frame's use of it: the bar's offset from the window's foot
			el.style.insetBlockEnd = 'var(--dcg-actionbar-foot)';
			el.style.position = 'relative';
			return parseFloat(getComputedStyle(el).bottom);
		});
	const steps = page.locator('#action-bar [data-dc="action-bar"]').first(); // needs 30rem
	const plain = page.locator('#action-bar [data-dc="action-bar"]').last(); // 14rem
	const bulk = page.locator('#quiet-link [data-dc="action-bar"]'); // 22.5rem
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page);
	for (const bar of [steps, plain, bulk]) expect(await foot(bar)).toBe(0);
	// 400px: Cancel and Save fit, and a selection's four; the 30rem row does not
	await page.setViewportSize({ width: 400, height: 900 });
	await page.waitForTimeout(100);
	expect(await foot(plain)).toBe(0);
	expect(await foot(bulk)).toBe(0);
	expect(await foot(steps)).toBeLessThan(-10000);
	// 340px: a selection's row does not fit either
	await page.setViewportSize({ width: 340, height: 900 });
	await page.waitForTimeout(100);
	expect(await foot(plain)).toBe(0);
	expect(await foot(bulk)).toBeLessThan(-10000);
	// The frame says what it takes beside the bar (a rail): at 1440px a rail of 1300px leaves
	// Cancel and Save no room
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.waitForTimeout(100);
	expect(await foot(plain)).toBe(0);
	await plain.evaluate((el) =>
		el.parentElement?.style.setProperty('--dcg-actionbar-beside', '1300px')
	);
	expect(await foot(plain)).toBeLessThan(-10000);
});

test("a very narrow ActionBar's buttons draw no mark", async ({ page }) => {
	const mark = () =>
		page
			.locator('#action-bar [data-dc="action-bar"] [data-dc="button"]')
			.last()
			.evaluate((el) => getComputedStyle(el).getPropertyValue('--dc-button-mark-display').trim());
	await open(page);
	expect(await mark()).not.toBe('none');
	await page.setViewportSize({ width: 320, height: 800 });
	await page.addStyleTag({ content: 'html { font-size: 200% }' });
	await page.waitForTimeout(200);
	expect(await mark()).toBe('none');
});

test('Doors with columns one stand one to a line at any width, none taking two places', async ({
	page
}) => {
	for (const width of [375, 1280]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		// Wide as a page's column, where auto would stand several to a line
		await page.getByTestId('doors-one').evaluate((el) => (el.style.width = '60rem'));
		const boxes = await page
			.getByTestId('doors-one')
			.locator('> li')
			.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
		expect(boxes).toHaveLength(3);
		for (const b of boxes) expect(Math.abs(b.left - boxes[0].left)).toBeLessThan(1);
		for (const b of boxes) expect(Math.abs(b.width - boxes[0].width)).toBeLessThan(1);
		expect(boxes[1].top).toBeGreaterThan(boxes[0].bottom - 1);
	}
});

test('a Reading table with labels stacks on a phone: no sideways scroll, cells on one edge, label over value', async ({
	page
}) => {
	for (const width of [320, 375]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		const box = page.locator('#reading [data-dc-scroll]');
		const fits = await box.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
		expect(fits, `no sideways scroll at ${width}`).toBe(true);
		const lefts = await box
			.locator('tbody th, tbody td')
			.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
		expect(new Set(lefts).size, `one edge at ${width}`).toBe(1);
		const cell = box.locator('tbody tr').first().locator('td').first();
		const label = await cell.evaluate((el) => getComputedStyle(el, '::before').display);
		expect(label).toBe('block');
	}
});

test('a RowGroup count and its lit pips take the specialty band’s text colour only on that band', async ({
	page
}) => {
	const colours = (count: Locator) =>
		count.evaluate((el) => ({
			text: getComputedStyle(el).color,
			lit: getComputedStyle(el.querySelector('.is-on')!).backgroundColor
		}));
	for (const query of ['', '?theme=paper']) {
		await open(page, query);
		const group = page.locator('#row-group');
		const band = group.getByRole('heading', { name: /Wirephreak/ });
		const ink = await band.evaluate((el) => getComputedStyle(el).color);
		expect(await colours(band.locator('[data-dc="pips"]'))).toEqual({ text: ink, lit: ink });
		expect(describeFinish(await finishOf(page, { root: '#row-group', rules: ['C4'] }))).toEqual([]);
		expect(await colours(group.locator('legend [data-dc="pips"]'))).toEqual(
			await colours(page.locator('#pips [data-dc="pips"]').first())
		);
	}
});

test('operatorBadge frames the operator text without showing owner chips', async ({ page }) => {
	await page.goto(URL);
	const plates = page.locator('#plate [data-dc="plate"]');
	const operator = plates.filter({ hasText: 'Not shared' });
	const badge = operator.getByText('Not shared');
	await expect(badge).toHaveCSS('border-top-style', 'solid');
	await expect(badge).toHaveCSS('border-top-width', '1px');
	await expect(operator.locator('[data-dc="chip"]')).toHaveCount(0);
	await expect(plates.locator('.dcg-plate__operator').last()).toHaveCSS('border-top-style', 'none');
});

test('smallLinks gives just the linked facts the small face', async ({ page }) => {
	await page.goto(URL);
	const record = page.getByTestId('readout-record');
	const link = record.getByRole('link');
	const plain = record.getByText('Tunnel', { exact: true });
	const regular = page.getByTestId('last-link').getByRole('link');
	await expect(regular).toHaveCSS('font', await plain.evaluate((el) => getComputedStyle(el).font));
	const quiet = page.locator('#quiet-link').getByText('All characters');
	await expect(link).toHaveCSS('font', await quiet.evaluate((el) => getComputedStyle(el).font));
});

test('the Plate shares its second line and keeps Journal and Download PDF the same height', async ({
	page
}) => {
	for (const width of [375, 390]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		await page.evaluate(() => document.fonts.ready);
		const plate = page.locator('#plate');
		await expect(plate.getByText('Download PDF', { exact: true })).toHaveCount(2);
		expect(
			describeFinish(await finishOf(page, { root: '#plate', rules: ['K2'] })),
			`Plate actions at ${width}`
		).toEqual([]);
		const tops = await page
			.locator('#plate [data-dc="plate"]')
			.first()
			.locator('.dcg-plate__actions > *')
			.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
		expect(tops).toHaveLength(3);
		expect(tops[1], `second and third share a line at ${width}`).toBe(tops[2]);
		expect(tops[1]).toBeGreaterThan(tops[0]);
	}
});

test('a Readout ends on its last line: no band under its last fact, last value a link, beside text (S6)', async ({
	page
}) => {
	for (const width of [375, 1280]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		await page.evaluate(() => document.fonts.ready);
		for (const id of ['readout-record', 'readout-tall']) {
			const root = `[data-testid="${id}"]`;
			expect(
				describeFinish(await finishOf(page, { root, rules: ['S6'] })),
				`${id} at ${width}`
			).toEqual([]);
			const m = await page.locator(root).evaluate((el) => {
				const r = el.querySelector('[data-dc="readout"]')!.getBoundingClientRect();
				const link = [...el.querySelectorAll('[data-dc="readout"] a')]
					.at(-1)!
					.getBoundingClientRect();
				const body = el.getBoundingClientRect();
				return { readoutToPanel: body.bottom - r.bottom, linkBelowReadout: link.bottom - r.bottom };
			});
			console.log(id, width, JSON.stringify(m));
		}
	}
});

test('a text Field, a select and a Combobox side by side are as high and start their text at one place', async ({
	page
}) => {
	for (const width of [375, 1280]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		const m = await page.locator('[data-testid="controls"]').evaluate((el) =>
			[...el.querySelectorAll('input, select')].map((c) => {
				const r = c.getBoundingClientRect();
				const s = getComputedStyle(c);
				return {
					h: r.height,
					text: r.left + parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth),
					font: s.fontSize
				};
			})
		);
		expect(m).toHaveLength(3);
		for (const c of m) {
			expect(c.h).toBe(m[0].h);
			expect(c.text).toBeCloseTo(m[0].text, 0);
			expect(c.font).toBe('16px');
		}
	}
});

for (const width of [375, 1280]) {
	test(`every head whose title and action share a line is one height, ${width}px; a wrapped action has equal room`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		await page.evaluate(() => document.fonts.ready);
		const heads = await page.evaluate(() =>
			[...document.querySelectorAll('.kit__specimens [data-dc="panel"] > header')].map((h) => {
				const hr = h.getBoundingClientRect();
				const action = h.querySelector('.dcg-panel__action');
				const lead = h.querySelector('.dcg-panel__lead');
				const face = action?.querySelector('.dc-button__face');
				const meta = h.querySelector('.dcg-panel__meta');
				const wrappedAction =
					!!action &&
					!!lead &&
					action.getBoundingClientRect().top >= lead.getBoundingClientRect().bottom - 1;
				const rule = parseFloat(getComputedStyle(h).borderBottomWidth);
				return {
					title: h.querySelector('.dcg-panel__title')?.textContent?.trim() ?? '',
					height: hr.height,
					wrappedAction,
					narrow:
						hr.width < 15 * 16 ||
						(h.querySelector('.dcg-panel__title')?.getBoundingClientRect().height ?? 0) > 34,
					above:
						face && meta
							? face.getBoundingClientRect().top - meta.getBoundingClientRect().bottom
							: 0,
					below: face ? hr.bottom - rule - face.getBoundingClientRect().bottom : 0,
					plate: face
						? hr.bottom - rule - (face.closest('.dc-button')?.getBoundingClientRect().bottom ?? 0)
						: 0
				};
			})
		);
		const one = heads.filter((h) => !h.wrappedAction && !h.narrow);
		expect(one.length).toBeGreaterThan(8);
		const want = one[0].height;
		for (const h of one) expect(h.height, `${h.title} at ${width}`).toBeCloseTo(want, 0);
		const wrapped = heads.filter((h) => h.wrappedAction && !h.narrow);
		for (const h of wrapped) {
			expect(
				Math.abs(h.above - h.below),
				`${h.title}: room over ${h.above} and under ${h.below} the face`
			).toBeLessThan(1);
			expect(h.plate, `${h.title}: the plate inside the head`).toBeGreaterThan(0.5);
		}
	});
}

test('a Fold row with `level` and one without have one row height and one title box', async ({
	page
}) => {
	for (const width of [375, 1280]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		await page.evaluate(() => document.fonts.ready);
		const rows = await page.evaluate(() =>
			['Filters', 'What it is for'].map((name) => {
				const title = [...document.querySelectorAll('#fold [data-dc-title]')].find(
					(t) => t.textContent?.trim() === name
				)!;
				const summary = title.closest('summary')!;
				const s = summary.getBoundingClientRect();
				const t = title.getBoundingClientRect();
				return {
					tag: title.tagName,
					row: s.height,
					titleTop: t.top - s.top,
					titleHeight: t.height,
					left: t.left - s.left
				};
			})
		);
		expect(rows[0].tag).not.toBe(rows[1].tag);
		expect(rows[1].row, `row height at ${width}`).toBeCloseTo(rows[0].row, 0);
		expect(rows[1].titleHeight).toBeCloseTo(rows[0].titleHeight, 0);
		expect(rows[1].titleTop).toBeCloseTo(rows[0].titleTop, 0);
		expect(rows[1].left).toBeCloseTo(rows[0].left, 0);
	}
});

test('a Plate with two actions and no primary shares one line; with a primary the others share the next (S9)', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 900 });
	await page.goto(URL);
	const lines = await page.locator('#plate [data-dc="plate"]').evaluateAll((plates) =>
		plates.map((p) =>
			[...p.querySelectorAll('.dcg-plate__actions > *')].map((a) => {
				const r = a.getBoundingClientRect();
				return { top: Math.round(r.top), width: Math.round(r.width) };
			})
		)
	);
	const two = lines.filter((l) => l.length === 2);
	expect(two.length).toBeGreaterThan(0);
	for (const l of two) expect(l[0].top).toBe(l[1].top);
	const three = lines.filter((l) => l.length === 3);
	for (const l of three) {
		expect(l[1].top).toBe(l[2].top);
		expect(l[1].top).toBeGreaterThan(l[0].top);
	}
});

for (const width of [375, 1280]) {
	test(`a Readout's link value is drawn as plain words are, one line or several, ${width}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		await page.evaluate(() => document.fonts.ready);
		const m = await page.evaluate(() => {
			const lastWords = (dd: Element) => {
				const walker = document.createTreeWalker(dd, NodeFilter.SHOW_TEXT);
				let last: Node | null = null;
				for (let n = walker.nextNode(); n; n = walker.nextNode())
					if (n.textContent?.trim()) last = n;
				const range = document.createRange();
				range.selectNodeContents(last!);
				return range.getBoundingClientRect();
			};
			const facts = [
				...document.querySelectorAll('[data-testid="links-pairs"] .dcg-readout__fact')
			];
			const rows = facts.map((f) => {
				const dd = f.querySelector('dd')!;
				const a = dd.querySelector('a');
				const fr = f.getBoundingClientRect();
				const content = {
					top: fr.top + parseFloat(getComputedStyle(f).paddingTop),
					bottom:
						fr.bottom -
						parseFloat(getComputedStyle(f).paddingBottom) -
						parseFloat(getComputedStyle(f).borderBottomWidth)
				};
				const w = lastWords(dd);
				const first = (() => {
					const walker = document.createTreeWalker(dd, NodeFilter.SHOW_TEXT);
					const r = document.createRange();
					r.selectNodeContents(walker.nextNode()!);
					return r.getBoundingClientRect();
				})();
				return {
					height: fr.height,
					link: !!a,
					target: a ? a.getBoundingClientRect().height : 0,
					wordsTop: first.top - content.top,
					wordsBottom: content.bottom - w.bottom
				};
			});
			const gap = (id: string, after: string) => {
				const root = document.querySelector(`[data-testid="${id}"]`)!;
				const w = lastWords(root.querySelector('dd')!);
				const next = document.querySelector(`[data-testid="${after}"] dt`)!.getBoundingClientRect();
				return next.top - w.bottom;
			};
			return {
				rows,
				gaps: [
					gap('last-plain', 'after-plain'),
					gap('last-link', 'after-link'),
					gap('last-lines', 'after-lines')
				]
			};
		});
		// Same words, same fact height: a link's fact is as high as the plain one, one line or several
		expect(m.rows[2].height).toBeCloseTo(m.rows[1].height, 0);
		expect(m.rows[4].height).toBeCloseTo(m.rows[3].height, 0);
		expect(m.rows[3].height).toBeGreaterThan(m.rows[1].height + 10);
		// A link's words are never outside its fact's content box: they stand exactly where the same
		// plain words do, at the top and the bottom, one line or several
		for (const [plain, link] of [
			[1, 2],
			[3, 4]
		]) {
			expect(m.rows[link].wordsTop).toBeCloseTo(m.rows[plain].wordsTop, 0);
			expect(m.rows[link].wordsBottom).toBeCloseTo(m.rows[plain].wordsBottom, 0);
		}
		// The target is a whole 44px at least
		expect(m.rows[2].target).toBeGreaterThanOrEqual(43.9);
		expect(m.rows[4].target).toBeGreaterThanOrEqual(43.9);
		// From a last fact's words to what follows: the same, plain, a link or a link of two lines
		expect(m.gaps[1]).toBeCloseTo(m.gaps[0], 0);
		expect(m.gaps[2]).toBeCloseTo(m.gaps[0], 0);
	});
}

test('a Panel foot is hidden only where it draws nothing: no element and no words', async ({
	page
}) => {
	for (const width of [375, 1280]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(URL);
		await page.evaluate(() => document.fonts.ready);
		const foot = (id: string) =>
			page.locator(`[data-testid="${id}"]`).evaluate((panel) => {
				const f = panel.querySelector('footer');
				if (!f) return null;
				const s = getComputedStyle(f);
				const r = f.getBoundingClientRect();
				return {
					height: r.height,
					rule: s.borderTopWidth,
					padding: s.paddingTop,
					display: s.display
				};
			});
		// Words alone: drawn, with its rule and padding
		const words = await foot('foot-words');
		expect(words?.display).not.toBe('none');
		expect(words?.height).toBeGreaterThan(30);
		expect(parseFloat(words!.rule)).toBeGreaterThan(0);
		expect(parseFloat(words!.padding)).toBeGreaterThan(0);
		// A pager of several pages: drawn
		const pager = await foot('foot-pager');
		expect(pager?.display).not.toBe('none');
		expect(pager?.height).toBeGreaterThan(30);
		// A pager of one page: no room, no rule
		const none = await foot('foot-none');
		expect(none?.display).toBe('none');
		expect(none?.height).toBe(0);
		// No foot prop: no footer at all
		expect(await foot('foot-absent')).toBeNull();
	}
});
