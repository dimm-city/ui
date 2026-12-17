/**
 * finishOf on pages of its own making: what it must see, and must not, whatever the page is.
 * (Its rules on the kit page are in finish.test.ts.)
 */
import { test, expect } from '@playwright/test';
import { describeFinish, finishOf } from '../src/lib/testing/index.ts';

test('a closed details draws nothing: its links are no targets (K1)', async ({ page }) => {
	await page.setContent(`<body style="margin:0;background:#fff;color:#000">
		<details id="menu"><summary style="min-height:44px">Menu</summary>
			<a href="#a" style="display:inline-block;height:12px;width:12px">a</a>
			<a href="#b" style="display:inline-block;height:12px;width:12px">b</a>
		</details>
		<details id="open" open><summary style="min-height:44px">Open</summary>
			<a href="#c" style="display:inline-block;height:12px;width:12px">c</a>
		</details></body>`);
	const closed = describeFinish(await finishOf(page, { root: '#menu', rules: ['K1'] }));
	expect(closed).toEqual([]);
	// The same links in an open details are drawn, and too small
	const open = describeFinish(await finishOf(page, { root: '#open', rules: ['K1'] }));
	expect(open.length).toBeGreaterThan(0);
});

test('a background in another colour space is read as the browser draws it (C4)', async ({
	page
}) => {
	// Chromium reports a colour-mix() or an oklch() background as oklab()/oklch(): white words on
	// a dark one are 10:1 or more, and are not measured against white
	await page.setContent(`<body style="margin:0;background:#fff">
		<p id="dark" style="margin:0;padding:16px;font:16px sans-serif;color:#fff;
			background:color-mix(in oklab, #0b1622 90%, #00ffff)">Readable words</p>
		<p id="wash" style="margin:0;padding:16px;font:16px sans-serif;color:#fff;
			background:oklch(0.25 0.04 250)">Readable words</p>
		<p id="bad" style="margin:0;padding:16px;font:16px sans-serif;color:#888;
			background:oklch(0.55 0.04 250)">Unreadable words</p></body>`);
	expect(describeFinish(await finishOf(page, { root: '#dark', rules: ['C4'] }))).toEqual([]);
	expect(describeFinish(await finishOf(page, { root: '#wash', rules: ['C4'] }))).toEqual([]);
	// and a real failure in that space is still found
	expect(describeFinish(await finishOf(page, { root: '#bad', rules: ['C4'] })).length).toBe(1);
});

test("S2 measures a quotation's and a list's own edge on the inset, and leaves their words in (S2)", async ({
	page
}) => {
	const surface = (inside: string) => `<body style="margin:0;font:16px sans-serif">
		<section data-dc="panel" id="s" style="border:1px solid #888;padding:16px;margin:0">
			<p style="margin:0 0 8px">Text on the inset</p>${inside}
			<p style="margin:8px 0 0">More text on the inset</p></section></body>`;
	// A quote and a list drawn on the inset, their words set in from it: nothing is found
	await page.setContent(
		surface(`<blockquote style="margin:0;padding-left:18px;border-left:2px solid #888">Quoted</blockquote>
			<ul style="margin:0;padding-left:24px"><li>One</li><li>Two</li></ul>`)
	);
	expect(describeFinish(await finishOf(page, { root: '#s', rules: ['S2'] }))).toEqual([]);
	// A quote drawn off the inset is found (the quote's edge is measured, not its words)
	await page.setContent(
		surface(
			`<blockquote style="margin:0 0 0 34px;padding-left:18px;border-left:2px solid #888">Quoted</blockquote>`
		)
	);
	expect(describeFinish(await finishOf(page, { root: '#s', rules: ['S2'] })).length).toBe(1);
});

test('K3 groups fields into a row by their container: a side column is no row, a ragged row is found (K3)', async ({
	page
}) => {
	const field = (label: string, style = '') =>
		`<div data-dc="field" style="${style}"><label style="display:block;font:14px sans-serif">${label}</label><input style="display:block;height:44px;width:160px"></div>`;
	// A form column of two fields and a side column with one, overlapping in height: not a row
	await page.setContent(`<body style="margin:0"><div id="bench" style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
		<div>${field('Name')}${field('Short description')}</div>
		<div style="padding-top:20px">${field('Merge into')}</div></div></body>`);
	expect(describeFinish(await finishOf(page, { root: '#bench', rules: ['K3'] }))).toEqual([]);
	// Two fields in one row whose controls are not level: found
	await page.setContent(`<body style="margin:0"><div id="row" style="display:flex;gap:16px">
		${field('Name')}${field('World', 'margin-top:20px')}</div></body>`);
	expect(
		describeFinish(await finishOf(page, { root: '#row', rules: ['K3'] })).length
	).toBeGreaterThan(0);
});

