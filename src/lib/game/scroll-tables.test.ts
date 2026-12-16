import { describe, expect, it } from 'vitest';
import { scrollTables } from './scroll-tables.js';

describe('scrollTables', () => {
	it('puts a table in the scroll box, named by its columns', () => {
		const table = '<table><thead><tr><th>Slot</th><th><em>Cost</em></th></tr></thead></table>';
		expect(scrollTables(`<p>Text</p>${table}`)).toBe(
			'<p>Text</p><div data-dc-focus="scroll"><div data-dc-scroll role="region" aria-label="Table: Slot, Cost">' +
				table +
				'</div></div>'
		);
	});

	it('names a table with no header cells "Table", and boxes each table', () => {
		const out = scrollTables(
			'<table><tr><td>1</td></tr></table><table><tr><td>2</td></tr></table>'
		);
		expect(out.match(/aria-label="Table"/g)?.length).toBe(2);
	});

	it('leaves text with no table as it is', () => {
		expect(scrollTables('<p>None.</p>')).toBe('<p>None.</p>');
	});
});
