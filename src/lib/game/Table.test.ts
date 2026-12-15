import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Table, { type TableColumn, type TableRow } from './Table.svelte';

const columns: TableColumn[] = [
	{ key: 'name', label: 'Name' },
	{ key: 'state', label: 'State' },
	{ key: 'world', label: 'World' }
];
const chip = createRawSnippet(() => ({ render: () => '<span>Public</span>' }));
const rows: TableRow[] = [
	{ name: 'Dimm City', href: '/a/1', value: '1', cells: { state: chip, world: 'The Ether' } },
	{ name: 'The Burrows', href: '/a/2', value: '2', checked: true, cells: { world: 'The Ether' } }
];

describe('Table', () => {
	it('is a real table: a column head a column, and a row named by its name', () => {
		render(Table, { columns, rows });
		const table = screen.getByRole('table');
		const heads = within(table).getAllByRole('columnheader');
		expect(heads.map((h) => h.textContent?.trim())).toEqual(['Name', 'State', 'World']);
		expect(heads.every((h) => h.getAttribute('scope') === 'col')).toBe(true);
		const name = within(table).getAllByRole('rowheader')[0];
		expect(name.getAttribute('scope')).toBe('row');
		expect(within(name).getByRole('link', { name: 'Dimm City' }).getAttribute('href')).toBe('/a/1');
	});

	it("names each cell by its column, for a stacked row, and draws a cell's snippet", () => {
		const { container } = render(Table, { columns, rows });
		const cells = [...container.querySelectorAll('tbody tr:first-child td')];
		expect(cells.map((c) => c.getAttribute('data-key'))).toEqual(['State', 'World']);
		expect(cells.map((c) => c.textContent?.trim())).toEqual(['Public', 'The Ether']);
	});

	it("draws a cell's snippet with its row, so one snippet serves every row", () => {
		const roles: Record<string, string> = { '1': 'Founder', '2': 'Dreamer' };
		const role = createRawSnippet((row: () => TableRow) => ({
			render: () => `<span>${roles[row().value ?? '']}</span>`
		}));
		const { container } = render(Table, {
			columns,
			rows: rows.map((row) => ({ ...row, cells: { ...row.cells, state: role } }))
		});
		const states = [...container.querySelectorAll('td[data-key="State"]')];
		expect(states.map((c) => c.textContent?.trim())).toEqual(['Founder', 'Dreamer']);
	});

	it('with selectable, a checkbox a row named "Choose <name>" posting its value', () => {
		render(Table, { columns, rows, selectable: 'id' });
		const box = screen.getByRole('checkbox', { name: 'Choose The Burrows' }) as HTMLInputElement;
		expect(box.name).toBe('id');
		expect(box.value).toBe('2');
		expect(box.checked).toBe(true);
		expect(
			(screen.getByRole('checkbox', { name: 'Choose Dimm City' }) as HTMLInputElement).checked
		).toBe(false);
		expect(screen.getAllByRole('columnheader')[0].textContent?.trim()).toBe('Choose');
	});

	it("follows the caller's new rows after an answer, and keeps the person's ticks till then", async () => {
		const { rerender } = render(Table, { columns, rows, selectable: 'id' });
		const box = (name: string) =>
			screen.getByRole('checkbox', { name: `Choose ${name}` }) as HTMLInputElement;
		await fireEvent.click(box('Dimm City'));
		await fireEvent.click(box('The Burrows'));
		// The same rows again: the person's choice stands
		await rerender({ columns, rows, selectable: 'id' });
		expect([box('Dimm City').checked, box('The Burrows').checked]).toEqual([true, false]);
		// The answer: a chosen row comes back not chosen, and one comes back chosen
		await rerender({
			columns,
			rows: [
				{ ...rows[0], checked: false },
				{ ...rows[1], checked: true }
			],
			selectable: 'id'
		});
		expect([box('Dimm City').checked, box('The Burrows').checked]).toEqual([false, true]);
	});

	it("puts a refusal in a row of its own under its row, and it describes the row's checkbox", () => {
		const { container } = render(Table, {
			columns,
			rows,
			selectable: 'id',
			refusals: { '2': 'Not made a draft: a public row with rows under it.' }
		});
		const box = screen.getByRole('checkbox', { name: 'Choose The Burrows' });
		const described = document.getElementById(box.getAttribute('aria-describedby') ?? '');
		expect(described?.textContent?.trim()).toBe(
			'Not made a draft: a public row with rows under it.'
		);
		const says = container.querySelector('tbody tr:nth-child(3)');
		expect(says?.classList.contains('dcg-ledger__says')).toBe(true);
		expect(says?.querySelector('.dcg-ledger__refusal')?.getAttribute('colspan')).toBe('3');
		expect(
			screen.getByRole('checkbox', { name: 'Choose Dimm City' }).hasAttribute('aria-describedby')
		).toBe(false);
	});

	it("plain: no checkbox and no choosing column; a cell's link is a QuietLink", () => {
		const { container } = render(Table, {
			columns: [
				{ key: 'when', label: 'When' },
				{ key: 'who', label: 'Who' }
			],
			rows: [
				{
					name: '2026-12-15 10:42 UTC',
					cells: { who: { text: 'Ash Corvane', href: '/p/1' } }
				}
			],
			selectable: 'id',
			plain: true
		});
		expect(screen.queryByRole('checkbox')).toBeNull();
		expect(screen.getAllByRole('columnheader')).toHaveLength(2);
		expect(container.querySelector('.dcg-ledger--plain')).not.toBeNull();
		const link = screen.getByRole('link', { name: 'Ash Corvane' });
		expect(link.closest('[data-dc="quiet-link"]')).toBe(link);
		expect(screen.getByRole('rowheader').textContent?.trim()).toBe('2026-12-15 10:42 UTC');
	});

	it('names its roles itself, which a browser drops when a narrow place stacks the rows', () => {
		const { container } = render(Table, {
			columns,
			rows,
			selectable: 'id',
			refusals: { '2': 'Refused.' }
		});
		const role = (sel: string) =>
			[...container.querySelectorAll(sel)].map((el) => el.getAttribute('role'));
		expect(role('table')).toEqual(['table']);
		expect(role('thead, tbody')).toEqual(['rowgroup', 'rowgroup']);
		expect(new Set(role('tr'))).toEqual(new Set(['row']));
		expect(new Set(role('thead th'))).toEqual(new Set(['columnheader']));
		expect(new Set(role('tbody th'))).toEqual(new Set(['rowheader']));
		expect(new Set(role('td'))).toEqual(new Set(['cell']));
	});

	it('tells a stacked row how many cells its box stands beside', () => {
		render(Table, { columns, rows, selectable: 'id' });
		expect(screen.getByRole('table').style.getPropertyValue('--_cells')).toBe('3');
	});

	it('keeps each row by its value as the rows change', async () => {
		const { rerender } = render(Table, { columns, rows, selectable: 'id' });
		const burrows = screen.getByRole('checkbox', { name: 'Choose The Burrows' });
		await rerender({ columns, rows: [...rows].reverse(), selectable: 'id' });
		expect(screen.getByRole('checkbox', { name: 'Choose The Burrows' })).toBe(burrows);
	});

	it('takes no class or style', () => {
		render(Table, {
			columns,
			rows,
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'x'
		});
		expect(screen.getByRole('table')).toBeTruthy();
	});
});
