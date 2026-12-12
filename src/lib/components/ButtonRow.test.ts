import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import ButtonRow from './ButtonRow.svelte';

const buttons = createRawSnippet(() => ({
	render: () => '<div><button>A</button><button>B</button></div>'
}));

describe('ButtonRow', () => {
	it('lays out its buttons, at the start by default', () => {
		const { container } = render(ButtonRow, { children: buttons });
		const row = container.querySelector('[data-dc="button-row"]');
		expect(row?.querySelectorAll('button')).toHaveLength(2);
		expect(row?.className).not.toContain('dc-button-row--center');
	});

	it('centres them when asked', () => {
		const { container } = render(ButtonRow, { align: 'center', children: buttons });
		expect(container.querySelector('[data-dc="button-row"]')?.className).toContain(
			'dc-button-row--center'
		);
	});
});