test('S2 measures a nested List from its own start edge and an end-aligned group by its end (S2)', async ({
	page
}) => {
	const row = (t: string, pad = 16) =>
		`<div data-dc="list-row" style="padding:8px ${pad}px;display:block">${t}</div>`;
	const panel = (inside: string, extra = '') => `<body style="margin:0;font:16px sans-serif">
		<section data-dc="panel" id="s" style="border:1px solid #888;padding:0;width:500px;${extra}">
		<p style="margin:0;padding:8px 16px">Title</p>${inside}</section></body>`;
	// A tree: the nested list is indented as a whole, its rows keep the row inset from its edge
	const tree = (indent: number, rowPad: number) =>
		panel(
			`<div data-dc="list">${row('Parent')}<div data-dc="list" style="margin-left:${indent}px">${row('Child', rowPad)}${row('Child two', rowPad)}</div></div>`
		);
	await page.setContent(tree(24, 16));
	expect(describeFinish(await finishOf(page, { root: '#s', rules: ['S2'] }))).toEqual([]);
	// A nested row off its own list's inset is found
	await page.setContent(tree(24, 30));
	expect(
		describeFinish(await finishOf(page, { root: '#s', rules: ['S2'] })).length
	).toBeGreaterThan(0);
	// A foot aligned to the end: two buttons ending on the inset are no start off it
	const foot = (end: number) =>
		panel(
			`<div style="display:flex;justify-content:flex-end;gap:8px;padding:8px ${end}px"><button data-dc="button" style="width:90px;height:44px">Cancel</button><button data-dc="button" style="width:90px;height:44px">Delete</button></div>`
		);
	await page.setContent(foot(16));
	expect(describeFinish(await finishOf(page, { root: '#s', rules: ['S2'] }))).toEqual([]);
	await page.setContent(foot(40));
	expect(
		describeFinish(await finishOf(page, { root: '#s', rules: ['S2'] })).length
	).toBeGreaterThan(0);
});

test('S2: a bar’s end group is measured by its end edge, a stray in it or an offset box still fails (S2)', async ({
	page
}) => {
	const bar = (groupPad: number) => `<body style="margin:0;font:16px sans-serif">
		<div data-dc="action-bar" id="b" style="box-sizing:border-box;width:240px;padding:16px;display:flex;flex-wrap:wrap;gap:8px;border:1px solid #888">
			<span data-dc="button" style="display:block;width:206px;height:44px">First</span>
			<div class="end" style="display:flex;gap:8px;margin-left:auto;padding-right:${groupPad}px">
				<span data-dc="button" style="display:block;width:60px;height:44px">Next</span>
				<span data-dc="button" style="display:block;width:60px;height:44px">Create</span>
			</div></div></body>`;
	// The end group wraps to its own line and ends on the inset: no start off it
	await page.setContent(bar(0));
	expect(describeFinish(await finishOf(page, { root: '#b', rules: ['S2'] }))).toEqual([]);
	// The same group ending 30px short of the inset: a stray, found
	await page.setContent(bar(30));
	expect(
		describeFinish(await finishOf(page, { root: '#b', rules: ['S2'] })).length
	).toBeGreaterThan(0);
	// A full-width box offset at its start in a block, ending on the inset: found
	const offset = (margin: number) => `<body style="margin:0;font:16px sans-serif">
		<section data-dc="panel" id="o" style="box-sizing:border-box;width:300px;padding:16px;border:1px solid #888">
			<p style="margin:0 0 8px">Text on the inset</p>
			<div data-dc="button" style="display:block;height:44px;margin-left:${margin}px">Offset</div>
			<p style="margin:8px 0 0">More text on the inset</p></section></body>`;
	await page.setContent(offset(0));
	expect(describeFinish(await finishOf(page, { root: '#o', rules: ['S2'] }))).toEqual([]);
	await page.setContent(offset(34));
	expect(
		describeFinish(await finishOf(page, { root: '#o', rules: ['S2'] })).length
	).toBeGreaterThan(0);
});

