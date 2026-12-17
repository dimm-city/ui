import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { createRawSnippet } from 'svelte';
import {
	Ability,
	ActionBar,
	AmbientBackground,
	ApChip,
	Callout,
	Caption,
	ChoiceCard,
	ClassTag,
	Chip,
	ConfirmDialog,
	Definition,
	Dialog,
	DiceThemePicker,
	Door,
	Doors,
	Entry,
	EntryField,
	ErrorScreen,
	FactionCard,
	Fold,
	GameCard,
	GameLayout,
	GlanceTile,
	Hud,
	HudCell,
	IconButton,
	LinkTabs,
	List,
	ListRow,
	Loading,
	Name,
	Notice,
	Outcomes,
	Overlay,
	Panel,
	Pips,
	Plate,
	Portrait,
	QuietLink,
	RollTable,
	RollTheDie,
	RowGroup,
	Section,
	Sheet,
	Skill,
	SkillChain,
	Slot,
	Slots,
	SpecialtyCard,
	SpecialtyIntro,
	StatBlock,
	StatStrip,
	Steps,
	Table,
	Reading,
	Readout,
	StaticPage,
	Toast,
	ToastQueue,
	ToastRegion
} from './index.js';

const text = (t: string) => createRawSnippet(() => ({ render: () => `<span>${t}</span>` }));

