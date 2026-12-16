<script lang="ts">
	/**
	 * Facts: the game's facts, in the one layout the site shows them in. The sentence that
	 * states them comes first, then each fact as a term and its value.
	 */
	export interface FactsProps {
		/** The facts, in the order shown. Each term is shown once. */
		items: { term: string; value: string }[];
		/** The sentence that states the facts */
		summary?: string;
		/** `row`: the facts side by side in one strip (the five outcomes of the d20) */
		layout?: 'list' | 'row';
	}

	let { items, summary, layout = 'list' }: FactsProps = $props();
</script>

<div
	class={['facts', { paired: summary && items.length > 0, row: layout === 'row' }]}
	data-dc="facts"
>
	{#if summary}
		<p class="summary"><span class="summary-text">{summary}</span></p>
	{/if}
	<!-- The sentence alone (no items) draws no empty list -->
	{#if items.length > 0}
		<dl class="list">
			{#each items as item (item.term)}
				<div class="fact">
					<dt class="term" data-dc="label">{item.term}</dt>
					<dd class="value">{item.value}</dd>
				</div>
			{/each}
		</dl>
	{/if}
</div>

<style>
	/* The layout follows the block's own width, not the screen's */
	.facts {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-auto-columns: minmax(0, 1fr);
		gap: var(--dc-space-lg) var(--dc-space-2xl);
		align-items: start;
	}

	/* The sentence is as wide as a column of body text, counted in the body type, though it is
	   set in the larger type of an introduction */
	.summary {
		max-width: var(--dc-measure);
		margin: 0;
		font: var(--dc-type-body);
		color: var(--dc-text-body);
	}

	.summary-text {
		font: var(--dc-type-lead);
	}

	/* One fact is one line: its term, then its value. The terms of a column are as wide as the
	   longest of them, so the values start on one edge. */
	.list {
		display: grid;
		grid-template-columns: fit-content(40%) minmax(0, 1fr);
		column-gap: var(--dc-space-lg);
		margin: 0;
		padding: 0;
	}

	.fact {
		display: grid;
		grid-template-columns: subgrid;
		grid-column: span 2;
		align-items: baseline;
		padding-block: var(--dc-space-md);
		border-top: 1px solid var(--dc-border);
	}

	/* The list ends on its last line: the space under it is its container's (a card's padding) */
	.facts:not(.row) .fact:last-child {
		padding-block-end: 0;
	}

	.term {
		margin: 0;
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-text-label);
	}

	.value {
		margin: 0;
		font: var(--dc-type-body);
		color: var(--dc-text-body);
		overflow-wrap: break-word;
	}

	/* Too narrow for a term and its value side by side (a phone with the text set large): the
	   term stands over its value, and nothing is cut off */
	@container (width < 13rem) {
		.fact {
			display: block;
		}
	}

	/* Two facts to a line. An odd one out, the last, takes its line. */
	@container (width >= 40rem) {
		.facts:not(.paired, .row) > .list {
			grid-template-columns: fit-content(20%) minmax(0, 1fr) fit-content(20%) minmax(0, 1fr);
		}

		.facts:not(.paired, .row) .fact:nth-child(even) {
			margin-inline-start: var(--dc-space-lg);
		}

		.facts:not(.paired, .row) .fact:last-child:nth-child(odd) {
			grid-column: 1 / -1;
		}

		.facts:not(.paired, .row) .fact:nth-last-child(2):nth-child(odd) {
			padding-block-end: 0;
		}
	}

	@container (40rem <= width < 64rem) {
		.paired > .list {
			grid-template-columns: fit-content(20%) minmax(0, 1fr) fit-content(20%) minmax(0, 1fr);
		}

		.paired .fact:nth-child(even) {
			margin-inline-start: var(--dc-space-lg);
		}

		.paired .fact:last-child:nth-child(odd) {
			grid-column: 1 / -1;
		}

		.paired .fact:nth-last-child(2):nth-child(odd) {
			padding-block-end: 0;
		}
	}

	/* A strip: the facts side by side, each its term over its value. Where five do not fit on
	   one line (a phone) they stay a list, one fact to a line, and never wrap into two rows. */
	.row > .list {
		border-bottom: 1px solid var(--dc-border);
	}

	@container (width >= 35rem) {
		.row > .list {
			grid-template-columns: repeat(auto-fit, minmax(var(--dc-facts-cell-min), 1fr));
			column-gap: 0;
		}

		.row .fact {
			display: flex;
			flex-direction: column;
			grid-column: auto;
			gap: var(--dc-space-xs);
			align-items: center;
			margin-inline-start: 0;
			text-align: center;
		}
	}

	/* A wide block with the sentence: the sentence on the left, the facts beside it, the first
	   fact level with the sentence's first line */
	@container (width >= 64rem) {
		.paired > .list {
			grid-row: 1;
			grid-column: 2;
		}

		.paired .fact:first-child {
			padding-top: 0;
			border-top: 0;
		}
	}
</style>
