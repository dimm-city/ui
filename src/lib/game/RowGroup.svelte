<!--
@component
RowGroup: rows that are one group under a head with their count (a chain's five Links). The head
is the group's name in the tab face on the panel's band, and its count at the end (`count`: a
`Pips` with its words, or the words alone).

Rows you choose are one `fieldset`, its `legend` the head, so a screen reader hears the group's
name and count before each row. Read only (`level`), the head is a heading of that level over a
plain group of rows that open or stand still. Its rows are `ListRow`s, in a `List`.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface RowGroupProps {
		/** The group's name */
		title: string;
		/** At the head's end: the group's count, a Pips with its words, or words */
		count?: Snippet;
		/** Read only: the head is a heading of this level, not a fieldset's legend */
		level?: 2 | 3 | 4 | 5 | 6;
		/** The rows: ListRows */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import List from './List.svelte';

	let { title, count, level, children, ...passthrough }: RowGroupProps = $props();
</script>

{#snippet head()}
	<span class="dcg-rowgroup__name">{title}</span>
	{#if count}<span class="dcg-rowgroup__count">{@render count()}</span>{/if}
{/snippet}

{#if level}
	<div {...passthrough} class="dcg-rowgroup" data-dc="row-group">
		<svelte:element this={`h${level}`} class="dcg-rowgroup__head">{@render head()}</svelte:element>
		<List>{@render children()}</List>
	</div>
{:else}
	<fieldset {...passthrough} class="dcg-rowgroup" data-dc="row-group">
		<legend class="dcg-rowgroup__legend">
			<span class="dcg-rowgroup__head">{@render head()}</span>
		</legend>
		<List>{@render children()}</List>
	</fieldset>
{/if}

<style>
	.dcg-rowgroup {
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.dcg-rowgroup__legend {
		/* A legend is as wide as its words unless told: the head is the band's whole width */
		inline-size: 100%;
		padding: 0;
	}

	/* The head on the panel's band: a heading has no margin of the browser's */
	.dcg-rowgroup__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--dc-space-xs) var(--dc-space-md);
		min-block-size: var(--dc-target-min);
		margin: 0;
		padding: var(--dc-space-xs) var(--dcg-row-padding-inline);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		box-sizing: border-box;
		background: var(--dcg-surface-panel-raised);
		color: var(--dc-text-strong);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-type-tab-tracking);
		text-transform: uppercase;
	}

	.dcg-rowgroup__name {
		min-inline-size: 0;
		overflow-wrap: break-word;
	}

	/* The count's words in the mono face, beside its pips */
	.dcg-rowgroup__count {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		max-inline-size: 100%;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-type-mono-small-tracking);
		font-variant-numeric: tabular-nums;
	}
</style>
