#!/usr/bin/env node
/**
 * The book's pieces (Skill, SkillChain, Section and the rest), the print look's colours and
 * game/specialties.css were ported from the Gutterpress print plugin, gp-dimm-city, and the plugin
 * stays the master of that look. This script reports where the two have drifted apart. It reads a
 * checkout of the plugin and scripts/plugin-map.json, which records what was taken from where.
 *
 * It fails when:
 *   - a colour or a specialty's value differs from the plugin's and the map declares no reason;
 *   - the plugin changed a value under a declared deviation, or the deviation is no longer needed;
 *   - the plugin's catalogue (components.yaml) has an entry the map does not know, or lost one;
 *   - the map names a component this library does not have.
 * It also lists what is on screen with gaps and what is not ported, and says when the plugin's
 * version is not the one the map was last reconciled with.
 *
 * Usage, nothing is fetched:
 *   npm run compare-plugin -- <path to a checkout of gp-dimm-city>
 *
 * Reconciling: for each line it prints, either change the library to match the plugin, or record
 * the difference in plugin-map.json (a deviation with its reason, a new catalogue entry with what
 * became of it). When the report is clean, set plugin.version there to the plugin's version.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { customProperties } from './css-props.mjs';

const pluginPath = process.argv[2];
if (!pluginPath || !existsSync(join(pluginPath, 'components.yaml'))) {
	console.error('Usage: npm run compare-plugin -- <path to a checkout of gp-dimm-city>');
	process.exit(2);
}

const here = (/** @type {string} */ path) => new URL(path, import.meta.url);
const map = JSON.parse(readFileSync(here('./plugin-map.json'), 'utf8'));

/** A value as written, without the differences that are only formatting */
const tidy = (/** @type {string} */ value) =>
	value
		.toLowerCase()
		.replace(/\s+/g, ' ')
		.replace(/\(\s+/g, '(')
		.replace(/\s+\)/g, ')')
		.replace(/,\s*\)/g, ')')
		.trim();

/**
 * A stylesheet's custom properties by selector, then name. Declarations under @media are left
 * out (neither side puts these values there); @layer does not change what a value is.
 * @param {string[]} sheets
 * @returns {Map<string, Map<string, string>>}
 */
function bySelector(sheets) {
	const out = new Map();
	for (const css of sheets) {
		for (const [key, value] of customProperties(css)) {
			const [at, selectors, name] = key.split(' | ');
			if (at.replace(/@layer [\w.-]+/g, '').trim()) continue;
			for (const selector of selectors.split(', ')) {
				if (!out.has(selector)) out.set(selector, new Map());
				out.get(selector).set(name, value);
			}
		}
	}
	return out;
}

const styles = join(pluginPath, 'styles');
const plugin = bySelector(
	[
		...readdirSync(styles).map((file) => join(styles, file)),
		...readdirSync(join(styles, 'components')).map((file) => join(styles, 'components', file))
	]
		.filter((file) => file.endsWith('.css'))
		.map((file) => readFileSync(file, 'utf8'))
);
const core = bySelector([readFileSync(here('../src/lib/core/tokens.css'), 'utf8')]);
const theme = bySelector([readFileSync(here('../src/lib/game/theme.css'), 'utf8')]);
const specialties = bySelector([readFileSync(here('../src/lib/game/specialties.css'), 'utf8')]);

/**
 * The plugin's value of a property where the given selectors apply (the first that declares it
 * wins), with every var() it reads replaced by that property's own value.
 * @param {string} name
 * @param {string[]} selectors
 * @returns {string | undefined}
 */
function pluginValue(name, selectors, depth = 0) {
	if (depth > 20) return undefined;
	for (const selector of selectors) {
		const value = plugin.get(selector)?.get(name);
		if (value !== undefined)
			return value.replace(
				/var\((--[\w-]+)\)/g,
				(/** @type {string} */ whole, /** @type {string} */ inner) =>
					pluginValue(inner, selectors, depth + 1) ?? whole
			);
	}
	return undefined;
}

const failures = [];
const notes = [];

// ── The colours: the print look's primitives and the hue palette's fills ───────────────────────
let colours = 0;
for (const [token, source] of Object.entries(map.colours)) {
	const mine = (token.startsWith('--dc-palette-') ? core : theme).get(':root')?.get(token);
	const theirs = pluginValue(source, [':root']);
	colours++;
	if (mine === undefined) failures.push(`${token}: not declared on :root in this library`);
	else if (theirs === undefined) failures.push(`${token}: the plugin no longer declares ${source}`);
	else if (tidy(mine) !== tidy(theirs))
		failures.push(`${token}\n    library: ${mine}\n    plugin:  ${theirs}  (${source})`);
}

