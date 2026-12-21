<!--
@component
Plate: the head of a record's screen (a character's): its picture, its name (the screen's
heading, a `Name` of `level`, 1 by default, with its `kicker`: whose it is), one `line` of
facts, its `chips`, and its `actions`. The picture is a `Portrait` at the plate's size, the
citizen glyph where there is none.

`panel`: the plate is its own `Panel` (lit, unless `lit={false}`), one region named by its name heading, with no other
title drawn or heard; `children` follow the plate inside it (its quiet links). The caller writes
no title and no copy of the name. Without it the plate is a block for a panel the caller draws:
`id` is then the name heading's, which that `Panel` takes as its `labelledby`, and is named by
the plate's own heading, the name written once.

`operator`: words that stand in the chips' place for a reader who is not the owner but sees it
as one (an operator: "Seen as an operator"), so the plate never says "Yours" to them.

The actions are buttons in one line; where the plate is narrower than that line, the primary (a filled button) takes
a line and the others share the next; with none, two share one line, each button giving its padding to its word, and in a
narrower plate each takes a line. Under 18rem the picture stands over the words.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { ChipProps } from './Chip.svelte';

	export interface PlatePicture {
		/** The picture's address */
		src: string;
		/** What it shows: its owner's description */
		alt: string;
	}

	export interface PlateProps {
		/** The name, as it was typed: the screen's heading */
		name: string;
		/** The name heading's id: a `Panel` round the plate is named by it (`labelledby`), so
		 *  the name is written once */
		id?: string;
		/** The heading's level; 1 by default */
		level?: 1 | 2 | 3 | 4;
		/** The picture; none draws the citizen glyph */
		picture?: PlatePicture;
		/** Over the name, inside its heading: whose it is ("Rook Mallow's character") */
		kicker?: string;
		/** One line of facts: "Sporos · Wirephreak" */
		line?: string;
		/** Its states: Yours, Shared */
		chips?: ChipProps[];
		/** In the chips' place, for a reader who sees it as its owner does: an operator */
		operator?: string;
		/** Frame the operator's words when they state a status such as "Not shared". */
		operatorBadge?: boolean;
		/** Its buttons */
		actions?: Snippet;
		/** The plate is its own Panel, named by its name heading alone */
		panel?: boolean;
		/** With `panel`: the panel is lit, the one the screen is about; true by default */
		lit?: boolean;
		/** With `panel`: what follows the plate inside it (its quiet links) */
		children?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Chip from './Chip.svelte';
	import Name from './Name.svelte';
	import Panel from './Panel.svelte';
	import Portrait from './Portrait.svelte';

	let {
		name,
		id,
		level = 1,
		picture,
		kicker,
		line,
		chips = [],
		operator,
		operatorBadge = false,
		actions,
		panel = false,
		lit = true,
		children,
		...passthrough
	}: PlateProps = $props();

	const ownId = $props.id();
	const nameId = $derived(id ?? (panel ? `${ownId}-name` : undefined));
</script>

{#snippet plate()}
	<div {...passthrough} class="dcg-plate" data-dc="plate">
		<div class="dcg-plate__grid">
			<Portrait src={picture?.src} alt={picture?.alt} size="plate" />
			<div class="dcg-plate__text">
				<Name {name} {level} {kicker} id={nameId} />
				{#if line}<p class="dcg-plate__line">{line}</p>{/if}
				{#if operator}
					<p class={['dcg-plate__operator', operatorBadge && 'dcg-plate__operator--badge']}>
						{operator}
					</p>
				{:else if chips.length}
					<ul class="dcg-plate__chips">
						{#each chips as chip, at (at)}<li><Chip {...chip} /></li>{/each}
					</ul>
				{/if}
			</div>
			{#if actions}<div class="dcg-plate__actions">{@render actions()}</div>{/if}
		</div>
	</div>
{/snippet}

{#if panel && nameId}
	<Panel {lit} labelledby={nameId}>
		{@render plate()}
		{@render children?.()}
	</Panel>
{:else}
	{@render plate()}
{/if}

<style>
	.dcg-plate {
		container-type: inline-size;
		min-inline-size: 0;
	}

	.dcg-plate__grid {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--dc-space-sm) var(--dc-space-md);
		align-items: start;
	}

	.dcg-plate__text {
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-xs);
		min-inline-size: 0;
	}

	.dcg-plate__line {
		margin: 0;
		color: var(--dc-text-body);
		font: var(--dcg-type-value);
		overflow-wrap: break-word;
	}

	.dcg-plate__chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.dcg-plate__operator {
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-plate__operator--badge {
		align-self: start;
		padding: var(--dcg-chip-padding);
		border-width: var(--dc-hairline-width);
		border-style: solid;
	}

	.dcg-plate__actions {
		display: flex;
		flex-wrap: wrap;
		grid-column: 1 / -1;
		gap: var(--dc-space-sm) var(--dc-button-row-gap);
		align-items: center;
	}

	/* Three actions do not fit a phone's line: the first takes a line and the others share the
	   next, each button giving its padding to its word; under 16rem each takes a line */
	@container (width < 30rem) {
		.dcg-plate__actions {
			--dc-button-min-width: 100%;
			--dc-button-padding-inline: var(--dc-space-sm);
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			/* Keep both faces the same height when one label wraps. */
			align-items: stretch;
		}

		/* The primary (a filled button) takes a line; without one, the first takes a line only
		   where an odd number would leave one alone on the last */
		.dcg-plate__actions > :global(.dc-button:not(.dc-button--outline):first-child),
		.dcg-plate__actions > :global(:first-child:nth-last-child(odd)) {
			grid-column: 1 / -1;
		}
	}

	@container (width < 16rem) {
		.dcg-plate__actions {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* Large text on a phone: the picture goes over the words */
	@container (width < 18rem) {
		.dcg-plate__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
