<!--
@component
PickOne: choose one of a few options shown as tiles (kit size, difficulty, a rival). A native
`<fieldset>` with a `<legend>` round real radio inputs, so a screen reader hears the group's name,
each option's label and hint, and "1 of 3"; the arrow keys move within the group and Tab enters
and leaves it, as the browser does for any radio group. It is not a Button whose variant swaps
(design.md §5.1): a Button acts, a tile only chooses.

A tile is a raised surface with a hairline border, a label in the label type and an optional hint
under it. The chosen tile has the card's edge colour (--dc-rule-accent) and tint, a bar at its start and a check in its
mark, so it shows without colour (forced colours too). The tile is the focus host (`data-dc-focus`),
so the target marks stand round it. Tiles share the row and wrap: where two don't fit side by side
(a phone, large text) they stack, one to a row, with no breakpoint.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { AriaAttributes } from 'svelte/elements';

	export interface PickOption {
		/** What `value` holds, and what a form sends, while this tile is chosen */
		value: string;
		/** The tile's name, always shown */
		label: string;
		/** A line under the label that says what choosing it means */
		hint?: string;
		/** Cannot be chosen: a dashed line and muted text */
		disabled?: boolean;
	}

	export interface PickOneProps extends AriaAttributes {
		/** The group's name, shown above the tiles and read as the group's label */
		legend: string;
		/** The tiles, in order */
		options: PickOption[];
		/** One line under the tiles about the whole choice; it describes the group */
		hint?: string;
		/** The chosen option's `value`; empty while none is. Bindable: `bind:value` */
		value?: string;
		/** Called when the visitor chooses a tile, with its value, after `value` has updated */
		onchange?: (value: string) => void;
		/** A picture of each option, drawn above its label; decorative (hidden from a screen reader), so the label names the option. A tile with one stacks its picture over its mark and label */
		preview?: Snippet<[PickOption]>;
		/** The radios' shared name, which a form sends the value under; a unique one by default */
		name?: string;
		/** The group's id; a unique one by default */
		id?: string;
		[key: `data-${string}`]: string | undefined;
		[key: symbol]: Attachment<HTMLFieldSetElement> | false | null | undefined;
	}
</script>

<script lang="ts">
	import '../core/focus.css';

	const uid = $props.id();

	let {
		legend,
		options,
		hint,
		value = $bindable(''),
		onchange,
		preview,
		name = `${uid}-pick`,
		id = `${uid}-group`,
		// What is left can only be data-*, aria-* and {@attach}: the type allows nothing else
		...passthrough
	}: PickOneProps = $props();

	const describedBy = $derived(
		[hint && `${id}-hint`, passthrough['aria-describedby']].filter(Boolean).join(' ') || undefined
	);
</script>

