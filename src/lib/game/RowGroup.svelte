<!--
@component
RowGroup: rows that are one group under a head with their count (a chain's five Links). The head
is the group's name in the tab face on the panel's band, and its count at the end (`count`: a
`Pips` with its words, or the words alone). A `kicker` stands over the name, on a line of its own
in the mono face, as `Name`'s does: whose the group is ("Wirephreak" over a chain's name).

Rows you choose are one `fieldset`, its `legend` the head, so a screen reader hears the group's
name and count before each row. Read only (`level`), the head is a heading of that level over a
plain group of rows that open or stand still. Its rows are `ListRow`s, in a `List`.

`action` (with `level`): what is done to the whole group, a link or a button, at the band's end
beside the heading and never inside it, in the text face as written
(`data-dc="row-group-action"`).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface RowGroupProps {
		/** The group's name */
		title: string;
		/** Over the name, on a line of its own: whose the group is ("Wirephreak") */
		kicker?: string;
		/** At the head's end: the group's count, a Pips with its words, or words */
		count?: Snippet;
		/** Read only: the head is a heading of this level, not a fieldset's legend */
		level?: 2 | 3 | 4 | 5 | 6;
		/** With `level`: what is done to the whole group, at the band's end beside the heading */
		action?: Snippet;
		/** The rows: ListRows */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import List from './List.svelte';

	let { title, kicker, count, level, action, children, ...passthrough }: RowGroupProps = $props();
</script>

{#snippet head()}
	<span class="dcg-rowgroup__name">
		{#if kicker}<span class="dcg-rowgroup__kicker">{kicker}</span>{/if}{kicker
			? ` ${title}`
			: title}
	</span>
	{#if count}<span class="dcg-rowgroup__count">{@render count()}</span>{/if}
{/snippet}

{#if level}
	<div {...passthrough} class="dcg-rowgroup" data-dc="row-group">
		{#if action}
			<div class="dcg-rowgroup__band">
				<svelte:element this={`h${level}`} class="dcg-rowgroup__head">
					{@render head()}
				</svelte:element>
				<span class="dcg-rowgroup__action" data-dc="row-group-action">{@render action()}</span>
			</div>
		{:else}
			<svelte:element this={`h${level}`} class="dcg-rowgroup__head">
				{@render head()}
			</svelte:element>
		{/if}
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
		/* In a specialty's scope the head takes its band; with none, the panel's */
		background: var(--dcg-spec-band, var(--dcg-surface-panel-raised));
		color: var(--dcg-spec-on-band, var(--dc-text-strong));
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
	}

	/* A band with an action: the heading takes the room, the action stands at the band's end, in
	   the text face as written */
	.dcg-rowgroup__band {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--dc-space-md);
		padding-inline-end: var(--dcg-row-padding-inline);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		background: var(--dcg-spec-band, var(--dcg-surface-panel-raised));
	}

	.dcg-rowgroup__band > .dcg-rowgroup__head {
		flex: 1 1 auto;
		min-inline-size: 0;
		border-block-end: 0;
		background: none;
	}

	.dcg-rowgroup__action {
		font: var(--dc-type-small);
	}

	.dcg-rowgroup__name {
		min-inline-size: 0;
		overflow-wrap: break-word;
	}

	/* The kicker's own line over the name: the space after it, which a screen reader needs, is
	   not drawn */
	.dcg-rowgroup__kicker {
		display: block;
		color: var(--dcg-spec-on-band, var(--dc-text-muted));
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
	}

	/* The count's words in the mono face, beside its pips */
	.dcg-rowgroup__count {
		/* Only pips in this count stand on the specialty band. */
		--dcg-pip-on-band: var(--dcg-spec-on-band);
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		max-inline-size: 100%;
		color: var(--dcg-spec-on-band, var(--dc-text-muted));
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		font-variant-numeric: tabular-nums;
	}
</style>