test('S2: tabs in a flush panel pass, also with the current tab ignored; a first tab off the inset fails (S2)', async ({
	page
}) => {
	const tabs = (first: number) => `<body style="margin:0;font:16px sans-serif">
		<section data-dc="panel" id="t" style="box-sizing:border-box;width:600px;border:1px solid #888">
			<p style="margin:0;padding:8px 16px">On record</p>
			<nav><ul style="display:flex;gap:16px;list-style:none;margin:0;padding:0 16px">
				<li style="margin-left:${first}px"><a aria-current="page" href="#a">Everyone</a></li>
				<li><a href="#b">Founders</a></li><li><a href="#c">Dreamers</a></li></ul></nav>
			<p style="margin:0;padding:8px 16px">A row of the list</p></section></body>`;
	await page.setContent(tabs(0));
	expect(describeFinish(await finishOf(page, { root: '#t', rules: ['S2'] }))).toEqual([]);
	// The current tab is not measured, but it still stands where it stands: the next tab starts no line
	expect(
		describeFinish(await finishOf(page, { root: '#t', rules: ['S2'], ignore: ['[aria-current]'] }))
	).toEqual([]);
	// A first tab whose words are off the inset is found
	await page.setContent(tabs(24));
	expect(
		describeFinish(await finishOf(page, { root: '#t', rules: ['S2'] })).length
	).toBeGreaterThan(0);
});

test('K1 decides what covers a target by what is painted over it (K1)', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 600 });
	const link = (top: number, name: string, z = '') =>
		`<a href="#${name}" style="position:absolute;left:16px;top:${top}px;display:block;width:200px;height:44px;${z}">${name}</a>`;
	// (a) a bar fixed to the window's foot, its targets 56px, over a page whose links run under it
	await page.setContent(`<body style="margin:0;font:16px sans-serif;height:1400px;position:relative">
		<nav id="bar" style="position:fixed;left:0;right:0;bottom:0;height:56px;display:flex;background:#222">
			<a href="#home" style="flex:1;min-height:56px">Home</a><a href="#codex" style="flex:1;min-height:56px">Codex</a></nav>
		<div id="page">${link(510, 'under-one')}${link(560, 'under-two')}</div></body>`);
	// the page's links stand at 530 and 560, under the bar (544 to 600), and are later in the order
	await page.evaluate(() => {
		const bar = document.querySelector('#bar')!;
		bar.parentElement!.append(bar); // the bar after the links, as a later box
		document.querySelector('#page')!.before(bar); // and before them, as the Console's: earlier
	});
	expect(describeFinish(await finishOf(page, { root: 'body', rules: ['K1'] }))).toEqual([]);
	// (b) two stacked links whose targets really overlap, the later painted over the earlier's end
	await page.setContent(`<body style="margin:0;font:16px sans-serif;position:relative">
		${link(16, 'first')}${link(40, 'second')}</body>`);
	expect(
		describeFinish(await finishOf(page, { root: 'body', rules: ['K1'] })).length
	).toBeGreaterThan(0);
	// (c) an earlier box painted over a later one by z-index: the later one is the one that loses
	await page.setContent(`<body style="margin:0;font:16px sans-serif;position:relative">
		${link(16, 'earlier', 'z-index:2')}${link(40, 'later', 'z-index:1')}</body>`);
	const found = describeFinish(await finishOf(page, { root: 'body', rules: ['K1'] }));
	expect(found.length).toBe(1);
	expect(found[0]).toContain('later');
});

test('K2: a select is held to the text fields of its own form, not to an input elsewhere on the page (K2)', async ({
	page
}) => {
	const row = (selectPad: number) => `<body style="margin:0;font:16px sans-serif">
		<header><input id="quick" class="dc-field__control" aria-label="Quick search" style="box-sizing:border-box;height:44px;padding:0 15px;border:1px solid #888"></header>
		<section data-dc="panel" id="p"><form>
			<input class="dc-field__control" aria-label="Name" style="box-sizing:border-box;height:44px;padding:0 12px;border:1px solid #888">
			<select class="dc-field__control" aria-label="World" style="box-sizing:border-box;height:44px;padding:0 ${selectPad}px;border:1px solid #888"><option>Any</option></select>
		</form></section></body>`;
	// The page's other input (the strip's quick search, 16 in) is no measure of the row's select
	await page.setContent(row(12));
	expect(describeFinish(await finishOf(page, { rules: ['K2'] }))).toEqual([]);
	// A select off its own form's text field is found, by the select rule
	await page.setContent(row(20));
	const found = describeFinish(await finishOf(page, { rules: ['K2'] })).join('\n');
	expect(found).toContain("a select's text starts at another inset than a text field's");
});

