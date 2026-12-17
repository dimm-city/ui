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
	import Sheet from './Sheet.svelte';
	import SpecialtyBand from './SpecialtyBand.svelte';

	let { title, level = 2, tagline, children, ...passthrough }: SpecialtyIntroProps = $props();
</script>

<div {...passthrough} class="dcg-intro" data-dc="specialty-intro">
	<Sheet
		shape="var(--dcg-spec-shell-shape, none)"
		line="var(--dcg-spec-line, var(--dcg-sheet-line))"
	>
		<SpecialtyBand {level}>{title}</SpecialtyBand>
		<div class="dcg-intro__body">
			{#if tagline}<p class="dcg-intro__tagline">{tagline}</p>{/if}
			{@render children()}
		</div>
	</Sheet>
</div>

<style>
	.dcg-intro {
		min-inline-size: 0;
		/* The shadow and the outline reach a little past the sheet */
		padding-inline-end: var(--dc-space-xs);
		padding-block-end: var(--dc-space-xs);
	}

	.dcg-intro__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		padding: var(--dc-space-sm) var(--dcg-inset) var(--dc-space-lg);
		color: var(--dc-text-body);
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	.dcg-intro__body > :global(p),
	.dcg-intro__body > :global(ul),
	.dcg-intro__body > :global(ol) {
		max-inline-size: var(--dc-measure);
		margin: 0;
	}

	.dcg-intro__tagline {
		margin: 0;
		padding-inline-start: var(--dc-space-sm);
		border-inline-start: var(--dcg-chain-rail-width) solid var(--dcg-spec-accent, var(--dc-accent));
		font-style: italic;
	}

	/* A sub-heading: the specialty's ink over a line */
	.dcg-intro__body > :global(h3),
	.dcg-intro__body > :global(h4) {
		margin: var(--dc-space-xs) 0 0;
		padding-block-end: var(--dc-space-xs);
		border-block-end: var(--dcg-chain-rail-width) solid var(--dcg-spec-ink, var(--dc-link));
		color: var(--dcg-spec-ink, var(--dc-link));
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
	}
</style>
