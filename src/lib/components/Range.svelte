<!--
@component
Range: a slider for a number between two ends (a volume, a delay). A native `input type=range`:
the arrow keys, Page Up and Down, Home and End move it, and a screen reader hears its label and
its value (in the caller's words with `format`: "2.5 seconds", "40%"). Its 44px-high box holds
the focus marks on a wrapper (an input cannot hold a pseudo-element).

The part of the track up to the thumb is filled in the link colour; in forced colours it is
Highlight, with a CanvasText thumb on a Canvas track.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { AriaAttributes } from 'svelte/elements';

	export interface RangeProps extends AriaAttributes {
		/** The setting's name */
		label: string;
		/** A line under the label that says what it does. A snippet may hold a link */
		hint?: string | Snippet;
		/** The value. Bindable: `bind:value` */
		value?: number;
		min?: number;
		max?: number;
		step?: number;
		/** The value in words, shown beside the label and read to a screen reader
		 *  (aria-valuetext): `(v) => `${Math.round(v * 100)}%``. Without it the number is shown */
		format?: (value: number) => string;
		/** Show the value beside the label (default) */
		showValue?: boolean;
		/** Words under the two ends of the track ("0.5s", "10s"); shown, not read (the value is) */
		minLabel?: string;
		maxLabel?: string;
		/** Called while the thumb moves, with the new value */
		oninput?: (value: number) => void;
		/** Called when the thumb is let go, with the new value */
		onchange?: (value: number) => void;
		disabled?: boolean;
		/** `stack` (default): label, hint, track. `row`: a settings row, the label and hint at the
		 *  start, the value and the track at the end */
		layout?: 'stack' | 'row';
		/** The control's id; a unique one by default */
		id?: string;
		name?: string;
		[key: `data-${string}`]: string | undefined;
		[key: symbol]: Attachment<HTMLInputElement> | false | null | undefined;
	}
</script>

<script lang="ts">
	import '../core/focus.css';

	const uid = $props.id();

	let {
		label,
		hint,
		value = $bindable(0),
		min = 0,
		max = 100,
		step = 1,
		format,
		showValue = true,
		minLabel,
		maxLabel,
		oninput,
		onchange,
		disabled = false,
		layout = 'stack',
		id = `${uid}-control`,
		name,
		// What is left can only be data-*, aria-* and {@attach}: the type allows nothing else
		...passthrough
	}: RangeProps = $props();

	const hintId = $derived(`${id}-hint`);
	const describedBy = $derived(
		[hint && hintId, passthrough['aria-describedby']].filter(Boolean).join(' ') || undefined
	);
	const text = $derived(format ? format(value) : String(value));
	/** How far along the track the value is, 0 to 1 */
	const progress = $derived(max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0);
	const row = $derived(layout === 'row');

	const numberOf = (event: Event) => Number((event.currentTarget as HTMLInputElement).value);
</script>

{#snippet shown()}
	<!-- The input says the same (aria-valuetext), so this is not read twice -->
	<span class="dc-range__value" aria-hidden="true">{text}</span>
{/snippet}

<div class={['dc-range', row && 'dc-range--row', disabled && 'dc-range--disabled']} data-dc="range">
	<div class="dc-range__text">
		<div class="dc-range__head">
			<label class="dc-range__label" for={id}>{label}</label>
			{#if showValue && !row}{@render shown()}{/if}
		</div>
		{#if hint}
			<p class="dc-range__hint" id={hintId}>
				{#if typeof hint === 'string'}{hint}{:else}{@render hint()}{/if}
			</p>
		{/if}
	</div>
	<div class="dc-range__end">
		{#if showValue && row}{@render shown()}{/if}
		<div class="dc-range__host" data-dc-focus="within">
			<input
				{...passthrough}
				class="dc-range__input"
				type="range"
				{id}
				{name}
				{min}
				{max}
				{step}
				{disabled}
				aria-describedby={describedBy}
				aria-valuetext={format ? text : undefined}
				style:--dc-range-progress={progress}
				bind:value
				oninput={(event) => oninput?.(numberOf(event))}
				onchange={(event) => onchange?.(numberOf(event))}
			/>
		</div>
		{#if minLabel || maxLabel}
			<div class="dc-range__ends" aria-hidden="true">
				<span>{minLabel}</span><span>{maxLabel}</span>
			</div>
		{/if}
	</div>
</div>

<style>
	.dc-range,
	.dc-range__input {
		box-sizing: border-box;
	}

	.dc-range {
		/* How far along the value is (0 to 1), set on the input; and where the filled part ends:
		   the middle of the thumb */
		--dc-range-progress: 0;

		display: flex;
		flex-direction: column;
		gap: var(--dc-field-gap);
		min-width: 0;
	}

	.dc-range--row {
		flex-flow: row wrap;
		align-items: center;
		column-gap: var(--dc-field-row-gap);
	}

	.dc-range--row .dc-range__text {
		flex: 999 1 var(--dc-field-text-basis);
	}

	.dc-range--row .dc-range__end {
		flex: 1 1 var(--dc-field-control-basis);
	}

	.dc-range__text,
	.dc-range__end {
		display: flex;
		flex-direction: column;
		gap: var(--dc-field-gap);
		min-width: 0;
	}

	.dc-range__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--dc-field-gap) var(--dc-field-beside-gap);
	}

	.dc-range__label {
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		overflow-wrap: normal;
	}

	.dc-range__value {
		color: var(--dc-text-strong);
		font: var(--dc-type-label);
		font-variant-numeric: tabular-nums;
		letter-spacing: var(--dc-type-label-tracking);
	}

	.dc-range--row .dc-range__value {
		text-align: end;
	}

	.dc-range__hint {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	.dc-range__ends {
		display: flex;
		justify-content: space-between;
		gap: var(--dc-field-beside-gap);
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	/* The input is the 44px target; the track and thumb are drawn inside it */
	.dc-range__input {
		--dc-range-fill: calc(
			var(--dc-range-thumb-width) / 2 + (100% - var(--dc-range-thumb-width)) *
				var(--dc-range-progress)
		);
		--dc-range-line: var(--dc-border-strong);
		--dc-range-on: var(--dc-link);
		--dc-range-off: var(--dc-surface-sunken);
		--dc-range-thumb: var(--dc-text-strong);

		display: block;
		inline-size: 100%;
		block-size: var(--dc-target-min);
		margin: 0;
		background: none;
		color-scheme: var(--dc-color-scheme);
		cursor: pointer;
		appearance: none;
	}

	.dc-range__input::-webkit-slider-runnable-track {
		box-sizing: border-box;
		block-size: var(--dc-range-track-height);
		border-width: var(--dc-range-border-width);
		border-style: solid;
		border-color: var(--dc-range-line);
		background: linear-gradient(
			to right,
			var(--dc-range-on) 0 var(--dc-range-fill),
			var(--dc-range-off) var(--dc-range-fill)
		);
		transition: border-color var(--dc-dur-state) ease-out;
	}

	.dc-range__input::-moz-range-track {
		box-sizing: border-box;
		block-size: var(--dc-range-track-height);
		border-width: var(--dc-range-border-width);
		border-style: solid;
		border-color: var(--dc-range-line);
		background: var(--dc-range-off);
	}

	.dc-range__input::-moz-range-progress {
		block-size: var(--dc-range-track-height);
		background: var(--dc-range-on);
	}

	.dc-range__input:dir(rtl)::-webkit-slider-runnable-track {
		background: linear-gradient(
			to left,
			var(--dc-range-on) 0 var(--dc-range-fill),
			var(--dc-range-off) var(--dc-range-fill)
		);
	}

	/* The thumb: a bar across the track, ringed in the sunken colour so it stands clear of the
	   filled part */
	.dc-range__input::-webkit-slider-thumb {
		box-sizing: border-box;
		inline-size: var(--dc-range-thumb-width);
		block-size: var(--dc-range-thumb-height);
		margin-block-start: calc(
			(
					var(--dc-range-track-height) - 2 * var(--dc-range-border-width) -
						var(--dc-range-thumb-height)
				) /
				2
		);
		border-width: var(--dc-range-thumb-border-width);
		border-style: solid;
		border-color: var(--dc-range-off);
		border-radius: 0;
		background: var(--dc-range-thumb);
		appearance: none;
	}

	.dc-range__input::-moz-range-thumb {
		box-sizing: border-box;
		inline-size: var(--dc-range-thumb-width);
		block-size: var(--dc-range-thumb-height);
		border-width: var(--dc-range-thumb-border-width);
		border-style: solid;
		border-color: var(--dc-range-off);
		border-radius: 0;
		background: var(--dc-range-thumb);
	}

	@media (hover: hover) {
		.dc-range__input:not(:disabled):hover {
			--dc-range-line: var(--dc-link);
		}
	}

	/* Cannot be used: muted, no fill colour, and nothing answers the pointer */
	.dc-range__input:disabled {
		--dc-range-line: var(--dc-text-muted);
		--dc-range-on: var(--dc-text-muted);
		--dc-range-thumb: var(--dc-text-muted);

		cursor: not-allowed;
	}

	.dc-range__input:disabled::-webkit-slider-runnable-track {
		border-style: dashed;
	}

	.dc-range__input:disabled::-moz-range-track {
		border-style: dashed;
	}

	.dc-range--disabled .dc-range__value {
		color: var(--dc-text-muted);
	}

	@media (prefers-reduced-motion: reduce) {
		.dc-range__input::-webkit-slider-runnable-track {
			transition: none;
		}
	}

	/* The visitor's own colours: the track is Canvas with a CanvasText line, the filled part
	   Highlight, the thumb CanvasText; disabled is GrayText */
	@media (forced-colors: active) {
		.dc-range__input {
			--dc-range-line: var(--dc-control-forced-line);
			--dc-range-on: var(--dc-control-forced-on);
			--dc-range-off: var(--dc-control-forced-off);
			--dc-range-thumb: var(--dc-control-forced-line);

			forced-color-adjust: none;
		}

		.dc-range__input:disabled {
			--dc-range-line: var(--dc-control-forced-disabled);
			--dc-range-on: var(--dc-control-forced-disabled);
			--dc-range-thumb: var(--dc-control-forced-disabled);
		}
	}
</style>