// ── The specialties ────────────────────────────────────────────────────────────────────────────
const deviations = new Map(
	map.deviations.map((/** @type {{specialty: string, token: string}} */ d) => [
		`${d.specialty} ${d.token}`,
		d
	])
);
const used = new Set();
let compared = 0;
for (const specialty of map.specialties) {
	const mine = specialties.get(`[data-dc-specialty='${specialty}']`);
	if (!mine) {
		failures.push(`${specialty}: no [data-dc-specialty='${specialty}'] block in specialties.css`);
		continue;
	}
	const selectors = [`.dc-specialty.${specialty}`, '.dc-specialty', ':root'];
	if (!plugin.has(selectors[0])) {
		failures.push(`${specialty}: the plugin has no ${selectors[0]} block`);
		continue;
	}
	for (const [token, rule] of Object.entries(map.specialty)) {
		compared++;
		const ours = mine.get(token);
		let theirs = pluginValue(rule.plugin, selectors);
		if (theirs !== undefined && rule.strip) {
			theirs = theirs.startsWith(rule.strip) ? theirs.slice(rule.strip.length) : theirs;
		}
		const key = `${specialty} ${token}`;
		const declared = deviations.get(key);
		const same = ours !== undefined && theirs !== undefined && tidy(ours) === tidy(theirs);
		if (declared) {
			used.add(key);
			if (same) failures.push(`${key}: the declared deviation is no longer needed, remove it`);
			else if (tidy(declared.plugin) !== tidy(theirs ?? ''))
				failures.push(
					`${key}: the plugin changed under a declared deviation (${declared.why})\n` +
						`    recorded: ${declared.plugin}\n    plugin:   ${theirs}  (${rule.plugin})`
				);
			else notes.push(`${key}: ${declared.why}`);
		} else if (!same) {
			failures.push(`${key}\n    library: ${ours}\n    plugin:  ${theirs}  (${rule.plugin})`);
		}
	}
}
for (const key of deviations.keys()) {
	if (!used.has(key)) failures.push(`${key}: a deviation for a token the map does not compare`);
}

// ── The catalogue ──────────────────────────────────────────────────────────────────────────────
const catalogue = [
	...readFileSync(join(pluginPath, 'components.yaml'), 'utf8').matchAll(/^ {2}- name: (\S+)$/gm)
].map((match) => match[1]);
const known = Object.keys(map.components);
for (const name of catalogue) {
	if (!known.includes(name))
		failures.push(`${name}: new in the plugin's catalogue, add it to components in the map`);
}
for (const name of known) {
	if (!catalogue.includes(name))
		failures.push(`${name}: no longer in the plugin's catalogue, remove it from the map`);
}
const gaps = [];
const later = [];
let onScreen = 0;
let printOnly = 0;
for (const [name, entry] of Object.entries(map.components)) {
	if (entry.ui) {
		onScreen++;
		for (const piece of entry.ui) {
			const file = piece.endsWith('.css') ? piece : `${piece}.svelte`;
			if (!existsSync(here(`../src/lib/game/${file}`)))
				failures.push(`${name}: the map names ${piece}, which src/lib/game does not have`);
		}
		if (entry.missing) gaps.push(`${name} (${entry.ui.join(', ')}): ${entry.missing}`);
	} else if (entry.skip === 'print') printOnly++;
	else later.push(entry.note ? `${name}: ${entry.note}` : name);
}

// ── The report ─────────────────────────────────────────────────────────────────────────────────
const version = JSON.parse(readFileSync(join(pluginPath, 'package.json'), 'utf8')).version;
console.log(`gp-dimm-city ${version} at ${pluginPath}`);
console.log(`${colours} colours and ${compared} specialty values compared`);
console.log(
	`${catalogue.length} catalogue entries: ${onScreen} on screen (${gaps.length} with gaps), ` +
		`${printOnly} print only, ${later.length} not ported`
);
const list = (/** @type {string} */ title, /** @type {string[]} */ lines) => {
	if (lines.length) console.log(`\n${title} (${lines.length}):\n  ${lines.join('\n  ')}`);
};
list('Declared deviations', notes);
list('On screen with gaps', gaps);
list('Not ported', later);
if (version !== map.plugin.version)
	console.log(
		`\nThe plugin is at ${version}; the map was last reconciled with ${map.plugin.version}. ` +
			'When this report is clean, set plugin.version in scripts/plugin-map.json.'
	);
if (failures.length) {
	console.error(`\nDRIFT (${failures.length}):\n  ${failures.join('\n  ')}`);
	process.exit(1);
}
console.log('\nNo drift.');
