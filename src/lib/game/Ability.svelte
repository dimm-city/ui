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
	import './book.css';
	import ApChip from './ApChip.svelte';

	let { cost, kind, label, children, ...passthrough }: AbilityProps = $props();
</script>

<div {...passthrough} class="dc-ability" data-dc="ability">
	<ApChip {cost} {kind} {label} />
	<p class="dc-ability-text">{@render children()}</p>
</div>
