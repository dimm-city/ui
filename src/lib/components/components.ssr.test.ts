import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { createRawSnippet } from 'svelte';
import Button from './Button.svelte';
import ButtonRow from './ButtonRow.svelte';
import Card from './Card.svelte';
import Grid from './Grid.svelte';
import Field from './Field.svelte';
import Switch from './Switch.svelte';
import PickOne from './PickOne.svelte';
import GoogleSignIn from './GoogleSignIn.svelte';
import Range from './Range.svelte';
import Meter from './Meter.svelte';
import Pagination from './Pagination.svelte';
import Combobox from './Combobox.svelte';

const text = (t: string) => createRawSnippet(() => ({ render: () => `<span>${t}</span>` }));

// Rendered on the server: no window, no document
describe('server rendering', () => {
	it('renders Button as a button and as a link', () => {
		expect(render(Button, { props: { children: text('Roll') } }).body).toMatch(
			/<button[^>]*type="button"/
		);
		expect(render(Button, { props: { href: '/x', children: text('Go') } }).body).toMatch(
			/<a[^>]*href="\/x"/
		);
	});

	it('renders ButtonRow', () => {
		expect(render(ButtonRow, { props: { children: text('x') } }).body).toContain(
			'data-dc="button-row"'
		);
	});

	it('renders Card, as a linked card, inside a Grid', () => {
		const card = render(Card, {
			props: { title: 'The Dark', eyebrow: ['District 01', 'Night'], href: '/d' }
		}).body;
		expect(card).toContain('data-dc="card"');
		expect(card).toMatch(/<a[^>]*href="\/d"/);
		expect(render(Grid, { props: { children: text('x') } }).body).toContain('data-dc="grid"');
	});

	it('renders the form controls as their native elements', () => {
		expect(render(Field, { props: { label: 'Name', value: 'Ada' } }).body).toMatch(
			/<input[^>]*type="text"[^>]*value="Ada"/
		);
		expect(render(Field, { props: { label: 'Notes', control: 'textarea' } }).body).toContain(
			'<textarea'
		);
		expect(render(Switch, { props: { label: 'Music', checked: true } }).body).toMatch(
			/<input[^>]*role="switch"[^>]*checked/
		);
		expect(render(Range, { props: { label: 'Volume', value: 40 } }).body).toMatch(
			/<input[^>]*type="range"/
		);
		expect(render(Meter, { props: { label: 'HP', value: 3, max: 15 } }).body).toMatch(
			/<meter[^>]*max="15"/
		);
		const pick = render(PickOne, {
			props: { legend: 'Kit', options: [{ value: 'a', label: 'A' }], value: 'a' }
		}).body;
		expect(pick).toContain('<fieldset');
		expect(pick).toMatch(/<input[^>]*type="radio"[^>]*checked/);
	});

	it('renders a file field as a file input with the types it offers, and no value', () => {
		const props = {
			label: 'Picture',
			type: 'file',
			name: 'picture',
			accept: 'image/jpeg,image/png',
			required: true,
			value: 'mox.png'
		} as const;
		const input = (body: string) => body.match(/<input[^>]*>/)?.[0] ?? '';
		const plain = input(render(Field, { props }).body);
		expect(plain).toMatch(/type="file"/);
		expect(plain).toContain('name="picture"');
		expect(plain).toContain('accept="image/jpeg,image/png"');
		expect(plain).toMatch(/\srequired[\s>=/]/);
		expect(plain).not.toContain('aria-invalid');
		expect(plain).not.toMatch(/\svalue=/);
		const refused = render(Field, { props: { ...props, error: 'Choose a picture.' } }).body;
		expect(input(refused)).toContain('aria-invalid="true"');
		expect(refused).toMatch(/role="alert"[^>]*>Choose a picture\.</);
		// A limit is checked as a file is chosen, by the page's scripts: the server renders none
		const limited = render(Field, { props: { ...props, maxBytes: 1024 } }).body;
		expect(input(limited).replace(/id="[^"]*"/, '')).toBe(plain.replace(/id="[^"]*"/, ''));
		expect(limited).not.toContain('role="alert"');
	});

	it('renders GoogleSignIn as a button with its label', () => {
		const g = render(GoogleSignIn, { props: {} }).body;
		expect(g).toMatch(/<button[^>]*data-dc="google-signin"/);
		expect(g).toContain('Sign in with Google');
	});

	it('renders Pagination as links, and nothing for a list of one page', () => {
		const href = (page: number) => `/people?page=${page}`;
		const nav = render(Pagination, { props: { page: 2, pages: 3, href } }).body;
		expect(nav).toMatch(/<nav[^>]*data-dc="pagination"/);
		expect(nav).toMatch(/<a[^>]*href="\/people\?page=1"/);
		expect(nav).toMatch(/<a[^>]*href="\/people\?page=3"/);
		expect(render(Pagination, { props: { page: 1, pages: 1, href } }).body).not.toContain('<nav');
		const compact = render(Pagination, { props: { page: 1, pages: 3, href, compact: true } }).body;
		expect(compact).toContain('Page 1 / 3');
		expect(compact).toMatch(/<a[^>]*href="\/people\?page=2"/);
		expect(compact).not.toContain('page=0');
	});

	it('renders Combobox as a plain labelled text field, which a form sends without JavaScript', () => {
		const body = render(Combobox, {
			props: {
				label: 'Species',
				name: 'species',
				value: 'Sporos',
				options: ['Sporos', 'Howler'],
				hint: 'One of the list, or your own.'
			}
		}).body;
		expect(body).toMatch(/<input[^>]*type="text"[^>]*name="species"[^>]*value="Sporos"/);
		expect(body).toContain('One of the list, or your own.');
		expect(body).not.toContain('role="combobox"');
		expect(body).not.toContain('aria-expanded');
		expect(body).not.toContain('role="listbox"');
		expect(body).not.toContain('From the list.');
	});
});
