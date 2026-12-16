/**
 * The text of a table's header cells, as the name of its scroll box
 */
const columnsOf = (table: string) =>
	[...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)]
		.map((cell) => cell[1].replace(/<[^>]+>/g, '').trim())
		.filter(Boolean);

/**
 * Put each `<table>` of rendered HTML (Markdown's) in the box a `Reading` scrolls and makes a
 * keyboard stop: `<div data-dc-focus="scroll"><div data-dc-scroll role="region" aria-label>`,
 * named by the table's columns ("Table: Slot, Cost"). Text a site renders into `Reading` goes
 * through it; HTML you write yourself puts the box in by hand. Column names are not escaped:
 * pass HTML from a renderer that escapes its text.
 */
export function scrollTables(html: string): string {
	return html.replace(/<table[\s\S]*?<\/table>/g, (table) => {
		const columns = columnsOf(table);
		const name = columns.length ? `Table: ${columns.join(', ')}` : 'Table';
		return `<div data-dc-focus="scroll"><div data-dc-scroll role="region" aria-label="${name}">${table}</div></div>`;
	});
}