<fieldset {...passthrough} class="dc-pick" data-dc="pick" {id} aria-describedby={describedBy}>
	<legend class="dc-pick__legend">{legend}</legend>
	<div class="dc-pick__tiles">
		{#each options as option, index (option.value)}
			<label
				class={[
					'dc-pick__tile',
					preview && 'dc-pick__tile--preview',
					option.disabled && 'dc-pick__tile--disabled'
				]}
				data-dc-focus="within"
			>
				<input
					class="dc-pick__input"
					type="radio"
					{name}
					value={option.value}
					disabled={option.disabled}
					aria-describedby={option.hint ? `${id}-hint-${index}` : undefined}
					bind:group={value}
					onchange={() => onchange?.(option.value)}
				/>
				{#if preview}
					<span class="dc-pick__preview" aria-hidden="true">{@render preview(option)}</span>
				{/if}
				<span class="dc-pick__mark" aria-hidden="true"></span>
				<span class="dc-pick__text">
					<span class="dc-pick__label">{option.label}</span>
					{#if option.hint}
						<span class="dc-pick__hint" id="{id}-hint-{index}">{option.hint}</span>
					{/if}
				</span>
			</label>
		{/each}
	</div>
	{#if hint}<p class="dc-pick__hint dc-pick__hint--group" id="{id}-hint">{hint}</p>{/if}
</fieldset>

<style>
	.dc-pick,
	.dc-pick__tile {
		box-sizing: border-box;
	}

	/* A fieldset's own border, padding and shrink-to-content width are the browser's: none here */
	.dc-pick {
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.dc-pick__legend {
		padding: 0;
		margin-block-end: var(--dc-field-gap);
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	/* Tiles share the row and wrap; where two of the least width don't fit, they stack. The
	   least is capped by the row, so one tile never runs past a narrow container */
	.dc-pick__tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--dc-pick-tile-min)), 1fr));
		gap: var(--dc-pick-gap);
		container-type: inline-size;
	}

	/* Large text on a phone: a label's longest word needs the room the tile's padding and mark
	   gap take, so both shrink to the smallest space; the mark and the bar stay */
	@container (width < 12rem) {
		.dc-pick__tile {
			--dc-pick-padding-inline: var(--dc-space-xs);
			--dc-pick-mark-gap: var(--dc-space-xs);
		}
	}

	.dc-pick__tile {
		--dc-focus-host-edge: var(--dc-hairline-width);
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: var(--dc-pick-mark-gap);
		min-inline-size: 0;
		min-block-size: var(--dc-target-min);
		padding: var(--dc-pick-padding-block) var(--dc-pick-padding-inline);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dc-border);
		border-radius: 0;
		background: var(--dc-surface-raised);
		color: var(--dc-text-strong);
		font: var(--dc-type-label);
		cursor: pointer;
		transition:
			border-color var(--dc-dur-state) ease-out,
			background-color var(--dc-dur-state) ease-out;
	}

	/* The radio is the whole tile, invisible: the click, the keyboard and the screen reader are its */
	.dc-pick__input {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
		appearance: none;
	}

	/* A picture sits above the label, both centred, and the mark moves to the tile's corner (a
	   check in the corner, as a card has one), so a tile is no taller than its picture and name */
	.dc-pick__tile--preview {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-field-gap);
		align-content: start;
		justify-items: center;
		text-align: center;
	}

	.dc-pick__tile--preview .dc-pick__mark {
		position: absolute;
		inset-block-start: var(--dc-space-xs);
		inset-inline-end: var(--dc-space-xs);
		margin: 0;
	}

	.dc-pick__preview {
		display: flex;
		justify-content: center;
	}

	/* The mark: a square box, with a check in it while chosen. It stands on the label's first line */
	.dc-pick__mark {
		position: relative;
		flex: none;
		box-sizing: border-box;
		inline-size: var(--dc-pick-mark-size);
		block-size: var(--dc-pick-mark-size);
		margin-block-start: calc((1lh - var(--dc-pick-mark-size)) / 2);
		border-width: var(--dc-pick-mark-border);
		border-style: solid;
		border-color: var(--dc-border-strong);
	}

	.dc-pick__mark::before {
		position: absolute;
		inset: 0;
		background: currentColor;
		clip-path: var(--dc-pick-check-shape);
		content: '';
		visibility: hidden;
	}

	.dc-pick__text {
		display: flex;
		flex-direction: column;
		gap: var(--dc-field-gap);
		min-inline-size: 0;
	}

	/* A word longer than the tile breaks inside it, hyphenated where the language allows */
	.dc-pick__label {
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		overflow-wrap: break-word;
		hyphens: auto;
	}

	.dc-pick__hint {
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
		letter-spacing: normal;
		text-transform: none;
	}

	/* The group's hint: under the tiles, at the measure */
	.dc-pick__hint--group {
		max-inline-size: var(--dc-measure);
		margin: var(--dc-field-gap) 0 0;
	}

	@media (hover: hover) {
		.dc-pick__tile:not(.dc-pick__tile--disabled, :has(:checked)):hover {
			border-color: var(--dc-link);
		}
	}

	/* Chosen: the accent-alt edge and tint, a bar at the start (the card's edge) and a check in the
	   mark. The bar is drawn inside the padding box, so no border changes width and nothing shifts */
	.dc-pick__tile:has(:checked) {
		border-color: var(--dc-rule-accent);
		background: color-mix(
			in srgb,
			var(--dc-accent-alt) var(--dc-pick-tint),
			var(--dc-surface-raised)
		);
	}

	.dc-pick__tile:has(:checked)::before {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		inline-size: var(--dc-pick-edge);
		background: var(--dc-rule-accent);
		content: '';
	}

	.dc-pick__tile:has(:checked) .dc-pick__mark {
		border-color: var(--dc-text-strong);
	}

	.dc-pick__tile:has(:checked) .dc-pick__mark::before {
		visibility: visible;
	}

	/* Cannot be chosen: a dashed line, muted text, and nothing answers the pointer */
	.dc-pick__tile--disabled {
		border-style: dashed;
		border-color: var(--dc-text-muted);
		color: var(--dc-text-muted);
		cursor: not-allowed;
	}

	.dc-pick__tile--disabled .dc-pick__mark {
		border-color: var(--dc-text-muted);
	}

	@media (prefers-reduced-motion: reduce) {
		.dc-pick__tile {
			transition: none;
		}
	}

	/* The visitor's own colours: a tile is Canvas in a CanvasText line; the chosen one keeps a
	   Highlight line and bar, and its mark is a Highlight fill with a HighlightText check (design.md
	   §3.4); disabled is GrayText (dashed), and chosen and disabled a GrayText fill with a Canvas check */
	@media (forced-colors: active) {
		.dc-pick__tile {
			border-color: var(--dc-control-forced-line);
			background: var(--dc-control-forced-off);
			color: var(--dc-control-forced-line);
		}

		.dc-pick__mark {
			border-color: var(--dc-control-forced-line);
		}

		.dc-pick__mark::before {
			forced-color-adjust: none;
			background: var(--dc-control-forced-on-text);
		}

		.dc-pick__tile:has(:checked) {
			border-color: var(--dc-control-forced-on);
			background: var(--dc-control-forced-off);
		}

		.dc-pick__tile:has(:checked)::before {
			forced-color-adjust: none;
			background: var(--dc-control-forced-on);
		}

		.dc-pick__tile:has(:checked) .dc-pick__mark {
			forced-color-adjust: none;
			border-color: var(--dc-control-forced-on);
			background: var(--dc-control-forced-on);
		}

		.dc-pick__tile--disabled,
		.dc-pick__tile--disabled:has(:checked) {
			border-color: var(--dc-control-forced-disabled);
			color: var(--dc-control-forced-disabled);
		}

		.dc-pick__tile--disabled .dc-pick__mark {
			border-color: var(--dc-control-forced-disabled);
		}

		.dc-pick__tile--disabled:has(:checked)::before,
		.dc-pick__tile--disabled:has(:checked) .dc-pick__mark {
			background: var(--dc-control-forced-disabled);
		}

		.dc-pick__tile--disabled:has(:checked) .dc-pick__mark::before {
			background: var(--dc-control-forced-off);
		}

		.dc-pick__hint {
			color: inherit;
		}

		/* A picture is decoration: the label names the option, and a picture would not take the
		   visitor's colours */
		.dc-pick__preview {
			display: none;
		}
	}
</style>