test('K1: two targets inside one fixed bar that really overlap fail (K1)', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 600 });
	await page.setContent(`<body style="margin:0;font:16px sans-serif"><nav style="position:fixed;left:0;right:0;bottom:0;height:56px">
		<a href="#a" style="position:absolute;left:0;top:0;width:60px;height:56px">Home</a>
		<a href="#b" style="position:absolute;left:30px;top:0;width:60px;height:56px;background:#fff">Codex</a></nav></body>`);
	const found = describeFinish(await finishOf(page, { rules: ['K1'], touch: true })).join('\n');
	expect(found).toContain('K1');
});

test("K2: a plain input in the select's own form is its measure; in another form it is not (K2)", async ({
	page
}) => {
	const page_ = (inOther: boolean) => `<body style="margin:0;font:16px sans-serif">
		<form id="one"><select aria-label="World" style="box-sizing:border-box;height:44px;padding:0 12px;border:1px solid #888"><option>Any</option></select>
		${inOther ? '' : '<input aria-label="Site name" style="box-sizing:border-box;height:44px;padding:0 20px;border:1px solid #888">'}</form>
		<form id="two">${inOther ? '<input aria-label="Site name" style="box-sizing:border-box;height:44px;padding:0 20px;border:1px solid #888">' : ''}</form></body>`;
	await page.setContent(page_(false));
	expect(describeFinish(await finishOf(page, { rules: ['K2'] })).join()).toContain(
		"a select's text starts at another inset"
	);
	await page.setContent(page_(true));
	expect(describeFinish(await finishOf(page, { rules: ['K2'] })).join()).not.toContain(
		"a select's text starts at another inset"
	);
});

test('K1: targets side by side that overlap a little across their height lose width, not height (K1)', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 600 });
	await page.setContent(`<body style="margin:0;font:16px sans-serif">
		<a href="#a" style="position:absolute;left:0;top:20px;width:100px;height:44px">One</a>
		<a href="#b" style="position:absolute;left:98px;top:20px;width:100px;height:44px;background:#fff">Two</a></body>`);
	const found = describeFinish(await finishOf(page, { rules: ['K1'], touch: true })).join('\n');
	// The first keeps 98 by 44: it passes at 44, and no height of 0 is ever reported
	expect(found).not.toContain('height: 0');
	expect(found).not.toMatch(/height[^\n]*\b0\b/);
	await page.setContent(`<body style="margin:0;font:16px sans-serif">
		<a href="#a" style="position:absolute;left:0;top:20px;width:44px;height:44px">One</a>
		<a href="#b" style="position:absolute;left:42px;top:20px;width:44px;height:44px;background:#fff">Two</a></body>`);
	const narrow = describeFinish(await finishOf(page, { rules: ['K1'], touch: true })).join('\n');
	expect(narrow).toContain('K1');
	expect(narrow).toMatch(/width[^\n]*42/);
	expect(narrow).toMatch(/height[^\n]*44/);
});

test("S2 measures a book's sheet by its box, and leaves its words to the book's own measures (S2)", async ({
	page
}) => {
	// An entry of the book (game/book.css) standing in a panel's text: its words stand on the
	// sheet's own inset, past the panel's, with a kind word its stylesheet writes
	const panel = (
		margin: string
	) => `<style>.dc-entry::before { content: 'Gear'; display: block }</style>
		<body style="margin:0;font:16px sans-serif">
		<section data-dc="panel" id="s" style="border:1px solid #888;padding:16px;margin:0">
			<p style="margin:0 0 8px">Text on the inset</p>
			<div class="dc-card dc-entry" style="margin:0 0 0 ${margin};padding:22px;border:2px solid #888">
				<h4 style="margin:0">Dentetsu Yari</h4><p style="margin:0">A spear.</p>
				<table><tbody><tr><td>Automatic</td><td>Pack Fed</td></tr></tbody></table></div>
			<p style="margin:8px 0 0">More text on the inset</p></section></body>`;
	await page.setContent(panel('0'));
	expect(describeFinish(await finishOf(page, { root: '#s', rules: ['S2'] }))).toEqual([]);
	// The sheet itself drawn off the inset is found
	await page.setContent(panel('20px'));
	const off = describeFinish(await finishOf(page, { root: '#s', rules: ['S2'] }));
	expect(off).toHaveLength(1);
	expect(off[0]).toContain('div.dc-card');
});
