<!--
@component
Table: the rows of a record kind in a real table, a column a fact, that stacks where it does not
fit: under 40rem of its own width each row stands as its name, then each cell with its column's
name before it.

The first column is the rows' names: a row's name (a link with `href`), or its cell for that
column. A cell is words, a link (a `QuietLink`), or a snippet (a chip, a time), given its row, so
one snippet draws a column's cell for every row (`{#snippet roles(row)}`). `selectable` gives
each row a checkbox named "Choose <name>" that posts `selectable` with the row's `value`; a row's
refusal (`refusals`, by the row's `value`) stands in a row of its own under it and describes its
checkbox. `plain`: a table with nothing to choose; a long value wraps. Rows are kept by their
`value` (or their place), so a chosen row stays chosen as the rows change. A row's `checked` is
what the server draws: a box ticked before the page's scripts run keeps its tick, and the person's
choice stands while the rows are the same; new rows (an answer's) or a changed `checked` set the
box to what the row says, so nothing need draw the table again.

`data-dc="table"` is on the frame round the table (the box the narrow place is measured on);
`data-*` and `aria-*` given to Table (`aria-labelledby`, a test id) go on the `table` itself.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** A column: its key in a row's `cells`, and its name in the head and on a stacked cell */
	export interface TableColumn {
		key: string;
		label: string;
	}

	/** A cell: words, a link, or a snippet (a chip, a time), which is given its row: one snippet
	 *  can draw every row's cell (a snippet that takes nothing is one too) */
	export type TableCell =
		string | number | { text: string; href: string } | Snippet<[row: TableRow]>;

	/** A row: its name (the first column, and its checkbox's name), its address, the value its
	 *  checkbox posts and whether it is chosen, and its cells by column key */
	export interface TableRow {
		name: string;
		href?: string;
		value?: string;
		checked?: boolean;
		cells?: Record<string, TableCell>;
	}

	export interface TableProps {
		/** The columns, the names' first */
		columns: TableColumn[];
		rows: TableRow[];
		/** The name a row's checkbox posts its `value` under: a checkbox a row */
		selectable?: string;
		/** Why a row was refused, by its `value`: a row of its own under it */
		refusals?: Record<string, string>;
		/** Nothing to choose: no checkbox column, and the rows keep their inset when stacked */
		plain?: boolean;
		/** The checkbox's name before a row's name, and the unseen name of its column */
		chooseLabel?: string;
		[key: `data-${string}`]: string | undefined;
		[key: `aria-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import { OctagonAlert } from '../icons/index.js';
	import type { Attachment } from 'svelte/attachments';
	import QuietLink from './QuietLink.svelte';

	let {
		columns,
		rows,
		selectable,
		refusals = {},
		plain = false,
		chooseLabel = 'Choose',
		...passthrough
	}: TableProps = $props();

	const id = $props.id();
	const choosing = $derived(!plain && selectable !== undefined);
	const first = $derived(columns[0]);
	const rest = $derived(columns.slice(1));
	const refusalOf = (row: TableRow) =>
		row.value === undefined ? undefined : refusals[row.value] || undefined;

	/* A row's box: what the server drew is its default (`defaultChecked`), so a tick made before
	   the scripts ran is kept as they draw the table. The box is written only when the caller
	   gives the row anew (an answer's rows) or changes its `checked`: it then says what the row
	   says. While the rows are the same, the person's choice stands */
	const drawn = new WeakMap<HTMLInputElement, { row: TableRow; checked: boolean }>();
	const follows =
		(row: TableRow, checked: boolean): Attachment<HTMLInputElement> =>
		(input) => {
			const before = drawn.get(input);
			if (before && (before.row !== row || before.checked !== checked)) input.checked = checked;
			drawn.set(input, { row, checked });
		};
</script>

{#snippet cell(value: TableCell, row: TableRow)}
	{#if typeof value === 'function'}
		{@render value(row)}
	{:else if typeof value === 'object'}
		<QuietLink href={value.href}>{value.text}</QuietLink>
	{:else}
		<span class="dcg-ledger__words">{value}</span>
	{/if}
{/snippet}

<div class="dcg-ledger-frame" data-dc="table">
	<!-- The roles are named again: a browser drops them where a narrow place stacks the rows -->
	<!-- svelte-ignore a11y_no_redundant_roles -->
	<table
		{...passthrough}
		class={['dcg-ledger', plain && 'dcg-ledger--plain']}
		role="table"
		style:--_cells={columns.length}
	>
		<!-- svelte-ignore a11y_no_redundant_roles -->
		<thead role="rowgroup">
			<!-- svelte-ignore a11y_no_redundant_roles -->
			<tr role="row">
				{#if choosing}
					<th scope="col" role="columnheader">
						<span class="dcg-ledger__unseen">{chooseLabel}</span>
					</th>
				{/if}
				{#each columns as column (column.key)}
					<th scope="col" role="columnheader">{column.label}</th>
				{/each}
			</tr>
		</thead>
		<!-- svelte-ignore a11y_no_redundant_roles -->
		<tbody role="rowgroup">
			{#each rows as row, i (row.value ?? `#${i}`)}
				{@const refusal = refusalOf(row)}
				<!-- svelte-ignore a11y_no_redundant_roles -->
				<tr role="row">
					{#if choosing}
						<td class="dcg-ledger__pick" role="cell">
							<label class="dcg-check" data-dc-focus="within">
								<input
									type="checkbox"
									name={selectable}
									value={row.value}
									defaultChecked={row.checked}
									{@attach follows(row, row.checked ?? false)}
									aria-label="{chooseLabel} {row.name}"
									aria-describedby={refusal ? `${id}-says-${i}` : undefined}
								/>
								<i aria-hidden="true"></i>
							</label>
						</td>
					{/if}
					<th scope="row" class="dcg-ledger__name" role="rowheader">
						<!-- The caller's href is used as given: library code cannot call resolve() -->
						<!-- eslint-disable svelte/no-navigation-without-resolve -->
						{#if row.href}
							<a href={row.href} data-dc-focus>{row.name}</a>
						{:else if first && row.cells?.[first.key] !== undefined}
							{@render cell(row.cells[first.key], row)}
						{:else}
							<span class="dcg-ledger__words">{row.name}</span>
						{/if}
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					</th>
					{#each rest as column (column.key)}
						{@const value = row.cells?.[column.key]}
						<td
							data-key={column.label}
							data-empty={value === undefined || value === '' ? '' : undefined}
							role="cell"
						>
							{#if value !== undefined}{@render cell(value, row)}{/if}
						</td>
					{/each}
				</tr>
				{#if refusal}
					<!-- svelte-ignore a11y_no_redundant_roles -->
					<tr class="dcg-ledger__says" role="row" data-dc-hang>
						{#if choosing}<td role="cell"></td>{/if}
						<td class="dcg-ledger__refusal" role="cell" colspan={columns.length} id="{id}-says-{i}">
							<span>
								<OctagonAlert class="dcg-ledger__mark" data-dc-mark="tone" />
								{refusal}
							</span>
						</td>
					</tr>
				{/if}
			{/each}
		</tbody>
	</table>
</div>

<style>
	.dcg-ledger-frame {
		container-type: inline-size;
	}

	/* --_cells, the row's cells (its name and its columns), set on the table: a stacked row's box
	   stands beside them all */
	.dcg-ledger {
		--_cells: 1;

		inline-size: 100%;
		border-collapse: collapse;
		font: var(--dc-type-small);
	}

	.dcg-ledger thead th {
		padding: var(--dc-space-sm) var(--dcg-row-padding-inline);
		border-block-end: var(--dc-hairline-width) solid var(--dc-border-strong);
		background: var(--dcg-surface-panel-raised);
		color: var(--dc-text-muted);
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-align: start;
		text-transform: var(--dc-type-label-case);
	}

	.dcg-ledger tbody td,
	.dcg-ledger tbody th {
		block-size: var(--dcg-row-min-height-dense);
		padding: var(--dc-space-xs) var(--dcg-row-padding-inline);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		color: var(--dc-text-body);
		text-align: start;
		vertical-align: middle;
	}

	.dcg-ledger tbody tr {
		position: relative;
		/* A ticked row takes its tint over the state's duration */
		transition: background-color var(--dc-dur-state) ease-out;
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-ledger tbody tr {
			transition: none;
		}
	}

	.dcg-ledger tbody .dcg-ledger__name {
		color: var(--dc-text-strong);
		font: var(--dcg-type-value);
	}

	/* The name is the row's link: a whole target high and wide, however short its words (they
	   stay at its start), in the table and in a stacked row */
	.dcg-ledger__name a {
		display: inline-grid;
		grid-template-columns: minmax(0, max-content);
		align-items: center;
		min-block-size: var(--dc-target-min);
		min-inline-size: var(--dc-target-min);
		color: inherit;
		text-underline-offset: var(--dc-link-underline-offset);
	}

	/* A word no line of the table can hold breaks. An auto table's column is never narrower than
	   its longest word, so the words of a cell, a name's link and a cell's link are never wider
	   than --_most of the table's place: a word shorter than that is drawn as it was */
	.dcg-ledger {
		--_most: 40cqi;
	}

	.dcg-ledger__words {
		display: inline-block;
	}

	.dcg-ledger__words,
	.dcg-ledger__name a,
	.dcg-ledger td > :global([data-dc='quiet-link']) {
		--dcg-quiet-link-words-min: 0;

		max-inline-size: var(--_most);
		overflow-wrap: break-word;
	}

	.dcg-ledger__pick {
		inline-size: var(--dc-target-min);
	}

	.dcg-ledger__unseen {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* A refusal, in a row of its own under the row's cells: the two read as one row */
	.dcg-ledger tbody td.dcg-ledger__refusal {
		block-size: auto;
		padding-block: 0 var(--dc-space-sm);
		color: var(--dc-danger);
	}

	.dcg-ledger tbody tr:has(+ .dcg-ledger__says) > :is(td, th) {
		border-block-end: 0;
	}

	.dcg-ledger__refusal :global(.dcg-ledger__mark) {
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		vertical-align: text-bottom;
		stroke-width: var(--dcg-chip-mark-stroke);
	}

	/* The box's target, its square at the target's start: the square stands on the inset (S2) */
	.dcg-check {
		display: grid;
		align-items: center;
		justify-items: start;
		inline-size: var(--dc-target-min);
		block-size: var(--dc-target-min);
		cursor: pointer;
	}

	.dcg-check > input {
		position: absolute;
		inline-size: var(--dc-target-min);
		block-size: var(--dc-target-min);
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	/* The mark is drawn over the box, which takes the pointer itself */
	.dcg-check > i {
		position: relative;
		pointer-events: none;
		box-sizing: border-box;
		inline-size: var(--dc-pick-mark-size);
		block-size: var(--dc-pick-mark-size);
		border-width: var(--dc-pick-mark-border);
		border-style: solid;
		border-color: var(--dc-border-strong);
		color: var(--dc-text-strong);
	}

	.dcg-check > input:checked + i {
		border-color: var(--dc-text-strong);
	}

	.dcg-check > input:checked + i::before {
		position: absolute;
		inset: 0;
		background: currentColor;
		clip-path: var(--dc-pick-check-shape);
		content: '';
	}

	.dcg-ledger tbody tr:has(:checked),
	.dcg-ledger tbody tr:has(:checked) + .dcg-ledger__says {
		background: color-mix(in srgb, var(--dc-accent-alt) var(--dc-pick-tint), transparent);
	}

	/* A chosen row's edge, as a chosen list row's, down the row and its refusal. In the table it
	   is drawn by the row's first cell (a row's own pseudo-element would be a cell of its own) */
	.dcg-ledger tbody tr > :first-child {
		position: relative;
	}

	.dcg-ledger tbody tr:has(:checked) > :first-child::before,
	.dcg-ledger tbody tr:has(:checked) + .dcg-ledger__says > :first-child::before {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		inline-size: var(--dc-pick-edge);
		background: var(--dc-rule-accent);
		content: '';
	}

	/* A narrow place: each row is stacked, its name first and its cells as keys and values */
	@container (width < 40rem) {
		.dcg-ledger thead {
			display: block;
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		.dcg-ledger,
		.dcg-ledger tbody {
			display: block;
		}

		.dcg-ledger tbody tr {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			column-gap: var(--dc-space-sm);
			padding-block: var(--dc-space-sm);
			padding-inline: var(--dcg-row-padding-inline);
			border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		}

		.dcg-ledger tbody td,
		.dcg-ledger tbody th {
			display: flex;
			flex-wrap: wrap;
			grid-column: 2;
			gap: var(--dc-space-xs) var(--dc-space-sm);
			align-items: baseline;
			min-inline-size: 0;
			block-size: auto;
			padding: 0;
			border: 0;
			overflow-wrap: break-word;
		}

		/* A cell with nothing in it has no line of a stacked row: its key alone says nothing */
		.dcg-ledger tbody td[data-empty] {
			display: none;
		}

		/* No checkbox column: the cells take the row's one column, on the inset */
		.dcg-ledger--plain tbody tr {
			grid-template-columns: minmax(0, 1fr);
		}

		.dcg-ledger--plain tbody :is(td, th) {
			grid-column: 1;
		}

		/* A stacked row is a grid: the row draws its edge itself, its first cell none */
		.dcg-ledger tbody tr:has(:checked) > :first-child::before,
		.dcg-ledger tbody tr:has(:checked) + .dcg-ledger__says > :first-child::before {
			content: none;
		}

		.dcg-ledger tbody tr:has(:checked)::before,
		.dcg-ledger tbody tr:has(:checked) + .dcg-ledger__says::before {
			position: absolute;
			inset-block: 0;
			inset-inline-start: 0;
			inline-size: var(--dc-pick-edge);
			background: var(--dc-rule-accent);
			content: '';
		}

		/* A refusal's row is the end of the row over it */
		.dcg-ledger tbody tr:has(+ .dcg-ledger__says) {
			padding-block-end: 0;
			border-block-end: 0;
		}

		.dcg-ledger tbody tr.dcg-ledger__says {
			padding-block-start: 0;
			padding-inline-start: calc(
				var(--dcg-row-padding-inline) + var(--dc-target-min) + var(--dc-space-sm)
			);
		}

		.dcg-ledger__says > td:empty {
			display: none;
		}

		.dcg-ledger td[data-key]::before {
			color: var(--dc-text-muted);
			font: var(--dc-type-label);
			letter-spacing: var(--dcg-tracking-caps);
			text-transform: var(--dc-type-label-case);
			content: attr(data-key) / '';
		}

		.dcg-ledger tbody td.dcg-ledger__pick {
			grid-row: 1 / span var(--_cells);
			grid-column: 1;
			align-self: start;
		}

		/* A name that is a link keeps its target's height; words alone take their line */
		.dcg-ledger tbody .dcg-ledger__name:has(> a) {
			align-items: center;
			min-block-size: var(--dc-target-min);
		}

		/* A cell's link keeps its whole target without making its line taller: the target
		   reaches over the space round the line */
		.dcg-ledger td > :global([data-dc='quiet-link']) {
			margin-block: calc((1lh - var(--dc-target-min)) / 2);
		}

		/* Two link cells one under the other: the second keeps its line apart, so that each link
		   has its whole target to itself */
		.dcg-ledger
			td:has(> :global([data-dc='quiet-link']))
			+ td:has(> :global([data-dc='quiet-link'])) {
			padding-block-start: calc(var(--dc-target-min) - 1lh);
		}

		/* A word no line can hold breaks: what a cell holds may be narrower than its longest
		   word (a link keeps its own target's width), and so may a name's link, whose words
		   stand in a track that may shrink */
		:where(.dcg-ledger tbody td, .dcg-ledger tbody th) > :global(*) {
			--dcg-quiet-link-words-min: 0;

			min-inline-size: 0;
		}

		/* A stacked row's cell has its own width: no part of it is held to the table's */
		.dcg-ledger {
			--_most: none;
		}
	}

	/* A narrower place: the box stands on a line of its own over the name */
	@container (width < 20rem) {
		.dcg-ledger tbody tr {
			grid-template-columns: minmax(0, 1fr);
		}

		.dcg-ledger tbody :is(td, th),
		.dcg-ledger tbody td.dcg-ledger__pick {
			grid-row: auto;
			grid-column: 1;
		}

		.dcg-ledger tbody tr.dcg-ledger__says {
			padding-inline-start: var(--dcg-row-padding-inline);
		}
	}

	/* Where the visitor's own colours replace the game's, a ticked box and its row still say so */
	@media (forced-colors: active) {
		.dcg-check > i {
			forced-color-adjust: none;
			border-color: var(--dc-control-forced-line);
			color: var(--dc-control-forced-line);
		}

		.dcg-check > input:checked + i {
			border-color: var(--dc-control-forced-line);
		}

		.dcg-check > input:checked + i::before {
			background: var(--dc-control-forced-line);
		}

		.dcg-ledger tbody tr:has(:checked) {
			outline: var(--dc-focus-width) solid var(--dc-control-forced-on);
			outline-offset: calc(-1 * var(--dc-focus-width));
		}

		/* The chosen row's edge, and its refusal's, in the highlight */
		.dcg-ledger tbody tr:has(:checked) > :first-child::before,
		.dcg-ledger tbody tr:has(:checked) + .dcg-ledger__says > :first-child::before,
		.dcg-ledger tbody tr:has(:checked)::before,
		.dcg-ledger tbody tr:has(:checked) + .dcg-ledger__says::before {
			forced-color-adjust: none;
			background: var(--dc-control-forced-on);
		}
	}
</style>
