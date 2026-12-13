/**
 * The owner's requirement: "at least the core styles can be used from the npm package outside
 * of svelte". This proves it on the packed tarball, as npm would publish it (run `npm run
 * package` first): a plain HTML page with no bundler and no Svelte, and a Vite project with no
 * Svelte, both render in the brand's fonts and colours and the paper and neon themes.
 */
import { test, expect, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import {
	cpSync,
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	rmSync,
	symlinkSync,
	writeFileSync
} from 'node:fs';
import { join, resolve } from 'node:path';
import type { Server } from 'node:http';
import { serve } from './serve';

const ROOT = resolve(import.meta.dirname, '..');
const WORK = join(ROOT, '.tmp', 'tarball');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

// The brand's values (tokens.css), as the browser computes them
const BRAND = { page: 'rgb(10, 10, 10)', body: 'rgb(199, 199, 204)' };
const PAPER = { page: 'rgb(233, 230, 224)', body: 'rgb(30, 29, 28)' };
const NEON = { page: 'rgb(13, 14, 18)', body: 'rgb(199, 199, 204)' };
const FAMILIES = ['Creaturepunk', 'Titillium Web', 'Tomorrow', 'lixdu'];

let tarball = '';
const servers: Server[] = [];

test.beforeAll(() => {
	rmSync(WORK, { recursive: true, force: true });
	mkdirSync(WORK, { recursive: true });
	const out = execFileSync(
		npm,
		['pack', '--json', '--ignore-scripts', '--pack-destination', WORK],
		{ cwd: ROOT }
	);
	tarball = join(WORK, JSON.parse(out.toString())[0].filename);
});

test.afterAll(() => {
	for (const server of servers) server.close();
});

/** Load the page, then check fonts, colours and themes */
async function expectBrand(page: Page, url: string) {
	const failed: string[] = [];
	page.on('requestfailed', (r) => failed.push(`${r.url()} ${r.failure()?.errorText}`));
	page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url()} ${r.status()}`));

	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto(url);
	await page.evaluate(() => document.fonts.ready);

	// Each brand family's faces loaded (none errored), and the face that draws "A" is ready
	const faces = await page.evaluate(async (families) => {
		const result: Record<string, { loaded: number; error: number; check: boolean }> = {};
		for (const family of families) {
			await document.fonts.load(`16px "${family}"`, 'A');
			const all = [...document.fonts].filter((f) => f.family.replace(/"/g, '') === family);
			result[family] = {
				loaded: all.filter((f) => f.status === 'loaded').length,
				error: all.filter((f) => f.status === 'error').length,
				check: document.fonts.check(`16px "${family}"`, 'A')
			};
		}
		return result;
	}, FAMILIES);
	for (const family of FAMILIES) {
		expect(faces[family].error, `${family} faces failed`).toBe(0);
		expect(faces[family].loaded, `${family} loaded`).toBeGreaterThan(0);
		expect(faces[family].check, `${family} ready`).toBe(true);
	}

	const look = (selector: string) =>
		page.locator(selector).evaluate((el) => {
			const s = getComputedStyle(el);
			return { page: s.backgroundColor, body: s.color };
		});
	expect(await look('body')).toEqual(BRAND);
	expect(await look('#paper')).toEqual(PAPER);
	expect(await look('#neon')).toEqual(NEON);
	expect(await look('#system')).toEqual(PAPER);
	await page.emulateMedia({ colorScheme: 'dark' });
	expect(await look('#system')).toEqual(NEON);

	// The fonts are the brand's: the title in Creaturepunk, the body in Titillium Web
	expect(await page.locator('h1').evaluate((el) => getComputedStyle(el).fontFamily)).toContain(
		'Creaturepunk'
	);
	expect(await page.locator('#body').evaluate((el) => getComputedStyle(el).fontFamily)).toContain(
		'Titillium Web'
	);
	expect(failed, 'failed requests').toEqual([]);
}

test('installing the tarball without Svelte installs no Svelte', () => {
	const project = join(WORK, 'install');
	mkdirSync(project, { recursive: true });
	writeFileSync(join(project, 'package.json'), '{ "name": "css-only", "private": true }');
	execFileSync(npm, ['install', tarball, '--ignore-scripts', '--no-audit', '--no-fund'], {
		cwd: project
	});
	expect(
		existsSync(join(project, 'node_modules', '@dimm-city', 'ui', 'dist', 'core', 'core.css'))
	).toBe(true);
	expect(existsSync(join(project, 'node_modules', 'svelte'))).toBe(false);
	expect(readdirSync(join(project, 'node_modules')).filter((d) => !d.startsWith('.'))).toEqual([
		'@dimm-city'
	]);
});

test('a plain HTML page links dist/core/core.css: no bundler, no Svelte', async ({ page }) => {
	const site = join(WORK, 'plain');
	mkdirSync(site, { recursive: true });
	execFileSync('tar', ['-xzf', tarball, '-C', site]);
	cpSync(join(ROOT, 'test', 'plain', 'index.html'), join(site, 'index.html'));
	const { url, server } = await serve(site);
	servers.push(server);
	await expectBrand(page, url);
});

test("a bundler imports '@dimm-city/ui/core.css' from the installed tarball", async ({ page }) => {
	const project = join(WORK, 'vite');
	mkdirSync(join(project, 'src'), { recursive: true });
	writeFileSync(
		join(project, 'package.json'),
		'{ "name": "vite-css-only", "private": true, "type": "module" }'
	);
	execFileSync(npm, ['install', tarball, '--ignore-scripts', '--no-audit', '--no-fund'], {
		cwd: project
	});
	// The same page, with the <link> replaced by a CSS import in the entry module
	const html = (await import('node:fs'))
		.readFileSync(join(ROOT, 'test', 'plain', 'index.html'), 'utf8')
		.replace(
			'<link rel="stylesheet" href="./package/dist/core/core.css" />',
			'<script type="module" src="./src/main.js"></script>'
		);
	writeFileSync(join(project, 'index.html'), html);
	writeFileSync(join(project, 'src', 'main.js'), "import '@dimm-city/ui/core.css';\n");
	// Vite from this repository, run on the consumer project (which has no Svelte)
	execFileSync(
		process.execPath,
		[join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', project, '--logLevel', 'warn'],
		{
			cwd: project
		}
	);
	const { url, server } = await serve(join(project, 'dist'));
	servers.push(server);
	await expectBrand(page, url);
});

test('a Svelte consumer that imports Button and Loading builds CSS for those two only', () => {
	const project = join(WORK, 'svelte');
	mkdirSync(join(project, 'src'), { recursive: true });
	writeFileSync(
		join(project, 'package.json'),
		'{ "name": "svelte-consumer", "private": true, "type": "module" }'
	);
	execFileSync(npm, ['install', tarball, '--ignore-scripts', '--no-audit', '--no-fund'], {
		cwd: project
	});
	// The consumer's own Svelte: this repository's copy, linked in
	symlinkSync(join(ROOT, 'node_modules', 'svelte'), join(project, 'node_modules', 'svelte'));
	writeFileSync(
		join(project, 'vite.config.js'),
		`import { svelte } from ${JSON.stringify(join(ROOT, 'node_modules', '@sveltejs', 'vite-plugin-svelte', 'src', 'index.js'))};\n` +
			'export default { plugins: [svelte()] };\n'
	);
	writeFileSync(
		join(project, 'index.html'),
		'<!doctype html><div id="app"></div><script type="module" src="./src/main.js"></script>\n'
	);
	writeFileSync(
		join(project, 'src', 'main.js'),
		"import { mount } from 'svelte';\nimport App from './App.svelte';\n" +
			"mount(App, { target: document.getElementById('app') });\n"
	);
	writeFileSync(
		join(project, 'src', 'App.svelte'),
		"<script>\n\timport { Button } from '@dimm-city/ui';\n\timport { Loading } from '@dimm-city/ui/game';\n" +
			'</script>\n\n<Button>Go</Button>\n<Loading />\n'
	);
	execFileSync(
		process.execPath,
		[join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', project, '--logLevel', 'warn'],
		{ cwd: project }
	);
	const assets = join(project, 'dist', 'assets');
	const read = (ext: string) =>
		readdirSync(assets)
			.filter((f) => f.endsWith(ext))
			.map((f) => readFileSync(join(assets, f), 'utf8'))
			.join('\n');
	const css = read('.css');
	expect(css).toContain('.dc-button');
	expect(css).toContain('.dcg-loading');
	expect(css).not.toContain('dc-button-row');
	expect(css).not.toContain('dcg-toast');
	expect(read('.js')).not.toContain('dc-button-row');
	expect(read('.js')).not.toContain('dcg-toast');
});
