<!--
@component
Fold: a part of a panel that opens and shuts (a list's filters, a group of rows). A
`details`, so it opens and shuts without scripts; its `summary` is a row, its `title` and
`meta` as a ListRow's, with a glyph at its end that says which way it is (a chevron to the
side, shut; down, open). `lead` is the game's glyph at its start.

`empty`: the row is an empty slot (a `Slot`'s dashed line and sunk well, `lead` in its number's
column): the slots the catalog has nothing for, folded into one ("8 slots with nothing in the
catalog", its `meta` which they are).

What it holds stands in the panel's padding (a form's fields, a few lines), or, `flush`, runs
to the panel's edges (rows, groups of rows: they need no padding of their own).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface FoldProps {
		/** The row's name: what opens */
		title: string;
		/** Facts, in a short line: "None in force", "Your specialty · 3 learned" */
		meta?: string;
		/** Open at first */
		open?: boolean;
		/** What it holds runs to the panel's edges: rows, or groups of rows */
		flush?: boolean;
		/** At the row's start: the game's glyph */
		lead?: Snippet;
		/** The row is an empty slot, in a body of Slots: the slots with nothing to choose */
		empty?: boolean;
		/** What it holds */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let {
		title,
		meta,
		open = false,
		flush = false,
		lead,
		empty = false,
		children,
		...passthrough
	}: FoldProps = $props();
</script>

<details {...passthrough} class={['dcg-fold', empty && 'dcg-fold--empty']} data-dc="fold" {open}>
	<summary class="dcg-fold__row" data-dc-focus>
		{#if lead}<span class="dcg-fold__lead">{@render lead()}</span>{/if}
		<span class="dcg-fold__text">
			<span class="dcg-fold__title">{title}</span>
			{#if meta}<span class="dcg-fold__meta">{meta}</span>{/if}
		</span>
		<span class="dcg-fold__trail" aria-hidden="true">
			<svg class="dcg-fold__when-shut" viewBox="0 0 24 24"><path d="M10 6l6 6-6 6" /></svg>
			<svg class="dcg-fold__when-open" viewBox="0 0 24 24"><path d="M6 10l6 6 6-6" /></svg>
		</span>
	</summary>
	<div class={['dcg-fold__body', flush && 'dcg-fold__body--flush']}>
		{@render children()}
	</div>
</details>

<style>
	.dcg-fold {
		container-type: inline-size;
		min-inline-size: 0;
	}

	/* The summary is a row: a ListRow's look, its focus marks inside it */
	.dcg-fold__row {
		--dc-focus-host-edge: calc(-1 * (var(--dc-focus-room) + var(--dc-focus-offset)));
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		column-gap: var(--dc-space-sm);
		min-block-size: var(--dcg-row-min-height);
		padding: var(--dc-space-sm) var(--dcg-row-padding-inline);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		box-sizing: border-box;
		color: var(--dc-text-body);
		list-style: none;
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	.dcg-fold__row::-webkit-details-marker {
		display: none;
	}

	.dcg-fold__row:has(> .dcg-fold__lead) {
		grid-template-columns: auto minmax(0, 1fr) auto;
	}

	.dcg-fold__lead {
		display: grid;
		place-items: center;
		min-inline-size: var(--dc-space-lg);
		color: var(--dc-text-muted);
	}

	.dcg-fold__text {
		display: flex;
		flex-direction: column;
		gap: var(--dc-hairline-width);
		min-inline-size: 0;
	}

	.dcg-fold__title {
		color: var(--dc-text-strong);
		font: var(--dcg-type-value);
		overflow-wrap: break-word;
	}

	.dcg-fold__meta {
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-type-mono-small-tracking);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-fold__trail {
		display: grid;
		color: var(--dc-text-muted);
	}

	.dcg-fold__trail > svg {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
	}

	/* An empty slot: a Slot's dashed line and well, the glyph in its number's column; in a body
	   of Slots it takes a whole line */
	.dcg-fold--empty {
		grid-column: 1 / -1;
	}

	.dcg-fold--empty .dcg-fold__row {
		min-block-size: var(--dcg-slot-min-height);
		padding-inline-start: 0;
		border: var(--dcg-slot-empty-line);
		background: var(--dcg-surface-well);
	}

	.dcg-fold--empty .dcg-fold__lead {
		align-self: stretch;
		inline-size: min(var(--dcg-slot-index-width), 18%);
		margin-block: calc(-1 * var(--dc-space-sm));
		border-inline-end: var(--dcg-slot-empty-line);
	}

	/* The glyph says which way it is */
	.dcg-fold:not([open]) .dcg-fold__when-open,
	.dcg-fold[open] .dcg-fold__when-shut {
		display: none;
	}

	@media (hover: hover) {
		.dcg-fold__row:hover {
			background: color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), transparent);
		}
	}

	/* What it holds: a form's fields or a few lines, in the panel's padding */
	.dcg-fold__body {
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-md);
		padding: var(--dcg-panel-padding);
	}

	.dcg-fold__body--flush {
		gap: 0;
		padding: 0;
	}

	.dcg-fold__body > :global(p) {
		margin: 0;
	}

	/* Large text on a phone: the glyph and the padding give their room to the words */
	@container (width < 15rem) {
		.dcg-fold__row {
			padding-inline: var(--dc-space-sm);
		}

		.dcg-fold__lead {
			display: none;
		}

		.dcg-fold__row:has(> .dcg-fold__lead) {
			grid-template-columns: minmax(0, 1fr) auto;
		}

		.dcg-fold__body:not(.dcg-fold__body--flush) {
			padding-inline: var(--dc-space-sm);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-fold__row {
			transition: none;
		}
	}
</style>
