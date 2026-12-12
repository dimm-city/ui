import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import Loading from './Loading.svelte';

describe('Loading', () => {
	it('is a polite status that says "Loading" by default', () => {
		render(Loading);
		const status = screen.getByRole('status');
		expect(status.getAttribute('aria-live')).toBe('polite');
		expect(status.textContent?.trim()).toBe('Loading');
		expect(status.querySelector('.dcg-loading__ring')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('says its label', () => {
		render(Loading, { label: 'Shuffling the deck' });
		expect(screen.getByRole('status').textContent?.trim()).toBe('Shuffling the deck');
	});
});
