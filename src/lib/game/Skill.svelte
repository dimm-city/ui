<!--
@component
Skill: a skill card. A tab with the skill's name and its tier, stood over a body with the
skill's flavor line, its abilities and its closing line, in the specialty's colours and cuts.

Set the specialty on the card or any ancestor (`data-dc-specialty="augmerc"`): the tab takes the
specialty's mid fill and shape, the tier pill its chip colours, the body its silhouette and its
outline, and the closing line its band colour. With none the tab is the book's near-black bar
and the body a rectangle.

`title`: the skill's name, drawn as a heading of `level` (4 by default). `tier`: the pill at the
tab's end ("Tier 2"). `flavor`: the italic line, with its quote mark. `kicker`: the closing line,
stuck at the card's foot like a sticker. The body is `children`: `Ability` lines and
paragraphs.

Ported from the plugin's `skill` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SkillProps {
		/** The skill's name, the tab's heading */
		title: string;
		/** The pill at the tab's end: "Tier 2" */
		tier?: string;
		/** The heading level of the name; 4 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** The italic line under the tab, with its quote mark */
		flavor?: string;
		/** The closing line, stuck at the card's foot */
		kicker?: string;
		/** The abilities and paragraphs */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let { title, tier, level = 4, flavor, kicker, children, ...passthrough }: SkillProps = $props();
</script>

<div {...passthrough} class="dc-skill-card" data-dc="skill">
	<div class="dc-card-tab">
		<svelte:element this={`h${level}`} class="dc-tab-title">{title}</svelte:element>
		{#if tier}<span class="dc-tab-tier">{tier}</span>{/if}
	</div>
	<div class="dc-card-body">
		<div class="dc-card-inner">
			{#if flavor}<p class="dc-flavor">{flavor}</p>{/if}
			{@render children()}
			{#if kicker}<p class="dc-kicker">{kicker}</p>{/if}
		</div>
	</div>
</div>
