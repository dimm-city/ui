<!--
@component
Entry: one item of a catalogue (a weapon, an implant, a relic, a vehicle, a drug, a program).
The six kinds are told apart by silhouette before a word is read: gear is a hang tag (clipped
corners, an eyelet, a rail), an augment a spec chip (a stepped notch, a top rule), treasure a
gem (an eight-sided cut), a vehicle a plate (an inner seam, a slanted badge), a drug a
prescription label (a wobbling outline, a head band, a pill badge), a program a cartridge (a
label strip across its head, a connector comb in its foot). Each also says its kind in a badge,
and has its own hue for rail, rule and name.

`kind`: which of the six (gear by default); `label` replaces the badge's word. `title`: the
item's name, the entry's heading, with `level` its heading level (4 by default). `tagline`: one
italic line under the name. `cost`: the price or the cost line, stamped as a tag under it.
`children`: the description (paragraphs) and `EntryField`s. In a `StatBlock` an entry is
drawn flat: no box, a rule above it.

Ported from the plugin's `gear`, `augment`, `treasure`, `vehicle`, `drug` and `program`
(scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type EntryKind = 'gear' | 'augment' | 'treasure' | 'vehicle' | 'drug' | 'program';

	export interface EntryProps {
		/** The item's name: the entry's heading */
		title: string;
		/** The description, and the entry's fields */
		children: Snippet;
		/** What kind of item; gear by default */
		kind?: EntryKind;
		/** The badge's word, in place of the kind's own */
		label?: string;
		/** The heading's level; 4 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** One italic line under the name */
		tagline?: string;
		/** The price or cost line, stamped as a tag */
		cost?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let {
		title,
		children,
		kind = 'gear',
		label,
		level = 4,
		tagline,
		cost,
		...passthrough
	}: EntryProps = $props();
</script>

<div
	{...passthrough}
	class={['dc-card', 'dc-entry', `dc-${kind}`]}
	data-dc="entry"
	data-kind-label={label}
>
	<svelte:element this={`h${level}`}>{title}</svelte:element>
	{#if tagline}<blockquote><p>{tagline}</p></blockquote>{/if}
	{#if cost}<p class="dc-entry-cost">{cost}</p>{/if}
	{@render children()}
</div>
