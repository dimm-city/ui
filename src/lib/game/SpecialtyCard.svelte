<!--
@component
SpecialtyCard: the catalog card for one specialty. A shaped sheet with the specialty's name across
its top as a band (its colour, rule, ticks and facet), its tagline in capitals under the band
over a line in the specialty's colour, and the summary (`children`) beside a small portrait.

`name` is the band's heading, of `level` (3 by default); `tagline` is the specialty in two words
("Cybernetic Commando"). `portrait` is the picture, a small one set beside the words (an image
with its own alternative text). Set the specialty with `data-dc-specialty` on the card or above
it; with none the sheet is a rectangle and the band the book's near-black bar.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SpecialtyCardProps {
		/** The specialty's name, in the band */
		name: string;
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

	let {
		name,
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
		<svelte:element this={`h${level}`} class="dcg-speccard__band">{name}</svelte:element>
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

	/* The band: the specialty's fill and cut, its rule, ticks and facet laid on it */
	.dcg-speccard__band {
		position: relative;
		overflow: clip;
		margin: 0;
		padding: var(--dcg-chain-band-top) var(--dcg-chain-band-end)
			calc(var(--dcg-chain-band-foot) + var(--dcg-spec-band-rule-height, 0px))
			var(--dcg-chain-band-start);
		background: var(--dcg-spec-band, var(--dcg-fill-ink));
		--_rim: inset 0 var(--dcg-chain-rim-width) 0 var(--dcg-spec-band-rim);
		box-shadow: var(--_rim);
		clip-path: var(--dcg-spec-title-shape, none);
		color: var(--dcg-spec-on-band, var(--dcg-on-fill-ink));
		font: var(--dcg-type-strip-title);
		letter-spacing: var(--dc-type-heading-tracking);
		overflow-wrap: break-word;
	}

	/* The facet: a plane of another tone at the band's far end, under its type */
	.dcg-speccard__band::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-end: 0;
		inline-size: var(--dcg-spec-band-facet-width, 0);
		background: var(--dcg-spec-band-facet, transparent);
		clip-path: var(--dcg-spec-band-facet-shape, none);
		z-index: var(--dcg-z-behind);
	}

	/* The rule at the band's foot: ticks, tape or a bar, as the specialty prints it */
	.dcg-speccard__band::after {
		content: '';
		position: absolute;
		inset-inline: calc(-1 * var(--dcg-spec-band-rule-bleed, 0px));
		inset-block-end: 0;
		block-size: var(--dcg-spec-band-rule-height, 0);
		box-sizing: border-box;
		border-block-start: var(--dcg-spec-band-tick-width, 0) var(--dcg-spec-band-tick-style, none)
			var(--dcg-spec-band-tick, transparent);
		background: var(--dcg-spec-band-rule, transparent);
		box-shadow: var(--dcg-spec-band-reg, none);
		transform: skewX(var(--dcg-spec-band-rule-skew, 0deg));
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
		inline-size: var(--dcg-chain-portrait-width);
		block-size: var(--dcg-chain-portrait-height);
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

	/* Forced colours drop the fills: the band is told by a line under it, the stickers by their edges */
	@media (forced-colors: active) {
		.dcg-speccard__band {
			border-block-end: var(--dcg-sheet-line-width) solid currentColor;
			box-shadow: none;
		}

		.dcg-speccard__band::before,
		.dcg-speccard__band::after {
			display: none;
		}
	}
</style>
