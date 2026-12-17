<!--
@component
Ability: one line of a skill's abilities: the action-point chip, then what the ability does.
Two columns, so the words start at one place in every line of a card; a long cost gives its
column room before the words move.

`cost`, `kind` and `label` go to the chip (see `ApChip`). The words are `children`: a sentence,
which may hold a bold name and a `RollTheDie`. Phrasing content only: the words stand in a paragraph
of the line's own, so the line itself goes straight into a `Skill`, not inside a `<p>`.

Ported from the plugin's `skill` (scripts/plugin-map.json).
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
		min-inline-size: 0;
		/* The chip's column, then the words; where the words would be left under a line, they
		   go under the chip (large text, a narrow screen) */
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-sm);
		align-items: flex-start;
	}

	.dcg-ability > :global([data-dc='ap-chip']) {
		flex: 0 0 auto;
		min-inline-size: var(--dcg-skill-ability-column);
		margin-block-start: var(--dc-space-xs);
	}

	.dcg-ability__text {
		flex: 1 1 10rem;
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
