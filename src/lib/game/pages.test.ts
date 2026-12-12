import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import StaticPage from './StaticPage.svelte';
import ErrorScreen from './ErrorScreen.svelte';

const prose = createRawSnippet(() => ({ render: () => '<p>How to play.</p>' }));

describe('StaticPage', () => {
	it('has a back link to the address given, the title as the page heading, and the page', () => {
		render(StaticPage, { title: 'Game Guide', backHref: '/solo/', children: prose });
		expect(screen.getByRole('link', { name: 'Back to home' }).getAttribute('href')).toBe('/solo/');
		expect(screen.getByRole('heading', { level: 1, name: 'Game Guide' })).toBeTruthy();
		expect(screen.getByRole('region', { name: 'Game Guide' }).textContent).toContain(
			'How to play.'
		);
		expect(screen.getByRole('navigation', { name: 'Page' })).toBeTruthy();
	});
});

describe('ErrorScreen', () => {
	it('says what went wrong, with a way home', () => {
		render(ErrorScreen, { message: 'That game could not be found.', homeHref: '/solo/' });
		expect(screen.getByRole('heading', { level: 1, name: 'Signal lost' })).toBeTruthy();
		expect(screen.getByText('That game could not be found.')).toBeTruthy();
		expect(screen.getByRole('link', { name: /Back to home/ }).getAttribute('href')).toBe('/solo/');
	});

	it('takes its words as props', () => {
		render(ErrorScreen, {
			message: 'x',
			homeHref: '/',
			title: 'Lost',
			homeLabel: 'Home'
		});
		expect(screen.getByRole('heading', { name: 'Lost' })).toBeTruthy();
		expect(screen.getByRole('link', { name: /Home/ })).toBeTruthy();
	});
});
