<!--
@component
Meter: a measure within a known range (hit points, a charge, a score), as a labelled bar. A
native `<meter>`: a screen reader hears its label and its value, in the caller's words with
`valueText` ("12 of 15"). It is not a control and takes no focus.

`low`, `high` and `optimum` split the range as the native element does. The region `optimum`
lies in is good (the success colour, solid); the next region is fair (the link colour, in
segments); the far one is poor (the danger colour, hatched). The pattern says the state as well
as the colour, so it reads in forced colours (Highlight on Canvas) and without colour vision.
A change slides the fill, unless the visitor asks for reduced motion.
-->
<script lang="ts" module>
	import type { AriaAttributes } from 'svelte/elements';

	export interface MeterProps extends AriaAttributes {
		/** What is measured ("HP"); shown, and the meter's name */
		label: string;
		value: number;
		min?: number;
		max?: number;
		/** The top of the low region */
		low?: number;
		/** The bottom of the high region */
		high?: number;
		/** The best value: which region is good */
		optimum?: number;
		/** The value in words ("12 / 15"), shown beside the label and read to a screen reader.
		 *  Without it the number is shown */
		valueText?: string;
		/** The meter's id; a unique one by default */
		id?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	const uid = $props.id();

	let {
		label,
		value,
		min = 0,
		max = 1,
		low,
		high,
		optimum,
		valueText,
		id = `${uid}-meter`,
		// What is left can only be data-* and aria-*: the type allows nothing else
		...passthrough
	}: MeterProps = $props();
</script>

<div class="dc-meter" data-dc="meter">
	<div class="dc-meter__head">
		<label class="dc-meter__label" for={id}>{label}</label>
		<!-- The meter says the same (aria-valuetext), so this is not read twice -->
		<span class="dc-meter__value" aria-hidden="true">{valueText ?? value}</span>
	</div>
	<meter
		{...passthrough}
		class="dc-meter__bar"
		{id}
		{value}
		{min}
		{max}
		{low}
		{high}
		{optimum}
		aria-valuetext={valueText}
	>
		{valueText ?? value}
	</meter>
</div>

<style>
	.dc-meter,
	.dc-meter__bar {
		box-sizing: border-box;
	}

	.dc-meter {
		display: flex;
		flex-direction: column;
		gap: var(--dc-field-gap);
		min-width: 0;
	}

	.dc-meter__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0 var(--dc-field-beside-gap);
	}

	.dc-meter__label {
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		overflow-wrap: normal;
	}

	.dc-meter__value {
		color: var(--dc-text-strong);
		font: var(--dc-type-label);
		font-variant-numeric: tabular-nums;
		letter-spacing: var(--dc-type-label-tracking);
	}

	/* The bar: the sunken surface in a line; the fill takes the region's colour and pattern.
	   Chrome draws the line on its inner bar (the fill stays inside it), Firefox on the element */
	.dc-meter__bar {
		--dc-meter-line: var(--dc-border-strong);
		--dc-meter-off: var(--dc-surface-sunken);
		--dc-meter-good: var(--dc-success);
		--dc-meter-fair: var(--dc-link);
		--dc-meter-poor: var(--dc-danger);

		display: block;
		inline-size: 100%;
		block-size: var(--dc-meter-height);
		margin: 0;
		border: 0;
		border-radius: 0;
		background: none;
		appearance: none;
	}

	/* Chrome's own inner box is a flex container; as a block it paints half its height above the
	   element, into the label */
	.dc-meter__bar::-webkit-meter-inner-element {
		display: flex;
		block-size: 100%;
	}

	.dc-meter__bar::-webkit-meter-bar {
		box-sizing: border-box;
		block-size: 100%;
		border-width: var(--dc-meter-border-width);
		border-style: solid;
		border-color: var(--dc-meter-line);
		border-radius: 0;
		background: var(--dc-meter-off);
	}

	@supports (-moz-appearance: none) {
		.dc-meter__bar {
			border-width: var(--dc-meter-border-width);
			border-style: solid;
			border-color: var(--dc-meter-line);
			background: var(--dc-meter-off);
		}
	}

	.dc-meter__bar::-webkit-meter-optimum-value,
	.dc-meter__bar::-webkit-meter-suboptimum-value,
	.dc-meter__bar::-webkit-meter-even-less-good-value {
		block-size: 100%;
		transition: width var(--dc-dur-beat) var(--dc-ease-enter);
	}

	.dc-meter__bar::-webkit-meter-optimum-value {
		background: var(--dc-meter-good);
	}

	.dc-meter__bar::-webkit-meter-suboptimum-value {
		background: var(--dc-meter-fair);
		mask: var(--dc-meter-pattern-fair);
	}

	.dc-meter__bar::-webkit-meter-even-less-good-value {
		background: var(--dc-meter-poor);
		mask: var(--dc-meter-pattern-poor);
	}

	/* Firefox sets its bar's length when it lays the meter out, not through a property: there the
	   fill changes at once */
	.dc-meter__bar::-moz-meter-bar {
		background: var(--dc-meter-good);
	}

	.dc-meter__bar:-moz-meter-sub-optimum::-moz-meter-bar {
		background: var(--dc-meter-fair);
		mask: var(--dc-meter-pattern-fair);
	}

	.dc-meter__bar:-moz-meter-sub-sub-optimum::-moz-meter-bar {
		background: var(--dc-meter-poor);
		mask: var(--dc-meter-pattern-poor);
	}

	@media (prefers-reduced-motion: reduce) {
		.dc-meter__bar::-webkit-meter-optimum-value,
		.dc-meter__bar::-webkit-meter-suboptimum-value,
		.dc-meter__bar::-webkit-meter-even-less-good-value {
			transition: none;
		}
	}

	/* The visitor's own colours: every region fills in Highlight on Canvas, in a CanvasText line;
	   the pattern still tells them apart */
	@media (forced-colors: active) {
		.dc-meter__bar {
			--dc-meter-line: var(--dc-control-forced-line);
			--dc-meter-off: var(--dc-control-forced-off);
			--dc-meter-good: var(--dc-control-forced-on);
			--dc-meter-fair: var(--dc-control-forced-on);
			--dc-meter-poor: var(--dc-control-forced-on);

			forced-color-adjust: none;
		}
	}
</style>
