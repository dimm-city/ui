<!--
@component
SpecialtyIntro: a specialty's opening block. A shaped sheet with the specialty's title band across
its top (its colour, rule, ticks and facet), its tagline in italics under the band, and the
introduction itself (`children`): paragraphs, lists, and sub-headings (`h3`, `h4`) that take the
specialty's ink with a line under them.

`title` is the band's heading, of `level` (2 by default); `tagline` is one line under it. Set the
specialty with `data-dc-specialty` on the block or above it; with none the sheet is a rectangle
and the band the book's near-black bar.

Ported from the plugin's `specialty-intro` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SpecialtyIntroProps {
		/** The specialty's name, in the title band */
		title: string;
		/** The band's heading level; 2 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** One line under the band, in italics: the specialty in a phrase */
		tagline?: string;
		/** The introduction: paragraphs, lists and sub-headings */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let { title, level = 2, tagline, children, ...passthrough }: SpecialtyIntroProps = $props();
</script>

<div {...passthrough} class="dc-specialty-intro" data-dc="specialty-intro">
	<svelte:element this={`h${level}`}>{title}</svelte:element>
	{#if tagline}<blockquote><p>{tagline}</p></blockquote>{/if}
	{@render children()}
</div>
