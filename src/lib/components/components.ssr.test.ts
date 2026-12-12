import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { createRawSnippet } from 'svelte';
import Button from './Button.svelte';
import ButtonRow from './ButtonRow.svelte';
import Card from './Card.svelte';
import Grid from './Grid.svelte';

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
});
