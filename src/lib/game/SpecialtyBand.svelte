<!--
@component
SpecialtyBand: the title band of a specialty's sheets (SkillChain, SpecialtyIntro, SpecialtyCard),
internal and not exported. A heading of `level` with the specialty's fill and cut, its rule, ticks
and facet laid on it; with no specialty set it is the book's near-black bar. Its words are
`children`.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SpecialtyBandProps {
		/** The heading's level */
		level: 2 | 3 | 4 | 5 | 6;
		/** The band's words */
		children: Snippet;
	}
</script>

<script lang="ts">
	let { level, children }: SpecialtyBandProps = $props();
</script>

<svelte:element this={`h${level}`} class="dcg-band">{@render children()}</svelte:element>

<style>
	/* The band: the specialty's fill and cut, its rule, ticks and facet laid on it */
	.dcg-band {
		position: relative;
		margin: 0;
		/* The sides never take more than a tenth of the sheet: in a narrow one the title keeps its line */
		padding: var(--dcg-band-top) min(var(--dcg-band-end), 10%)
			calc(var(--dcg-band-foot) + var(--dcg-spec-band-rule-height, 0px))
			min(var(--dcg-band-start), 8%);
		background: var(--dcg-spec-band, var(--dcg-fill-ink));
		/* The rim: a lit edge in the specialty's colour; none without one */
		--_rim: inset 0 var(--dcg-band-rim-width) 0 var(--dcg-spec-band-rim, transparent);
		box-shadow: var(--_rim);
		clip-path: var(--dcg-spec-title-shape, none);
		color: var(--dcg-spec-on-band, var(--dcg-on-fill-ink));
		font: var(--dcg-type-strip-title);
		letter-spacing: var(--dc-type-heading-tracking);
		overflow-wrap: break-word;
	}

	/* The facet: a plane of another tone at the band's far end, under its type */
	.dcg-band::before {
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
	.dcg-band::after {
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

	/* Forced colours drop the fills: the band is told by a line under it */
	@media (forced-colors: active) {
		.dcg-band {
			border-block-end: var(--dcg-sheet-line-width) solid currentColor;
			box-shadow: none;
		}

		.dcg-band::before,
		.dcg-band::after {
			display: none;
		}
	}
</style>
