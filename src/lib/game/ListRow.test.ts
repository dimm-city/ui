import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import ListRow from './ListRow.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('ListRow', () => {
	it('with an href is a link in a list item, a focus host, ending with a chevron', () => {
		const { container } = render(ListRow, {
			title: 'Mox Ashgrin',
			meta: 'Sporos · Wirephreak',
			href: '/characters/1',
			trail: html('<span>Shared</span>')
		});
		const link = screen.getByRole('link', { name: 'Mox Ashgrin Sporos · Wirephreak Shared' });
		expect(link.closest('li')).toBeTruthy();
		expect(link.getAttribute('href')).toBe('/characters/1');
		expect(link.getAttribute('data-dc')).toBe('list-row');
		expect(link.hasAttribute('data-dc-focus')).toBe(true);
		expect(container.querySelector('.dcg-mark--chevron')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('action: stands beside the row, outside its link', () => {
		const { container } = render(ListRow, {
			title: 'Vex Calder',
			href: '/characters/1',
			action: html('<a href="/remove">Remove</a>')
		});
		const row = screen.getByRole('link', { name: 'Vex Calder' });
		const remove = screen.getByRole('link', { name: 'Remove' });
		expect(row.contains(remove)).toBe(false);
		expect(remove.closest('li')).toBe(row.closest('li'));
		expect(container.querySelector('[data-dc="list-row-action"]')).toBeTruthy();
	});

	it('handle: stands at the row’s start, outside its link', () => {
		const { container } = render(ListRow, {
			title: 'The toll',
			href: '/scenes/4',
			handle: html('<button>Move The toll</button>')
		});
		const row = screen.getByRole('link', { name: 'The toll' });
		const grip = screen.getByRole('button', { name: 'Move The toll' });
		expect(row.contains(grip)).toBe(false);
		const item = row.closest('li')!;
		expect(item.firstElementChild).toBe(container.querySelector('[data-dc="list-row-handle"]'));
		expect(item.firstElementChild!.contains(grip)).toBe(true);
	});

	it('current: aria-current, and the diamond in place of the chevron', () => {
		const { container } = render(ListRow, { title: 'The Burrows', href: '#', current: true });
		expect(screen.getByRole('link').getAttribute('aria-current')).toBe('true');
		expect(container.querySelector('.dcg-mark--diamond')).toBeTruthy();
		expect(container.querySelector('.dcg-mark--chevron')).toBeNull();
	});

	it('out: the out mark, and its words for a screen reader', () => {
		const { container } = render(ListRow, {
			title: 'Market District',
			href: '/districts/market',
			out: true,
			outLabel: 'On the website',
			'data-sveltekit-reload': ''
		});
		const link = screen.getByRole('link', { name: 'Market District On the website' });
		expect(link.hasAttribute('data-sveltekit-reload')).toBe(true);
		expect(container.querySelector('.dcg-mark--out')).toBeTruthy();
	});

	it('with a name is a checkbox named by its title and meta, described by what it says', async () => {
		render(ListRow, {
			title: 'Hemorrhage',
			meta: 'Link 3',
			says: 'Not learned. Link 4 needs it.',
			name: 'ability',
			value: '12',
			tone: 'warning'
		});
		const box = screen.getByRole('checkbox', { name: 'Hemorrhage Link 3' });
		expect(box.getAttribute('name')).toBe('ability');
		expect(box.getAttribute('value')).toBe('12');
		const describedBy = box.getAttribute('aria-describedby') ?? '';
		expect(document.getElementById(describedBy)?.textContent).toBe('Not learned. Link 4 needs it.');
		expect(box.closest('label')?.getAttribute('data-dc-focus')).toBe('within');
		expect(box.getAttribute('aria-invalid')).toBeNull();
		// The whole row is its label: a press anywhere on it checks the box (the keyboard is the
		// browser test's)
		await fireEvent.click(screen.getByText('Hemorrhage'));
		expect((box as HTMLInputElement).checked).toBe(true);
	});

	it('calls onchange with the new state once checked has changed', async () => {
		const seen: boolean[] = [];
		render(ListRow, {
			title: 'Hemorrhage',
			name: 'ability',
			value: '12',
			onchange: (checked: boolean) => seen.push(checked)
		});
		await fireEvent.click(screen.getByRole('checkbox'));
		await fireEvent.click(screen.getByRole('checkbox'));
		expect(seen).toEqual([true, false]);
	});

	it('refused: aria-invalid, and the octagon; a warning the triangle', () => {
		const refused = render(ListRow, {
			title: 'Toxins of the Trade',
			name: 'ability',
			checked: true,
			tone: 'refused'
		});
		expect(screen.getByRole('checkbox').getAttribute('aria-invalid')).toBe('true');
		expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
		const octagon = refused.container.querySelector('.dcg-row__tone path')?.getAttribute('d');
		refused.unmount();
		const warning = render(ListRow, { title: 'A', href: '#', tone: 'warning' }).container;
		const triangle = warning.querySelector('.dcg-row__tone path')?.getAttribute('d');
		expect(octagon).toBeTruthy();
		expect(triangle).toBeTruthy();
		expect(octagon).not.toBe(triangle);
	});

	it('without an href or a name, or locked, is a still row with no control and no mark', () => {
		const still = render(ListRow, { title: '3 characters', meta: 'Holds it' }).container;
		expect(still.querySelector('a, input')).toBeNull();
		expect(still.querySelector('.dcg-row--still .dcg-mark')).toBeNull();
		const locked = render(ListRow, { title: 'Address', href: '/x', locked: true }).container;
		expect(locked.querySelector('a, input')).toBeNull();
		expect(locked.querySelector('.dcg-row')?.classList).toContain('dcg-row--locked');
	});

	it('locked with a name: a rule keeps the choice, and a checked one still posts its value', () => {
		const kept = render(ListRow, {
			title: 'Dead or Alive',
			meta: 'Link 1',
			name: 'ability',
			value: '1',
			checked: true,
			locked: true
		}).container;
		const box = screen.getByRole('checkbox', { name: 'Dead or Alive Link 1' }) as HTMLInputElement;
		expect(box.disabled).toBe(true);
		expect(box.checked).toBe(true);
		const posted = kept.querySelector<HTMLInputElement>('input[type="hidden"]');
		expect([posted?.name, posted?.value]).toEqual(['ability', '1']);
		expect(kept.querySelector('.dcg-row')?.classList).toContain('dcg-row--locked');
		expect(kept.querySelector('.dcg-row__square')).toBeTruthy();
		kept.remove();
		const open = render(ListRow, { title: 'Last Word', name: 'ability', value: '5', locked: true });
		expect(open.container.querySelector('input[type="hidden"]')).toBeNull();
		expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
	});

	it('names a link row by its title, meta and trail, and describes it by its line', () => {
		render(ListRow, {
			title: 'Market District',
			meta: 'In Dimm City',
			line: 'Rabbit Town: the bazaar and the fields that feed the city.',
			says: 'Opens the district.',
			href: '/districts/market',
			out: true,
			outLabel: 'On the website',
			trail: html('<span>Shared</span>')
		});
		// Found by its name and its description together: neither holds the other's words
		expect(
			screen.getByRole('link', {
				name: 'Market District In Dimm City Shared On the website',
				description:
					'Rabbit Town: the bazaar and the fields that feed the city. Opens the district.'
			})
		).toBeTruthy();
	});

	it('writes says and line in their own parts, and its lead', () => {
		const { container } = render(ListRow, {
			title: 'The Burrows',
			line: 'Tunnels under the market.',
			says: 'Not shared yet.',
			lead: html('<svg data-glyph></svg>')
		});
		expect(container.querySelector('.dcg-row__line')?.textContent).toBe(
			'Tunnels under the market.'
		);
		expect(container.querySelector('.dcg-row__says')?.textContent).toBe('Not shared yet.');
		expect(container.querySelector('.dcg-row__lead [data-glyph]')).toBeTruthy();
	});

	it('takes the props of one kind: a link is no checkbox', () => {
		// @ts-expect-error a row is a link or a checkbox, never both
		render(ListRow, { title: 'A', href: '#', name: 'ability' });
		expect(screen.getByRole('link')).toBeTruthy();
	});

	it('takes no class', () => {
		// @ts-expect-error the props are closed: the look comes from tokens
		render(ListRow, { title: 'A', href: '#', class: 'theirs' });
		expect(screen.getByRole('link').className).not.toContain('theirs');
	});
});
