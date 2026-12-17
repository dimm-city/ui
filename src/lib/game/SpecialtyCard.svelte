<!--
@component
SpecialtyCard: the catalog card for one specialty. A shaped sheet with the specialty's name across
its top as a band (its colour, rule, ticks and facet), its tagline in capitals under the band
over a line in the specialty's colour, and the summary (`children`) beside a small portrait.

`title` is the band's heading, of `level` (3 by default); `tagline` is the specialty in two words
("Cybernetic Commando"). `portrait` is the picture, a small one set beside the words (an image
with its own alternative text). Set the specialty with `data-dc-specialty` on the card or above
it; with none the sheet is a rectangle and the band the book's near-black bar.

Ported from the plugin's `specialty-card` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SpecialtyCardProps {
		/** The specialty's name, in the band */
		title: string;
		/** The band's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** The specialty in two words, in capitals under the band */
		tagline?: string;
		/** A small picture beside the summary: an `img` with its own alternative text */
		portrait?: Snippet;
		/** The summary: a paragraph or two */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let {
		title,
		level = 3,
		tagline,
		portrait,
		children,
		...passthrough
	}: SpecialtyCardProps = $props();
</script>

<div {...passthrough} class="dc-specialty-card" data-dc="specialty-card">
	<svelte:element this={`h${level}`}>{title}</svelte:element>
	{#if portrait}<div class="dc-specialty-portrait">{@render portrait()}</div>{/if}
	{#if tagline}<blockquote><p>{tagline}</p></blockquote>{/if}
	{@render children()}
</div>
