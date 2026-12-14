import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import GameCard from './GameCard.svelte';

const art = createRawSnippet(() => ({ render: () => '<svg data-testid="art"></svg>' }));
const actions = createRawSnippet((titleId: () => string) => ({
	render: () => `<button type="button" aria-describedby="${titleId()}">Play</button>`
}));
const icon = createRawSnippet(() => ({ render: () => '<svg data-testid="icon"></svg>' }));

describe('GameCard poster', () => {
	const poster = (props: Record<string, unknown> = {}) =>
		render(GameCard, { title: 'Future Lost', ...props });

	it('is an article with the title as a level-3 heading, and the level is a prop', () => {
		const { container, unmount } = poster();
		expect(container.querySelector('article')).toBeTruthy();
		expect(screen.getByRole('heading', { level: 3, name: 'Future Lost' })).toBeTruthy();
		unmount();
		poster({ headingLevel: 2 });
		expect(screen.getByRole('heading', { level: 2, name: 'Future Lost' })).toBeTruthy();
	});

	it('hides the art from a screen reader', () => {
		const { container } = poster({ art });
		expect(container.querySelector('.dcg-game-card__art')?.getAttribute('aria-hidden')).toBe(
			'true'
		);
		expect(container.querySelector('[data-testid="art"]')).toBeTruthy();
	});

	it('shows the description, the meta line and a badge', () => {
		const { container } = poster({
			description: 'A tower.',
			meta: 'About 30 min',
			badge: 'Custom'
		});
		expect(container.querySelector('.dcg-game-card__description')?.textContent).toBe('A tower.');
		expect(container.querySelector('.dcg-game-card__meta')?.textContent).toContain('About 30 min');
		const badge = container.querySelector('.dcg-game-card__badge');
		expect(badge?.textContent?.trim()).toBe('Custom');
		expect(badge?.classList.contains('dcg-game-card__badge--verbatim')).toBe(false);
	});

	it('keeps the description and meta rows when they are empty (rows are shared with the cards beside it)', () => {
		const { container } = poster();
		expect(container.querySelector('.dcg-game-card__description')).toBeTruthy();
		expect(container.querySelector('.dcg-game-card__meta')).toBeTruthy();
		expect(container.querySelector('.dcg-game-card__badge')).toBeNull();
	});

	it('hands the heading id to the actions, so a button can describe itself by the title', () => {
		const { container } = poster({ actions });
		const id = container.querySelector('h3')!.id;
		expect(id).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Play' }).getAttribute('aria-describedby')).toBe(id);
	});

	it('shows a remove button only with onremove, and calls it', async () => {
		const { container, unmount } = poster();
		expect(container.querySelector('.dcg-game-card__remove')).toBeNull();
		unmount();
		const onremove = vi.fn();
		poster({ onremove, removeLabel: 'Remove custom game' });
		await fireEvent.click(screen.getByRole('button', { name: 'Remove custom game' }));
		expect(onremove).toHaveBeenCalledOnce();
	});

	it('takes one of five frames by its index, in turn', () => {
		const frame = (index: number) => {
			const { container, unmount } = poster({ index });
			const cls = container.querySelector('.dcg-game-card__frame')!.className;
			unmount();
			return cls.match(/--(\d)/)?.[1];
		};
		expect([0, 1, 4, 5, 7].map(frame)).toEqual(['1', '2', '5', '1', '3']);
	});

	it('passes data-* attributes to the card', () => {
		const { container } = poster({ 'data-testid': 'game-card-future-lost' });
		expect(container.querySelector('article')?.getAttribute('data-testid')).toBe(
			'game-card-future-lost'
		);
	});
});

