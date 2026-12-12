import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import GameLayout from './GameLayout.svelte';

const game = createRawSnippet(() => ({ render: () => '<p>The game</p>' }));
const overflow = () => document.documentElement.style.overflow;

describe('GameLayout', () => {
	it('stops the document scrolling while it is in the page, and gives it back when it leaves', () => {
		document.documentElement.style.overflow = 'clip';
		const { unmount, container } = render(GameLayout, { children: game });
		expect(container.textContent).toContain('The game');
		expect(overflow()).toBe('hidden');
		unmount();
		expect(overflow()).toBe('clip');
		document.documentElement.style.overflow = '';
	});

	it('two layouts share the lock: it goes when the last leaves', () => {
		const first = render(GameLayout, { children: game });
		const second = render(GameLayout, { children: game });
		first.unmount();
		expect(overflow()).toBe('hidden');
		second.unmount();
		expect(overflow()).toBe('');
	});
});
