<!--
@component
ChoiceCard: one choice a character makes at creation, a flaw, an ideal or a dream, as a sheet
whose silhouette and edge say which. A flaw is cracked (a nick off the top right, a ragged foot)
under a heavy edge and a red band; an ideal is a steady ticket stub (a V notched in the middle
of both sides) with a rule under its name, in blue; a dream rises steeply to the right, has a
double edge and perforated tears along its foot, in violet.

`kind`: `flaw`, `ideal` or `dream`; the kind's word ("Flaw") stands in a label over the title, so
the kind is not shape and colour alone. `title`: the choice's name, the card's heading, of `level`
(3 by default). The words are `children`: a sentence or two; a `blockquote` in them is the
choice's one line of voice, ruled down its start in the card's colour.

Ported from the plugin's `card` and `card-variants` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type ChoiceKind = 'flaw' | 'ideal' | 'dream';

	export interface ChoiceCardProps {
		/** The words: a sentence or two; a `blockquote` is the closing line of voice */
		children: Snippet;
		/** Which choice this is */
		kind: ChoiceKind;
		/** The choice's name: the card's heading */
		title: string;
		/** The title's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let { children, kind, title, level = 3, ...passthrough }: ChoiceCardProps = $props();

	const id = $props.id();

	/** The plugin's section for each kind (`@flaws`, `@ideals`, `@dreams`) */
	const sections: Record<ChoiceKind, string> = {
		flaw: 'dc-flaws',
		ideal: 'dc-ideals',
		dream: 'dc-dreams'
	};
</script>

<div
	{...passthrough}
	class={['section', 'dc-section-panel', 'dc-section-choose', sections[kind]]}
	data-dc="choice-card"
>
	<article class="dc-card" aria-labelledby="{id}-title">
		<svelte:element this={`h${level}`} class="dc-card-heading" id="{id}-title">
			{title}
		</svelte:element>
		<div class="dc-card-body">{@render children()}</div>
	</article>
</div>
