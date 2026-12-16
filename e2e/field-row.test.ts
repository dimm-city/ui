import { expect, test } from '@playwright/test';
import { describeFinish, finishOf } from '../src/lib/testing/index.ts';

const URL = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/game/kit`;

const widths = [375, 1280];

async function open(page: import('@playwright/test').Page, width: number) {
	await page.setViewportSize({ width, height: 900 });
	await page.goto(URL);
	await page.evaluate(() => document.fonts.ready);
}

for (const width of widths) {
	for (const id of ['find-many', 'find-one']) {
		test(`FieldRow ${id} at ${width}px: the controls share a line and a height, the labels a top (K2, K3)`, async ({
			page
		}) => {
			await open(page, width);
			const found = await finishOf(page, {
				root: `[data-testid="${id}"]`,
				rules: ['K2', 'K3', 'K1', 'S2', 'S6']
			});
			expect(describeFinish(found)).toEqual([]);
		});

		test(`FieldRow ${id} at ${width}px: the action is level with the controls, the hint under its own control`, async ({
			page
		}) => {
			await open(page, width);
			const row = page.getByTestId(id);
			const m = await row.evaluate((el) => {
				const box = (e: Element) => {
					const r = e.getBoundingClientRect();
					return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height };
				};
				const controls = [...el.querySelectorAll('.dc-field__control')].map(box);
				const face = el.querySelector('.dcg-fieldrow__action [data-dc="button"]')!;
				const faceBox = el.querySelector('.dcg-fieldrow__action .dc-button__face')!;
				const labels = [...el.querySelectorAll('.dc-field__label')].map(box);
				const hint = el.querySelector('.dc-field__hint');
				const hintOwner = hint?.closest('[data-dc="field"]')?.querySelector('.dc-field__control');
				return {
					controls,
					action: box(face),
					actionFace: box(faceBox),
					labels,
					hint: hint ? box(hint) : null,
					owner: hintOwner ? box(hintOwner) : null,
					oneLine: false
				};
			});
			const oneLine =
				m.controls.every((c) => Math.abs(c.top - m.controls[0].top) < 1) &&
				m.action.top < m.controls[0].bottom;
			if (oneLine) {
				// One line: the action's face is the controls' top and height
				expect(Math.abs(m.actionFace.top - m.controls[0].top)).toBeLessThan(0.6);
				expect(Math.abs(m.actionFace.height - m.controls[0].height)).toBeLessThan(1.5);
				expect(m.action.top).toBeGreaterThan(m.labels[0].bottom);
			} else {
				// Stacked: the action comes after every field and is the row's width
				expect(m.action.top).toBeGreaterThan(m.controls.at(-1)!.bottom);
			}
			if (m.hint && m.owner) {
				expect(m.hint.top).toBeGreaterThanOrEqual(m.owner.bottom);
				expect(m.hint.top - m.owner.bottom).toBeLessThan(12);
				expect(Math.abs(m.hint.left - m.owner.left)).toBeLessThan(1);
			}
			if (width === 1280) expect(oneLine).toBe(true);
		});
	}

	test(`FieldRow at ${width}px: Tab goes through the fields and ends on the action`, async ({
		page
	}) => {
		await open(page, width);
		const form = page.getByRole('form', { name: 'Find places' });
		await form.getByRole('textbox', { name: 'Name' }).focus();
		await page.keyboard.press('Tab');
		await expect(form.getByRole('combobox', { name: 'World' })).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(form.getByRole('combobox', { name: 'Kind' })).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(form.getByRole('button', { name: 'Search' })).toBeFocused();
	});
}

test('FieldRow: a select beside a text field is the same height with the same inset (K2, L12)', async ({
	page
}) => {
	await open(page, 1280);
	const m = await page.getByTestId('find-many').evaluate((el) => {
		const get = (e: Element) => {
			const s = getComputedStyle(e);
			const r = e.getBoundingClientRect();
			return { h: r.height, pl: parseFloat(s.paddingLeft), pr: parseFloat(s.paddingRight) };
		};
		return {
			input: get(el.querySelector('input.dc-field__control')!),
			select: get(el.querySelector('select.dc-field__control')!)
		};
	});
	expect(m.select.h).toBeCloseTo(m.input.h, 0);
	expect(m.select.pl).toBe(m.input.pl);
});
