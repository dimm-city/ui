<!--
@component
SpecialtyIntro: a specialty's opening block. A shaped sheet with the specialty's title band across
its top (its colour, rule, ticks and facet), its tagline in italics under the band, and the
introduction itself (`children`): paragraphs, lists, and sub-headings (`h3`, `h4`) that take the
specialty's ink with a line under them.

`name` is the band's heading, of `level` (2 by default); `tagline` is one line under it. Set the
specialty with `data-dc-specialty` on the block or above it; with none the sheet is a rectangle
and the band the book's near-black bar.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SpecialtyIntroProps {
		/** The specialty's name, in the title band */
		name: string;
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

	let { name, level = 2, tagline, children, ...passthrough }: SpecialtyIntroProps = $props();
</script>

<div {...passthrough} class="dcg-intro" data-dc="specialty-intro">
	<Sheet
		shape="var(--dcg-spec-shell-shape, none)"
		line="var(--dcg-spec-line, var(--dcg-sheet-line))"
	>
		<svelte:element this={`h${level}`} class="dcg-intro__band">{name}</svelte:element>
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

	/* The band: the specialty's fill and cut, its rule, ticks and facet laid on it */
	.dcg-intro__band {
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
	.dcg-intro__band::before {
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
	.dcg-intro__band::after {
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

	/* Forced colours drop the fills: the band is told by a line under it, the stickers by their edges */
	@media (forced-colors: active) {
		.dcg-intro__band {
			border-block-end: var(--dcg-sheet-line-width) solid currentColor;
			box-shadow: none;
		}

		.dcg-intro__band::before,
		.dcg-intro__band::after {
			display: none;
		}
	}
</style>
