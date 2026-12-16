import { describe, expect, it, vi } from 'vitest';
import { keptChoice } from './kept-choice.js';

/** A select as a server draws it: `drawn` marked chosen, then the person's `now` */
function select(drawn: string | undefined, now: string) {
	const el = document.createElement('select');
	for (const value of ['', 'lens', 'night']) {
		const option = document.createElement('option');
		option.value = value;
		option.defaultSelected = value === drawn;
		el.append(option);
	}
	el.value = now;
	return el;
}

describe('keptChoice', () => {
	it("gives a choice made before the scripts ran to take, where it is not the server's", () => {
		const take = vi.fn();
		keptChoice(() => 'lens', take)(select('lens', 'night'));
		expect(take).toHaveBeenCalledWith('night');
	});

	it("does nothing where the select says the server's choice", () => {
		const take = vi.fn();
		keptChoice(() => 'lens', take)(select('lens', 'lens'));
		expect(take).not.toHaveBeenCalled();
	});

	it('does nothing where no server drew the select', () => {
		const take = vi.fn();
		keptChoice(() => 'lens', take)(select(undefined, 'night'));
		expect(take).not.toHaveBeenCalled();
	});
});
