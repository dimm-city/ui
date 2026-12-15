import { beforeAll, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Reading from './Reading.svelte';

const text = (html: string) => createRawSnippet(() => ({ render: () => html }));

const wideTable = `<div><p>Opening.</p><div data-dc-focus="scroll"><div data-dc-scroll role="region" aria-label="Table: Slot, Aug" data-wide><table><tr><th>Slot</th><th>Aug</th></tr></table></div></div><pre>short</pre></div>`;

// The test's document draws nothing: a box marked data-wide holds more than it shows, and the
// observer reports each box once, as a browser does when it starts to observe it
beforeAll(() => {
	Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
		configurable: true,
		get(this: HTMLElement) {
			return this.hasAttribute('data-wide') ? 400 : 100;
		}
	});
	Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
		configurable: true,
		get: () => 100
	});
	globalThis.ResizeObserver ??= class {
		constructor(private report: ResizeObserverCallback) {}
		observe(target: Element) {
			this.report([{ target } as ResizeObserverEntry], this as unknown as ResizeObserver);
		}
		unobserve() {}
		disconnect() {}
	};
});

describe('Reading', () => {
	it('draws its children in one block', () => {
		const { container } = render(Reading, { children: text('<p>The Burrows run deep.</p>') });
		const reading = container.querySelector('[data-dc="reading"]');
		expect(reading?.classList).toContain('dcg-reading');
		expect(reading?.textContent).toBe('The Burrows run deep.');
	});

	it('makes a box a keyboard stop while it has something to scroll, and only then', async () => {
		render(Reading, { children: text(wideTable) });
		const box = screen.getByRole('region', { name: 'Table: Slot, Aug' });
		await expect.poll(() => box.getAttribute('tabindex')).toBe('0');
		// The code block is as wide as what it holds: nothing to scroll, no stop
		expect(document.querySelector('pre')?.hasAttribute('tabindex')).toBe(false);
	});

	it('follows the boxes as the text changes, a bare table among them', async () => {
		const { container } = render(Reading, { children: text('<div><p>Opening.</p></div>') });
		const reading = container.querySelector('[data-dc="reading"]')!.firstElementChild!;
		reading.insertAdjacentHTML('beforeend', '<pre data-wide>wide</pre>');
		await expect.poll(() => reading.querySelector('pre')?.getAttribute('tabindex')).toBe('0');
		reading.querySelector('pre')?.remove();
		const table = document.createElement('table');
		table.setAttribute('data-wide', '');
		container.querySelector('[data-dc="reading"]')!.append(table);
		await expect.poll(() => table.getAttribute('tabindex')).toBe('0');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Reading, {
			children: text('<p>A</p>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const reading = container.querySelector('[data-dc="reading"]');
		expect(reading?.getAttribute('data-testid')).toBe('mine');
		expect(reading?.className).not.toContain('theirs');
	});
});
