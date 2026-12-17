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
	import Sheet from './Sheet.svelte';
	import SpecialtyBand from './SpecialtyBand.svelte';

	let {
		title,
		level = 3,
		tagline,
		portrait,
		children,
		...passthrough
	}: SpecialtyCardProps = $props();
</script>

<div {...passthrough} class="dcg-speccard" data-dc="specialty-card">
	<Sheet
		shape="var(--dcg-spec-shell-shape, none)"
		line="var(--dcg-spec-line, var(--dcg-sheet-line))"
	>
		<SpecialtyBand {level}>{title}</SpecialtyBand>
		<div class="dcg-speccard__body">
			{#if portrait}<div class="dcg-speccard__portrait">{@render portrait()}</div>{/if}
			<div class="dcg-speccard__words">
				{#if tagline}<p class="dcg-speccard__tagline">{tagline}</p>{/if}
				<div class="dcg-speccard__summary">{@render children()}</div>
			</div>
		</div>
	</Sheet>
</div>

<style>
	.dcg-speccard {
		min-inline-size: 0;
		/* The shadow and the outline reach a little past the sheet */
		padding-inline-end: var(--dc-space-xs);
		padding-block-end: var(--dc-space-xs);
	}

	.dcg-speccard__body {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--dc-space-sm) var(--dc-space-md);
		padding: var(--dc-space-md) var(--dcg-inset) var(--dc-space-lg);
		color: var(--dc-text-body);
	}

	.dcg-speccard__portrait {
		flex: 0 0 auto;
		inline-size: var(--dcg-speccard-portrait-width);
		block-size: var(--dcg-speccard-portrait-height);
		background: var(--dcg-surface-well);
	}

	.dcg-speccard__portrait > :global(img) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}

	.dcg-speccard__words {
		display: grid;
		flex: 1 1 12rem;
		gap: var(--dc-space-sm);
		min-inline-size: 0;
	}

	.dcg-speccard__tagline {
		margin: 0;
		padding-block-end: var(--dc-space-xs);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-spec-accent, var(--dc-accent));
		color: var(--dcg-spec-ink, var(--dc-link));
		font: var(--dcg-type-chain-chip);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-speccard__summary {
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	.dcg-speccard__summary > :global(p) {
		max-inline-size: var(--dc-measure);
		margin: 0;
	}

	.dcg-speccard__summary > :global(p + p) {
		margin-block-start: var(--dc-space-sm);
	}
</style>
