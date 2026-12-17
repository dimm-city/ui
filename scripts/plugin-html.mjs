#!/usr/bin/env node
/**
 * The HTML the Gutterpress plugin (gp-dimm-city) writes for the book's pieces, kept beside its
 * Markdown in test/plugin-html/ so that test/book-css.test.ts can hold game/book.css and the
 * pieces to it without the plugin installed.
 *
 * Each `test/plugin-html/<name>.md` is rendered as a site renders a content item's body: markdown-it
 * with raw HTML off (and no markdown-it-attrs, so no `{.class}` an author writes is applied),
 * Gutterpress core's marker parser (markers.js) with the plugin's declared markers, then the
 * plugin itself. Nothing is fetched and nothing is installed: both are read from checkouts.
 *
 * Usage:
 *   npm run plugin-html -- <gp-dimm-city checkout> <gutterpress checkout>          # check
 *   npm run plugin-html -- <gp-dimm-city checkout> <gutterpress checkout> --write  # refresh
 *
 * The check fails when a fixture's HTML is not what the plugin writes now: refresh it with
 * --write, then run `npm test`, which says what in game/book.css no longer matches.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
// @ts-expect-error markdown-it ships no types, and this script is the only thing that loads it
import MarkdownIt from 'markdown-it';

const fixtures = new URL('../test/plugin-html/', import.meta.url);

/**
 * Every fixture's HTML as the plugin at `pluginPath` writes it, by the fixture's name
 * @param {string} pluginPath a checkout of gp-dimm-city
 * @param {string} corePath a checkout of Gutterpress (its marker parser)
 * @returns {Promise<{ version: string, html: Map<string, string> }>}
 */
export async function renderFixtures(pluginPath, corePath) {
	const markersFile = join(corePath, 'packages/cli/src/lib/markdown/markers.js');
	const markers = await import(pathToFileURL(markersFile).href);
	const plugin = await import(pathToFileURL(join(pluginPath, 'plugin.js')).href);
	const version = JSON.parse(readFileSync(join(pluginPath, 'package.json'), 'utf8')).version;
	const html = new Map();
	for (const file of readdirSync(fixtures)
		.filter((name) => name.endsWith('.md'))
		.sort()) {
		// A fresh parser for each file: the plugin keeps no state, but a marker left open must not
		// reach the next fixture
		const md = new MarkdownIt({ html: false, linkify: true });
		md.use(markers.default, {
			declaredMarkers: markers.buildDeclaredMarkerRegistry([
				{ pluginName: 'gp-dimm-city', markers: plugin.markers }
			])
		});
		md.use(plugin.default);
		/** @type {{ layoutWarnings?: { severity?: string, message?: string }[] }} */
		const env = {};
		const body = md.render(readFileSync(new URL(file, fixtures), 'utf8'), env);
		const warnings = (env.layoutWarnings ?? []).filter(
			(/** @type {{severity?: string}} */ w) => (w.severity ?? 'warning') !== 'info'
		);
		if (warnings.length)
			throw new Error(`${file}: ${warnings.map((/** @type {any} */ w) => w.message).join('; ')}`);
		html.set(
			file.replace(/\.md$/, '.html'),
			`<!-- gp-dimm-city ${version}, from ${file} by scripts/plugin-html.mjs; do not edit -->\n${body}`
		);
	}
	return { version, html };
}

/**
 * The fixtures whose HTML on disk is not what the plugin writes now
 * @param {Map<string, string>} html
 */
export function staleFixtures(html) {
	return [...html].filter(([file, text]) => {
		const path = new URL(file, fixtures);
		return !existsSync(path) || readFileSync(path, 'utf8') !== text;
	});
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
	const [pluginPath, corePath] = process.argv.slice(2);
	if (
		!pluginPath ||
		!corePath ||
		!existsSync(join(pluginPath, 'plugin.js')) ||
		!existsSync(join(corePath, 'packages/cli/src/lib/markdown/markers.js'))
	) {
		console.error(
			'Usage: npm run plugin-html -- <gp-dimm-city checkout> <gutterpress checkout> [--write]'
		);
		process.exit(2);
	}
	const { version, html } = await renderFixtures(pluginPath, corePath);
	const stale = staleFixtures(html);
	if (process.argv.includes('--write')) {
		for (const [file, text] of stale) writeFileSync(new URL(file, fixtures), text);
		console.log(`gp-dimm-city ${version}: ${stale.length} of ${html.size} fixtures written`);
	} else if (stale.length) {
		console.error(
			`gp-dimm-city ${version} writes other HTML for ${stale.map(([file]) => file).join(', ')}.\n` +
				'Refresh them with --write, then run npm test.'
		);
		process.exit(1);
	} else {
		console.log(`gp-dimm-city ${version}: the ${html.size} fixtures are what it writes`);
	}
}
