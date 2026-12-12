#!/usr/bin/env node
/**
 * Compares the shared components with the website's originals, pixel for pixel: every Button
 * and every ButtonRow on the website package's /reference/actions page and on this library's
 * copy of it, at 375 and 1440 px. Both run locally; the website is only read.
 *
 *   (in dimm-city-web/packages/dimm-city-components)  npx vite dev --port 4330
 *   (here)                                            npx vite dev --port 4331
 *   node scripts/compare-reference.mjs http://localhost:4330/reference/actions \
 *     http://localhost:4331/reference/actions [out-dir]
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

const SECTIONS = ['#button', '#button-row', '#narrow', '#card'];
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
	await page.evaluate(() => document.fonts.ready);
	await page.addStyleTag({
		content: `*, *::before, *::after { transition: none !important; caret-color: transparent !important; }
			.ref-frame > header, .ref-section:not(${section}), .ref-links { display: none !important; }`
	});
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
		for (const kind of ['button', 'button-row']) {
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
				const name = `${width}-${section.slice(1)}-${kind}-${i}`;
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
