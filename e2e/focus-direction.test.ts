/**
 * The focus marks arrive from where the focus was (focus.css, CSS alone): after the control
 * before, they settle down from above; after the one after, up from below; the first focus on a
 * page arrives in place; reduced motion moves nothing. On /reference/animations#focus-marks.
 */
import { test, expect, type Page } from '@playwright/test';

const PAGE = `${process.env.UI_E2E_ORIGIN ?? 'http://localhost:4319'}/reference/animations`;

/** The transitions running on the focused field's marks: property, then where it starts and ends */
const arriving = (page: Page) =>
	page.evaluate(() => {
		const host = document.activeElement?.closest('[data-dc-focus]');
		return document
			.getAnimations()
			.filter((a) => a instanceof CSSTransition && a.effect instanceof KeyframeEffect)
			.filter((a) => (a.effect as KeyframeEffect).target === host)
			.map((a) => {
				const effect = a.effect as KeyframeEffect;
				const property = (a as CSSTransition).transitionProperty;
				const [from, to] = effect.getKeyframes().map((frame) => String(frame[property]));
				return `${effect.pseudoElement} ${property}: ${from} to ${to}`;
			})
			.sort();
	});

/** The marks once they have settled */
const settled = async (page: Page) => {
	await page.evaluate(() =>
		document.getAnimations().forEach((a) => a instanceof CSSTransition && a.finish())
	);
	return page.evaluate(() => {
		const host = document.activeElement!.closest('[data-dc-focus]')!;
		const marks = getComputedStyle(host, '::after');
		return { translate: marks.translate, opacity: marks.opacity, drawn: marks.backgroundColor };
	});
};

test('the marks settle from the side the focus came from', async ({ page }) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const fields = page.getByTestId('focus-marks').getByRole('textbox');

	// The first focus on the page has nothing to come from
	await fields.nth(0).focus();
	expect(await arriving(page)).toEqual([]);

	await page.keyboard.press('Tab');
	await expect(fields.nth(1)).toBeFocused();
	expect(await arriving(page)).toEqual([
		'::after opacity: 0 to 1',
		'::after translate: 0px -10px to 0px'
	]);
	const rest = await settled(page);
	expect(rest.translate).toBe('0px');
	expect(rest.opacity).toBe('1');
	expect(rest.drawn).not.toBe('rgba(0, 0, 0, 0)');

	await page.keyboard.press('Tab');
	await page.evaluate(() =>
		document.getAnimations().forEach((a) => a instanceof CSSTransition && a.finish())
	);
	await page.keyboard.press('Shift+Tab');
	await expect(fields.nth(1)).toBeFocused();
	expect(await arriving(page)).toEqual([
		'::after opacity: 0 to 1',
		'::after translate: 0px 10px to 0px'
	]);
});

test('a field that is left and taken again at once still arrives from the right side', async ({
	page
}) => {
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const fields = page.getByTestId('focus-marks').getByRole('textbox');
	await fields.nth(0).focus();
	await page.keyboard.press('Tab');
	await page.keyboard.press('Tab');
	await page.keyboard.press('Shift+Tab');
	await expect(fields.nth(1)).toBeFocused();
	// From below, the whole way: the marks it left went to their side at once
	expect(await arriving(page)).toEqual([
		'::after opacity: 0 to 1',
		'::after translate: 0px 10px to 0px'
	]);
});

test('reduced motion: the marks are in place at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(PAGE, { waitUntil: 'networkidle' });
	const fields = page.getByTestId('focus-marks').getByRole('textbox');
	await fields.nth(0).focus();
	await page.keyboard.press('Tab');
	await expect(fields.nth(1)).toBeFocused();
	expect(await arriving(page)).toEqual([]);
	const marks = await page.evaluate(() => {
		const host = document.activeElement!.closest('[data-dc-focus]')!;
		const style = getComputedStyle(host, '::after');
		return { translate: style.translate, opacity: style.opacity };
	});
	expect(marks).toEqual({ translate: '0px', opacity: '1' });
});
