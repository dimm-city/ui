import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import SpecialtyBand from './SpecialtyBand.svelte';

const text = (t: string) => createRawSnippet(() => ({ render: () => `<span>${t}</span>` }));

describe('SpecialtyBand', () => {
	it('is a heading of the level it is given, with its children inside', () => {
		render(SpecialtyBand, { level: 4, children: text('Augmerc') });
		const heading = screen.getByRole('heading', { level: 4, name: 'Augmerc' });
		expect(heading.classList.contains('dcg-band')).toBe(true);
		expect(heading.querySelector('span')?.textContent).toBe('Augmerc');
	});
});
