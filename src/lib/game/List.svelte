<!--
@component
List: the rows of a list, `ListRow`s, one under another, with a hairline between them. Put it
in a `flush` Panel, so its rows run to the panel's edges. Its width is its container's, so a row
follows the list's width, not the screen's.

`columns` sets the rows side by side where two fit: `field`, each as wide as a form's field (a
list you choose from), or `wide`, each as wide as a line of text (a list of characters). Then every row
keeps its hairline, the last one too.

`brief`: each row its title, meta and marks alone, its `line` not drawn: a narrow list beside an
open pane, which shows what the line would say. The line still describes its row to a screen
reader.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ListProps {
		/** The rows: ListRows */
		children: Snippet;
		/** Rows side by side where two fit: each a field wide, or a line of text wide */
		columns?: 'field' | 'wide';
		/** The list's name, where its panel does not name it */
		label?: string;
		/** Rows without their line (a narrow list beside the pane that shows it) */
		brief?: boolean;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { children, columns, label, brief = false, ...passthrough }: ListProps = $props();
</script>

<div {...passthrough} class="dcg-list" data-dc="list">
	<ul
		class={[
			'dcg-list__rows',
			columns === 'field' && 'dcg-list--columns',
			columns === 'wide' && 'dcg-list--columns-wide',
			brief && 'dcg-list--brief'
		]}
		aria-label={label}
	>
		{@render children()}
	</ul>
</div>

<style>
	.dcg-list {
		container-type: inline-size;
		min-inline-size: 0;
	}

	.dcg-list__rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* A brief list: its rows keep their title and meta, and draw no line */
	.dcg-list--brief :global(.dcg-row__line) {
		display: none;
	}

	/* Rows side by side where two fit */
	.dcg-list--columns,
	.dcg-list--columns-wide {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--dcg-field-min)), 1fr));
		column-gap: var(--dc-space-md);
	}

	.dcg-list--columns-wide {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--dc-measure)), 1fr));
	}

	/* Side by side, the last row's line is the end of its column, not of the list */
	.dcg-list--columns > :global(li:last-child > .dcg-row),
	.dcg-list--columns-wide > :global(li:last-child > .dcg-row) {
		border-block-end-width: var(--dc-hairline-width);
		border-block-end-style: solid;
		border-block-end-color: var(--dcg-line);
	}

	.dcg-list--columns > :global(li.dcg-list__item--acts:last-child),
	.dcg-list--columns-wide > :global(li.dcg-list__item--acts:last-child) {
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
	}

	.dcg-list--columns > :global(li.dcg-list__item--acts:last-child > .dcg-row),
	.dcg-list--columns-wide > :global(li.dcg-list__item--acts:last-child > .dcg-row) {
		border-block-end-width: 0;
	}

	.dcg-list--columns > :global(li:last-child > .dcg-row--locked),
	.dcg-list--columns-wide > :global(li:last-child > .dcg-row--locked) {
		border-block-end-style: dashed;
	}
</style>
