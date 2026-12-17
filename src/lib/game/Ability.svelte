<!--
@component
Ability: one line of a skill's abilities: the action-point chip, then what the ability does.
Two columns, so the words start at one place in every line of a card; a long cost gives its
column room before the words move.

`cost`, `kind` and `label` go to the chip (see `ApChip`). The words are `children`: a sentence,
which may hold a bold name and a `RollTheDie`. Phrasing content only: it stands in a paragraph.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { ApKind } from './ApChip.svelte';

	export interface AbilityProps {
		/** What the ability costs: `2`, `0`, `X` */
		cost: string | number;
		/** The kind of cost; standard by default */
		kind?: ApKind;
		/** The chip's name for a screen reader; built from the cost and the kind by default */
		label?: string;
		/** What the ability does: phrasing content */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import ApChip from './ApChip.svelte';

	let { cost, kind, label, children, ...passthrough }: AbilityProps = $props();
</script>

<div {...passthrough} class="dcg-ability" data-dc="ability">
	<ApChip {cost} {kind} {label} />
	<p class="dcg-ability__text">{@render children()}</p>
</div>

<style>
	.dcg-ability {
		display: grid;
		grid-template-columns: minmax(var(--dcg-skill-ability-column), auto) minmax(0, 1fr);
		gap: var(--dc-space-sm);
		align-items: start;
	}

	.dcg-ability > :global([data-dc='ap-chip']) {
		justify-self: start;
		margin-block-start: var(--dc-space-xs);
	}

	.dcg-ability__text {
		min-inline-size: 0;
		margin: 0;
		color: var(--dc-text-body);
		font: var(--dc-type-body);
		text-wrap: pretty;
		overflow-wrap: break-word;
	}

	.dcg-ability__text :global(strong) {
		color: inherit;
	}
</style>
