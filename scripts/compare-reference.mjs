#!/usr/bin/env node
/**
 * Compares the shared components with the website's originals, pixel for pixel: every Button
 * and ButtonRow of the website package's /reference/actions page, or every Card and Grid of its
 * /reference/containers page, against this library's copy of the page, at 375 and 1440 px. Both
 * run locally; the website is only read. For containers, first copy dimm-city-web's
 * static/images/districts into static/images/districts (git ignores it).
 *
 *   (in dimm-city-web/packages/dimm-city-components)  npx vite dev --port 4330
 *   (here)                                            npx vite dev --port 4331
 *   node scripts/compare-reference.mjs http://localhost:4330/reference/actions \
 *     http://localhost:4331/reference/actions [out-dir]
 *   node scripts/compare-reference.mjs http://localhost:4330/reference/containers \
 *     http://localhost:4331/reference/containers [out-dir]
 *
 * Fails if any element differs by one pixel, or if a row's buttons stand elsewhere.
 */
import { chromium } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [site, library, out = '.tmp/compare-reference'] = process.argv.slice(2);
if (!site || !library) {
	console.error(
		'Usage: node scripts/compare-reference.mjs <website page URL> <library page URL> [out-dir]'
	);
	process.exit(2);
}
mkdirSync(out, { recursive: true });

// What each reference page compares: its sections (each shown alone) and its components
const PAGES = {
	actions: {
		sections: ['#button', '#button-row', '#narrow', '#card'],
		kinds: ['button', 'button-row']
	},
	// The library's copy holds every section of the website's, so the page is compared whole
	containers: { sections: [''], kinds: ['card', 'grid'] }
};
const pageName = /** @type {keyof typeof PAGES} */ (new URL(site).pathname.split('/').pop() ?? '');
if (!(pageName in PAGES)) {
	console.error(`No comparison for ${site}: one of ${Object.keys(PAGES).join(', ')}`);
	process.exit(2);
}
const { sections: SECTIONS, kinds: KINDS } = PAGES[pageName];
const browser = await chromium.launch();
let failures = 0;
let compared = 0;

/**
 * Open the page with only one section shown, at the top: the two pages hold different sections
 * (the library's has no Link or SiteMap), and text anti-aliases differently at a different
 * sub-pixel offset, so each section is compared at the same place on both. The website's Link
 * specimens (.ref-links) are hidden for the same reason.
 * @param {import('@playwright/test').Page} page @param {string} url @param {string} section
 */
async function open(page, url, section) {
	await page.goto(url);
	// In vite dev, the CSS SvelteKit inlined is replaced by Vite's after hydration, which
	// re-creates every @font-face and fetches the faces again: for ~50ms a title paints 2px low.
	// Wait for that swap, then for every face, not only the ones the first paint asked for.
	await page.waitForFunction(() => !document.querySelector('style[data-sveltekit]'));
	await page.evaluate(async () => {
		await Promise.all([...document.fonts].map((face) => face.load().catch(() => null)));
		await document.fonts.ready;
	});
	const hide = section
		? `.ref-frame > header, .ref-section:not(${section}), .ref-links { display: none !important; }`
		: '';
	await page.addStyleTag({
		content: `*, *::before, *::after { transition: none !important; caret-color: transparent !important; } ${hide}`
	});
	// Every picture loaded, so both pages are drawn in full (a lazy picture out of view would
	// never load, so each is made eager first)
	await page.evaluate(() =>
		Promise.all(
			[...document.images].map((img) => {
				img.loading = 'eager';
				return img.decode().catch(() => null);
			})
		)
	);
}

for (const width of [375, 1440]) {
	const context = await browser.newContext({
		viewport: { width, height: 900 },
		deviceScaleFactor: 1
	});
	const [a, b] = [await context.newPage(), await context.newPage()];
	for (const section of SECTIONS) {
		await open(a, site, section);
		await open(b, library, section);
		for (const kind of KINDS) {
			const selector = `${section} [data-dc="${kind}"]`;
			const [ea, eb] = [await a.locator(selector).all(), await b.locator(selector).all()];
			if (ea.length !== eb.length) {
				console.error(
					`${width}px ${selector}: ${ea.length} on the website, ${eb.length} in the library`
				);
				failures++;
				continue;
			}
			for (let i = 0; i < ea.length; i++) {
				const name = `${width}-${section.slice(1) || 'page'}-${kind}-${i}`;
				const [pa, pb] = [
					PNG.sync.read(await ea[i].screenshot()),
					PNG.sync.read(await eb[i].screenshot())
				];
				compared++;
				if (pa.width !== pb.width || pa.height !== pb.height) {
					console.error(
						`${name}: size ${pa.width}x${pa.height} on the website, ${pb.width}x${pb.height} in the library`
					);
					writeFileSync(join(out, `${name}-site.png`), PNG.sync.write(pa));
					writeFileSync(join(out, `${name}-lib.png`), PNG.sync.write(pb));
					failures++;
					continue;
				}
				const diff = new PNG({ width: pa.width, height: pa.height });
				const n = pixelmatch(pa.data, pb.data, diff.data, pa.width, pa.height, { threshold: 0 });
				if (n > 0) {
					console.error(`${name}: ${n} pixels differ`);
					writeFileSync(join(out, `${name}-diff.png`), PNG.sync.write(diff));
					failures++;
				}
			}
		}
	}
	await context.close();
}
await browser.close();
console.log(`${compared} elements compared at 375 and 1440 px; ${failures} differ.`);
process.exit(failures ? 1 : 0);
