/**
 * The game frames in paper (game/theme.css redeclares the role-built tokens per light theme):
 * Dialog and Caption have a paper surface under ink text (4.5:1), their edge, divider and the
 * close icon 3:1, and no shadow behind a clipped corner.
 */
import { test, expect, type Page, type Locator } from '@playwright/test';

const URL = 'http://localhost:4319/game';

async function open(page: Page, theme?: string) {
	await page.goto(URL, { waitUntil: 'networkidle' });
	await page.evaluate((t) => {
		if (t) document.documentElement.dataset.dcTheme = t;
		return document.fonts.ready;
	}, theme);
}

/** The first colour in a computed value, as [r, g, b] */
const rgb = (value: string): number[] => {
	const hex = /#([\da-f]{2})([\da-f]{2})([\da-f]{2})/i.exec(value);
	if (hex) return [1, 2, 3].map((i) => parseInt(hex[i], 16));
	const srgb = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/.exec(value);
	if (srgb) return [1, 2, 3].map((i) => Number(srgb[i]) * 255);
	const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)/.exec(value);
	expect(m, value).not.toBeNull();
	return [Number(m![1]), Number(m![2]), Number(m![3])];
};
const lum = ([r, g, b]: number[]) => {
	const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
	return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: number[], b: number[]) => {
	const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};
const css = (el: Locator, prop: string) =>
	el.evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);

test('paper Dialog: a paper panel with ink text, a 3:1 edge, divider and close icon, no shadow', async ({
	page
}) => {
	await open(page, 'paper');
	await page.getByRole('button', { name: 'Open the rules' }).click();
	const dialog = page.getByRole('dialog', { name: 'Rules' });
	await expect(dialog).toBeVisible();
	const panel = dialog.locator('.dcg-dialog__panel');
	const surface = rgb(await css(panel, 'background-color'));
	expect(await css(panel, 'box-shadow')).toBe('none');
	for (const [name, el] of [
		['title', dialog.locator('.dcg-dialog__title')],
		['body', dialog.locator('.dcg-dialog__content p').first()]
	] as const) {
		expect(ratio(rgb(await css(el, 'color')), surface), name).toBeGreaterThanOrEqual(4.5);
	}
	const close = dialog.locator('.dcg-dialog__close');
	// the icon is the button's colour at its opacity
	const opacity = Number(await css(close, 'opacity'));
	const ink = rgb(await css(close, 'color'));
	const shown = ink.map((c, i) => c * opacity + surface[i] * (1 - opacity));
	expect(ratio(shown, surface), 'close icon').toBeGreaterThanOrEqual(3);
	expect(
		ratio(rgb(await css(dialog.locator('.dcg-dialog__header'), 'border-bottom-color')), surface),
		'divider'
	).toBeGreaterThanOrEqual(3);
	const edge = rgb(await css(dialog.locator('.dcg-dialog__frame'), '--aug-border-bg'));
	expect(ratio(edge, surface), 'frame edge').toBeGreaterThanOrEqual(3);
});

test('paper Caption: a paper surface under ink text, a 3:1 edge', async ({ page }) => {
	await open(page, 'paper');
	await page.getByRole('button', { name: 'Show the caption' }).click();
	const caption = page.locator('.dcg-caption');
	await expect(caption).toBeVisible();
	const frame = caption.locator('.dcg-caption__frame');
	const surface = rgb(await css(frame, 'background-color'));
	expect(ratio(rgb(await css(caption, 'color')), surface), 'text').toBeGreaterThanOrEqual(4.5);
	expect(
		ratio(rgb(await css(caption.locator('.dcg-caption__label'), 'color')), surface),
		'label'
	).toBeGreaterThanOrEqual(4.5);
	expect(
		ratio(rgb(await css(frame, '--aug-border-bg')), surface),
		'frame edge'
	).toBeGreaterThanOrEqual(3);
});

test('the night Dialog keeps its dark panel and shadow', async ({ page }) => {
	await open(page);
	await page.getByRole('button', { name: 'Open the rules' }).click();
	const panel = page.getByRole('dialog', { name: 'Rules' }).locator('.dcg-dialog__panel');
	expect(rgb(await css(panel, 'background-color'))).toEqual([11, 22, 34]);
	expect(await css(panel, 'box-shadow')).not.toBe('none');
});
