#!/usr/bin/env node
/**
 * Until the website reads the core from this package, the website's token file is the master.
 * This script fails if any value in src/lib/core/tokens.css differs from the website's, in the
 * same place (the same @media and selector). Tokens the website does not have yet (the motion
 * scale, new shared-component tokens) are listed, not failed.
 *
 * Usage, nothing is fetched:
 *   git -C <dimm-city-web> show <commit>:packages/dimm-city-components/src/lib/styles/tokens.css \
 *     > /tmp/web-tokens.css
 *   npm run compare-core -- /tmp/web-tokens.css
 */
import { readFileSync } from 'node:fs';
import { customProperties } from './css-props.mjs';

const websitePath = process.argv[2];
if (!websitePath) {
	console.error('Usage: npm run compare-core -- <path to the website tokens.css>');
	process.exit(2);
}

const core = customProperties(
	readFileSync(new URL('../src/lib/core/tokens.css', import.meta.url), 'utf8')
);
const site = customProperties(readFileSync(websitePath, 'utf8'));

// The website declares some tokens twice on :root (a legacy block, then the design system's);
// the later one wins there, and customProperties keeps the later one too.
const differ = [];
const coreOnly = [];
for (const [key, value] of core) {
	if (!site.has(key)) coreOnly.push(key);
	else if (site.get(key) !== value)
		differ.push(`${key}\n    core:    ${value}\n    website: ${site.get(key)}`);
}

console.log(`${core.size} core declarations compared with ${websitePath}`);
if (coreOnly.length)
	console.log(`Not in the website (new in the library):\n  ${coreOnly.join('\n  ')}`);
if (differ.length) {
	console.error(`DIFFERENT (${differ.length}):\n  ${differ.join('\n  ')}`);
	process.exit(1);
}
console.log('No difference.');
