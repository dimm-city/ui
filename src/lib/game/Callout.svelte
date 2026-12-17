<!--
@component
Callout: the book's editorial aside, a note set in the margin of the text. One shell, nine kinds,
each told by its silhouette, its edge and its label before a word is read. It is a `role="note"`.

`kind`: `note` (a player's rule; the default; chamfered, a blue rail), `warning` (a sign plate with
a hazard-stripe rail and a yellow tape label), `dm` (a file folder under a dark bar: for the
Dream Master only), `vibe` (the narrator's voice; long diagonals, violet all round), `origin` (a
backstory; a torn foot and a rubber stamp), `location` (a place written up; the same document in
teal), `visit` (a place to go; a wobbling outline ending in a signpost point, a pin on its label),
`example` (a sample; a ticket with a V cut from its edge), `read-aloud` (words to say at the
table: a speech bubble with a tail, in upright type). `label` replaces the word on the kind's
sticker (the kind's own name by default). `title` is an optional heading under the label, of
`level` (3 by default). The words are `children`: paragraphs, lists, a link.

Ported from the plugin's `alert`, `callout` and `dm-note` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type CalloutKind =
		'note' | 'warning' | 'dm' | 'vibe' | 'origin' | 'location' | 'visit' | 'example' | 'read-aloud';

	export interface CalloutProps {
		/** The words: paragraphs, a list, a link */
		children: Snippet;
		/** What the aside is, which gives it its shape, colour and label word; a note by default */
		kind?: CalloutKind;
		/** A heading under the label */
		title?: string;
		/** The word on the label, in place of the kind's own */
		label?: string;
		/** The title's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let { children, kind = 'note', title, label, level = 3, ...passthrough }: CalloutProps = $props();

	/** The word each kind wears on its label */
	const words: Record<CalloutKind, string> = {
		note: 'Note',
		warning: 'Warning',
		dm: 'Dream Master note',
		vibe: 'Vibe',
		origin: 'Origin',
		location: 'Location',
		visit: 'Visit',
		example: 'Example',
		'read-aloud': 'Read aloud'
	};

	/** The plugin's class for each kind */
	const classes: Record<CalloutKind, string> = {
		note: 'dc-note',
		warning: 'dc-note warning',
		dm: 'dc-dm-note',
		vibe: 'dc-vibe-callout',
		origin: 'dc-origin-callout',
		location: 'dc-location-callout',
		visit: 'dc-visit-callout',
		example: 'dc-example-callout',
		'read-aloud': 'dc-read-aloud-callout'
	};
</script>

<div {...passthrough} class={['dc-alert', classes[kind]]} data-dc="callout" role="note">
	<span class="dc-alert-label">{label ?? words[kind]}</span>
	{#if title}
		<svelte:element this={`h${level}`}>{title}</svelte:element>
	{/if}
	{@render children()}
</div>
