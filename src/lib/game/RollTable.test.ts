import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import RollTable from './RollTable.svelte';

const rows = [
	{ roll: '1–4', result: 'A bent key that opens nothing nearby.' },
	{ roll: '5–8', result: 'Half a noodle voucher, still valid.' }
];

describe('RollTable', () => {
	it('is a table with a caption, a head row and a row for each result', () => {
		render(RollTable, { caption: 'Pocket lint', rows });
		const table = screen.getByRole('table', { name: 'Pocket lint' });
		// The plugin's caption is a div before the table, which names it
		expect(table.parentElement?.querySelector('.dc-roll-table-caption')?.textContent).toContain(
			'Pocket lint'
		);
		expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual([
			'Roll',
			'Result'
		]);
		expect(screen.getAllByRole('row')).toHaveLength(3);
		expect(screen.getByRole('rowheader', { name: '5–8' })).toBeTruthy();
		expect(screen.getByText('A bent key that opens nothing nearby.').tagName).toBe('TD');
	});

	it('shows the die as a chip in the caption, when there is one', () => {
		const { container, rerender } = render(RollTable, { caption: 'Pocket lint', rows });
		expect(container.querySelector('.dc-roll-table-die')).toBeNull();
		rerender({ caption: 'Pocket lint', rows, die: 'd20' });
		expect(
			container.querySelector('.dc-roll-table-caption > .dc-roll-table-die')?.textContent
		).toBe('d20');
	});

	it('takes a head for the result column', () => {
		render(RollTable, { caption: 'Pocket lint', rows, resultHead: 'Found' });
		expect(screen.getByRole('columnheader', { name: 'Found' })).toBeTruthy();
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(RollTable, {
			caption: 'Pocket lint',
			rows,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const root = container.querySelector('[data-dc="roll-table"]');
		expect(root?.getAttribute('data-testid')).toBe('mine');
		expect(root?.className).not.toContain('theirs');
	});
});