describe('GameCard entry', () => {
	const entry = (props: Record<string, unknown> = {}) =>
		render(GameCard, {
			variant: 'entry',
			title: 'Future Lost',
			status: 'Escaped',
			detail: '12 rounds · Oct 3',
			actionLabel: 'Read story',
			...props
		});

	it('is a list item holding one button with the title, status and detail', () => {
		const { container } = entry({ icon });
		expect(container.querySelector('li')).toBeTruthy();
		const open = container.querySelector('.dcg-game-card__open')!;
		expect(open.tagName).toBe('BUTTON');
		expect(open.textContent).toContain('Future Lost');
		expect(open.textContent).toContain('Escaped');
		expect(open.textContent).toContain('12 rounds · Oct 3');
		expect(container.querySelector('.dcg-game-card__icon')?.getAttribute('aria-hidden')).toBe(
			'true'
		);
	});

	it('hides the prompt from a screen reader: the card is already a button', () => {
		const { container } = entry();
		expect(container.querySelector('.dcg-game-card__prompt')?.getAttribute('aria-hidden')).toBe(
			'true'
		);
	});

	it('opens on a click', async () => {
		const onopen = vi.fn();
		entry({ onopen });
		await fireEvent.click(screen.getByRole('button', { name: /Future Lost/ }));
		expect(onopen).toHaveBeenCalledOnce();
	});

	it('takes the accent look for a good ending, and the danger look otherwise', () => {
		const { container, unmount } = entry();
		expect(container.querySelector('li')?.classList.contains('dcg-game-card--accent')).toBe(false);
		unmount();
		const accent = entry({ tone: 'accent' });
		expect(accent.container.querySelector('li')?.classList.contains('dcg-game-card--accent')).toBe(
			true
		);
	});

	it('is the focus host for its whole card (marks, never an outline)', () => {
		const { container } = entry({ menu: [{ label: 'Delete story…', onselect() {} }] });
		expect(container.querySelector('li')?.getAttribute('data-dc-focus')).toBe('within');
		expect(
			container.querySelector('.dcg-game-card__menu-button')?.hasAttribute('data-dc-focus')
		).toBe(true);
	});

	describe('overflow menu', () => {
		const menu = (onselect = vi.fn()) => [{ label: 'Delete story…', danger: true, onselect }];

		it('has none without items', () => {
			const { container } = entry();
			expect(container.querySelector('.dcg-game-card__menu')).toBeNull();
		});

		it('is named for the game, closed at first, and opens on a click', async () => {
			entry({ menu: menu() });
			const button = screen.getByRole('button', { name: 'More options for Future Lost' });
			expect(button.getAttribute('aria-expanded')).toBe('false');
			expect(screen.queryByRole('menu')).toBeNull();
			await fireEvent.click(button, { detail: 1 });
			expect(button.getAttribute('aria-expanded')).toBe('true');
			expect(screen.getByRole('menu')).toBeTruthy();
			expect(screen.getByRole('menuitem', { name: 'Delete story…' })).toBeTruthy();
		});

		it('takes a name of its own', () => {
			entry({ menu: menu(), menuLabel: 'Story actions' });
			expect(screen.getByRole('button', { name: 'Story actions' })).toBeTruthy();
		});

		it('runs the item and closes', async () => {
			const onselect = vi.fn();
			entry({ menu: menu(onselect) });
			await fireEvent.click(screen.getByRole('button', { name: /More options/ }), { detail: 1 });
			await fireEvent.click(screen.getByRole('menuitem', { name: 'Delete story…' }));
			expect(onselect).toHaveBeenCalledOnce();
			expect(screen.queryByRole('menu')).toBeNull();
		});

		it('closes on Escape and returns focus to the button', async () => {
			entry({ menu: menu() });
			const button = screen.getByRole('button', { name: /More options/ });
			await fireEvent.click(button, { detail: 1 });
			await fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
			expect(screen.queryByRole('menu')).toBeNull();
			expect(document.activeElement).toBe(button);
		});

		it('closes on a press outside it', async () => {
			entry({ menu: menu() });
			await fireEvent.click(screen.getByRole('button', { name: /More options/ }), { detail: 1 });
			await fireEvent.pointerDown(document.body);
			expect(screen.queryByRole('menu')).toBeNull();
		});
	});
});
