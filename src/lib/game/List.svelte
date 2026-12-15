<!--
@component
List: the rows of a list, `ListRow`s, one under another, with a hairline between them. Put it
in a `flush` Panel, so its rows run to the panel's edges.

With a `legend` it is a group of rows that are one choice (a chain's five Links): a fieldset
whose legend is its name in the tab face on the panel's band, with its `count` at the end (a
text, or a snippet the game draws: the words and their pips). Its width is its container's, so a
row follows the list's width, not the screen's.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ListProps {
		/** The rows: ListRows */
		children: Snippet;
		/** The group's name: the list is then a fieldset of rows that are one choice */
		legend?: string;
		/** The group's count, at the legend's end: a text, or a snippet the game draws */
		count?: string | Snippet;
		/** The list's name, where it is no group and its panel does not name it */
		label?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { children, legend, count, label, ...passthrough }: ListProps = $props();
</script>

{#snippet rows()}
	<ul class="dcg-list__rows" aria-label={label}>{@render children()}</ul>
{/snippet}

{#if legend}
	<fieldset {...passthrough} class="dcg-list dcg-list--group" data-dc="list">
		<legend class="dcg-list__legend">
			<span class="dcg-list__head">
				{legend}
				{#if typeof count === 'function'}
					<span class="dcg-list__count">{@render count()}</span>
				{:else if count}
					<span class="dcg-list__count">{count}</span>
				{/if}
			</span>
		</legend>
		{@render rows()}
	</fieldset>
{:else}
	<div {...passthrough} class="dcg-list" data-dc="list">{@render rows()}</div>
{/if}

<style>
	.dcg-list {
		container-type: inline-size;
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.dcg-list__rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.dcg-list__legend {
		inline-size: 100%;
		padding: 0;
	}

	.dcg-list__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--dc-space-xs) var(--dc-space-md);
		min-block-size: var(--dc-target-min);
		box-sizing: border-box;
		padding: var(--dc-space-xs) var(--dcg-row-padding-inline);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		background: var(--dcg-surface-panel-raised);
		color: var(--dc-text-strong);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-type-tab-tracking);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	/* The words say the number; the game's pips draw it */
	.dcg-list__count {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		max-inline-size: 100%;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-type-mono-small-tracking);
		text-transform: uppercase;
		font-variant-numeric: tabular-nums;
	}
</style>