// Rendered on the server: no window, no document
describe('server rendering of the game components', () => {
	it('renders Hud and HudCell as a group of terms and descriptions', () => {
		const cell = createRawSnippet(() => ({
			render: () => '<div><dt>Kings</dt><dd>2 of 4</dd></div>'
		}));
		expect(render(Hud, { props: { children: cell } }).body).toContain('role="group"');
		const body = render(HudCell, { props: { label: 'Stability', value: 9, max: 20 } }).body;
		expect(body).toContain('<dt');
		expect(body).toContain('9 of 20');
	});

	it('renders GameCard as an article (poster) or a list item with its one button (entry)', () => {
		const poster = render(GameCard, {
			props: { title: 'Future Lost', description: 'A tower.', meta: 'About 30 min' }
		}).body;
		expect(poster).toContain('<article');
		expect(poster).toContain('Future Lost');
		const entry = render(GameCard, {
			props: { variant: 'entry', title: 'Future Lost', status: 'Escaped' }
		}).body;
		expect(entry).toContain('<li');
		expect(entry).toContain('Escaped');
	});

	it('renders DiceThemePicker as a group of radios with a picture each', () => {
		const body = render(DiceThemePicker, {
			props: { themes: [{ key: 'fire', name: 'Fire', preview: '/fire.webp' }] }
		}).body;
		expect(body).toContain('Dice theme');
		expect(body).toContain('type="radio"');
		expect(body).toContain('/fire.webp');
	});

	it('renders Loading', () => {
		expect(render(Loading).body).toContain('role="status"');
	});

	it('renders Toast as its two live regions; a message goes in on the client', () => {
		const { body } = render(Toast, { props: { message: 'Saved' } });
		expect(body).toContain('role="status"');
		expect(body).toContain('role="alert"');
		expect(body).not.toContain('Saved');
	});

	it('renders ToastRegion as its two live regions; toasts come in on the client', () => {
		const toasts = new ToastQueue();
		toasts.push('Saved');
		const { body } = render(ToastRegion, { props: { toasts } });
		expect(body).toContain('role="status"');
		expect(body).toContain('role="alert"');
		expect(body).not.toContain('Saved');
	});

	it('renders Dialog as a closed native dialog, with nothing inside until it opens', () => {
		const { body } = render(Dialog, { props: { title: 'Rules', children: text('x') } });
		expect(body).toMatch(/<dialog[^>]*aria-labelledby=/);
		expect(body).not.toContain('Rules');
	});

	it('renders ConfirmDialog, Overlay and Caption', () => {
		expect(
			render(ConfirmDialog, {
				props: { title: 'Delete?', message: 'Gone', onconfirm() {}, oncancel() {} }
			}).body
		).toContain('<dialog');
		expect(render(Overlay, { props: { open: false, children: text('x') } }).body).not.toContain(
			'role="dialog"'
		);
		expect(render(Caption, { props: { children: text('Draw') } }).body).toContain('Draw');
	});

	it('renders the layouts: AmbientBackground, GameLayout, StaticPage and ErrorScreen', () => {
		expect(render(AmbientBackground).body).toContain('<canvas');
		expect(render(GameLayout, { props: { children: text('Play') } }).body).toContain('Play');
		expect(
			render(StaticPage, { props: { title: 'About', backHref: '/', children: text('x') } }).body
		).toContain('About');
		expect(render(ErrorScreen, { props: { message: 'Gone', homeHref: '/' } }).body).toContain(
			'Gone'
		);
	});

	it('renders Panel as a section named by its heading, with its body', () => {
		const body = render(Panel, { props: { title: 'Facts', children: text('Inside') } }).body;
		expect(body).toMatch(/<section[^>]*data-dc="panel"[^>]*aria-labelledby="([^"]+)"/);
		expect(body).toMatch(/<h2[^>]*id="[^"]+-title"[^>]*>(<!--[^>]*-->)*Facts/);
		expect(body).toContain('Inside');
	});

	it('renders Name as a heading with its kicker inside, which can take the focus', () => {
		const body = render(Name, { props: { name: 'Mox Ashgrin', kicker: 'Edit', level: 1 } }).body;
		expect(body).toMatch(/<h1[^>]*data-dc="name"[^>]*tabindex="-1"/);
		expect(body).toMatch(/<span class="dcg-kicker[^"]*">Edit<\/span>(<!--[^>]*-->)* Mox Ashgrin/);
	});

	it('renders Reading round its text, with no keyboard stop before the scripts run', () => {
		const body = render(Reading, { props: { children: text('The Burrows run deep.') } }).body;
		expect(body).toMatch(/<div[^>]*data-dc="reading"/);
		expect(body).toContain('The Burrows run deep.');
		expect(body).not.toContain('tabindex');
	});

	it('renders Chip as its words, with a mark for a tone that matters', () => {
		const body = render(Chip, { props: { label: 'Refused', tone: 'danger' } }).body;
		expect(body).toMatch(/<span[^>]*dcg-chip--danger[^>]*data-dc="chip"/);
		expect(body).toMatch(/<svg[^>]*aria-hidden="true"/);
		expect(body).toContain('Refused');
	});

	it('renders Readout as a definition list, a value with an href a link', () => {
		const items = [
			{ term: 'Designation', value: 'she/her' },
			{ term: 'Species', value: 'Sporos', href: '/species/sporos' }
		];
		const body = render(Readout, { props: { items } }).body;
		expect(body).toMatch(/data-dc="readout"[^>]*><dl/);
		expect(body).toMatch(/<dt[^>]*>Designation<\/dt>/);
		expect(body).toMatch(/<a href="\/species\/sporos" data-dc-focus=""[^>]*>Sporos<\/a>/);
	});

	it('renders List and ListRow: a link row, and a checkbox row named by its parts', () => {
		const link = render(ListRow, { props: { title: 'Mox Ashgrin', href: '/c/1', current: true } });
		expect(link.body).toMatch(
			/<li[^>]*>(<!--[^>]*-->)*<a[^>]*href="\/c\/1"[^>]*aria-current="true"[^>]*data-dc-focus/
		);
		const box = render(ListRow, {
			props: {
				title: 'Hemorrhage',
				meta: 'Link 3',
				says: 'Not learned.',
				name: 'ability',
				checked: true
			}
		}).body;
		expect(box).toMatch(/<input[^>]*type="checkbox"[^>]*name="ability"/);
		expect(box).toMatch(/checked/);
		expect(box).toMatch(/aria-labelledby="[^"]+-title [^"]+-meta"/);
		const list = render(List, {
			props: { columns: 'field', label: 'Links', children: text('Rows') }
		}).body;
		expect(list).toMatch(/<div[^>]*data-dc="list"/);
		expect(list).toMatch(/<ul[^>]*dcg-list--columns[^>]*aria-label="Links"/);
	});

	it('renders Notice with its role, its mark and its words', () => {
		const body = render(Notice, {
			props: { tone: 'danger', role: 'alert', children: text('Not saved.') }
		}).body;
		expect(body).toMatch(/<div[^>]*dcg-notice--danger[^>]*data-dc="notice"[^>]*role="alert"/);
		expect(body).toMatch(/aria-hidden="true">(<!--[^>]*-->)*<svg/);
		expect(body).toContain('Not saved.');
	});

	it('renders ActionBar with its places, and the width its row needs', () => {
		const body = render(ActionBar, {
			props: { needs: '30rem', grow: text('1 chosen'), end: text('Save') }
		}).body;
		expect(body).toMatch(/data-dc="action-bar"[^>]*style="--dcg-actionbar-needs: 30rem;?"/);
		expect(body).toMatch(/dcg-actionbar__grow[^>]*>(<!--[^>]*-->)*<span>1 chosen/);
	});

	it('renders QuietLink as a link, or a submit button with its name and value', () => {
		const link = render(QuietLink, { props: { href: '/all', children: text('All') } }).body;
		expect(link).toMatch(/<a[^>]*href="\/all"[^>]*data-dc="quiet-link"/);
		const button = render(QuietLink, {
			props: { name: 'action', value: 'delete', tone: 'danger', children: text('Delete') }
		}).body;
		expect(button).toMatch(/<button[^>]*type="submit"[^>]*name="action"[^>]*value="delete"/);
	});

	it('renders IconButton named by its label, and none as words alone', () => {
		const button = render(IconButton, { props: { label: 'Close', children: text('x') } }).body;
		expect(button).toMatch(/<button[^>]*type="button"[^>]*aria-label="Close"/);
		const none = render(IconButton, {
			props: { label: 'No page before this one', none: true, children: text('x') }
		}).body;
		expect(none).not.toMatch(/<(a|button)/);
		expect(none).toContain('No page before this one');
	});

	it('renders RowGroup as a fieldset with its head as the legend, or a heading read only', () => {
		const group = render(RowGroup, {
			props: { title: 'Chain', children: text('<li>A</li>') }
		}).body;
		expect(group).toMatch(/<fieldset[^>]*data-dc="row-group"[^>]*>(<!--[^>]*-->)*<legend/);
		const read = render(RowGroup, {
			props: { title: 'Chain', level: 3, children: text('<li>A</li>') }
		}).body;
		expect(read).toMatch(/<h3 class="dcg-rowgroup__head/);
	});

	it('renders Fold as a details whose summary is a row', () => {
		const body = render(Fold, { props: { title: 'Filters', children: text('Fields') } }).body;
		expect(body).toMatch(/<details[^>]*data-dc="fold"[^>]*>(<!--[^>]*-->)*<summary/);
		expect(body).toContain('dcg-fold__when-open');
	});

	it('renders Portrait as a picture, or the glyph in a dashed square', () => {
		expect(render(Portrait, { props: { src: '/p.webp' } }).body).toMatch(
			/<img[^>]*src="\/p.webp"[^>]*alt=""/
		);
		expect(render(Portrait, { props: {} }).body).toContain('dcg-portrait--empty');
	});

	it('renders Pips hidden beside the count in words', () => {
		const body = render(Pips, { props: { value: 1, max: 3, children: text('1 of 3') } }).body;
		expect(body).toMatch(
			/data-dc="pips"[^>]*>(<!--[^>]*-->)*<span class="dcg-pips[^"]*" aria-hidden="true"/
		);
		expect(body).toContain('1 of 3');
	});

	it('renders Slot read as an entry, or as a select with its facts; Slots as a list', () => {
		expect(render(Slot, { props: { label: 'Left eye', value: 'Optic Lens' } }).body).toMatch(
			/<li[^>]*dcg-slot--filled[^>]*data-dc="slot"/
		);
		const control = render(Slot, {
			props: { label: 'Left eye', value: 'a', options: [{ value: 'a', label: 'A', meta: '1 EP' }] }
		}).body;
		expect(control).toMatch(/<select/);
		expect(control).toContain('1 EP');
		expect(render(Slots, { props: { children: text('x') } }).body).toMatch(/<ul class="dcg-slots/);
	});

	it('renders LinkTabs as a nav of links, the current one marked', () => {
		const body = render(LinkTabs, {
			props: { label: 'Whose', current: '/a', items: [{ href: '/a', label: 'Yours' }] }
		}).body;
		expect(body).toMatch(/<nav[^>]*data-dc="link-tabs"[^>]*aria-label="Whose"/);
		expect(body).toMatch(/<a[^>]*href="\/a"[^>]*aria-current="page"/);
	});

	it('renders Plate with its name as an h1 and its picture', () => {
		const body = render(Plate, {
			props: { name: 'Mox Ashgrin', picture: { src: '/p.webp', alt: 'Mox' } }
		}).body;
		expect(body).toMatch(/<h1[^>]*data-dc="name"/);
		expect(body).toMatch(/<img[^>]*alt="Mox"/);
	});

	it('renders Doors as a list, and a Door as a link in an item', () => {
		expect(render(Doors, { props: { children: text('x') } }).body).toMatch(
			/<ul[^>]*data-dc="doors"/
		);
		const door = render(Door, { props: { href: '/a', title: 'Places', meta: '4 rows' } }).body;
		expect(door).toMatch(/<li[^>]*>(<!--[^>]*-->)*<a[^>]*href="\/a"[^>]*data-dc="door"/);
	});

	it('renders Table as a table with its checkboxes, which work before scripts run', () => {
		const body = render(Table, {
			props: {
				columns: [{ key: 'name', label: 'Name' }],
				rows: [{ name: 'Dimm City', value: '1', checked: true }],
				selectable: 'id'
			}
		}).body;
		expect(body).toMatch(/<table[^>]*class="dcg-ledger/);
		expect(body).toMatch(/<input[^>]*type="checkbox"[^>]*name="id"[^>]*value="1"[^>]*checked/);
	});

	it("renders the book's pieces: each draws its words and its own mark, with no window", () => {
		const html = (h: string) => createRawSnippet(() => ({ render: () => h }));
		const words = html('<p>Words</p>');
		const sheet = render(Sheet, { props: { children: words } }).body;
		expect(sheet).toContain('data-dc="sheet"');
		expect(sheet).toContain('dcg-sheet__line');
		const skill = render(Skill, { props: { title: 'Dirty Work', children: words } }).body;
		expect(skill).toContain('data-dc="skill"');
		expect(skill).toContain('Dirty Work');
		const ability = render(Ability, { props: { cost: 1, children: html('<span>Go</span>') } }).body;
		expect(ability).toContain('data-dc="ability"');
		expect(ability).toContain('data-dc="ap-chip"');
		expect(render(ApChip, { props: { cost: 2 } }).body).toContain('2 AP');
		expect(render(RollTheDie, { props: { children: html('<span>Roll</span>') } }).body).toContain(
			'data-dc="roll-the-die"'
		);
		const chain = render(SkillChain, { props: { title: 'Path', code: 'AM-1', steps: ['A', 'B'] } });
		expect(chain.body).toMatch(/<h3[^>]*>/);
		expect(chain.body).toContain('<ol');
		expect(render(SpecialtyIntro, { props: { title: 'Augmerc', children: words } }).body).toMatch(
			/<h2[^>]*>(<!--[^>]*-->)*[^<]*Augmerc/
		);
		expect(render(SpecialtyCard, { props: { title: 'Augmerc', children: words } }).body).toContain(
			'Augmerc'
		);
		expect(render(ClassTag, { props: { children: html('<span>Augmerc</span>') } }).body).toContain(
			'data-dc="class-tag"'
		);
		const outcomes = render(Outcomes, {
			props: { outcomes: [{ kind: 'hit', text: 'You do it.' }] }
		}).body;
		expect(outcomes).toContain('class="dc-outcome-row hit"');
		expect(outcomes).toContain('You do it.');
		const table = render(RollTable, {
			props: { caption: 'Lint', rows: [{ roll: '1–4', result: 'A key.' }] }
		}).body;
		expect(table).toContain('<table');
		expect(table).toContain('class="dc-roll-table-caption"');
		expect(render(Callout, { props: { kind: 'warning', children: words } }).body).toContain(
			'dc-alert dc-note warning'
		);
		expect(render(Definition, { props: { term: 'Tick', children: words } }).body).toContain('<dt');
		expect(render(Steps, { props: { children: html('<li>One</li>') } }).body).toContain('<ol');
		const block = render(StatBlock, {
			props: { title: 'Patchhead', stats: [{ label: 'HP', value: 2 }] }
		}).body;
		expect(block).toContain('Patchhead');
		expect(block).toContain('class="dc-stat-strip"');
		expect(render(StatStrip, { props: { stats: [{ label: 'HP', value: 2 }] } }).body).toContain(
			'<table'
		);
		expect(render(GlanceTile, { props: { label: 'HP', value: 14 } }).body).toContain('14');
		expect(
			render(Entry, { props: { title: 'Blaster', kind: 'gear', children: words } }).body
		).toMatch(/<h4[^>]*>(<!--[^>]*-->)*[^<]*Blaster/);
		expect(render(EntryField, { props: { label: 'Specs', children: words } }).body).toContain(
			'Specs'
		);
		expect(render(FactionCard, { props: { title: 'Halcyon', children: words } }).body).toContain(
			'Halcyon'
		);
		expect(
			render(ChoiceCard, { props: { kind: 'flaw', title: 'Addictive', children: words } }).body
		).toContain('Addictive');
		const section = render(Section, { props: { title: 'Action Economy', children: words } }).body;
		expect(section).toMatch(/<h2[^>]*>(<!--[^>]*-->)*[^<]*Action Economy/);
	});
});
