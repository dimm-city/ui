<!--
@component
Switch: a setting that is on or off (design.md §5.1: never a Button whose variant swaps). A
native checkbox with role="switch": Space toggles it, and a screen reader hears its label and
"on" or "off". The whole label is its target, at least 44px high, and holds the focus marks.

On is the link colour with the thumb at the end; off is the sunken surface with the thumb at the
start, so the state is a position as well as a colour. In forced colours on is a Highlight fill
with a HighlightText thumb, off is Canvas with a CanvasText line (§3.4).

`layout="inline"` (default): the track, then the label. `layout="row"`: a settings row, the
label and hint at the start and the track at the end.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { AriaAttributes } from 'svelte/elements';

	export interface SwitchProps extends AriaAttributes {
		/** The setting's name. It stays the same whether on or off */
		label: string;
		/** A line under the label that says what the setting does. A snippet may hold a link */
		hint?: string | Snippet;
		/** On. Bindable: `bind:checked` */
		checked?: boolean;
		/** Called when the visitor turns it on or off, with the new state */
		onchange?: (checked: boolean) => void;
		disabled?: boolean;
		/** `inline` (default): track, then label. `row`: label and hint at the start, track at the end */
		layout?: 'inline' | 'row';
		/** The control's id; a unique one by default */
		id?: string;
		name?: string;
		/** The value a form sends while it is on */
		value?: string;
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
		checked = $bindable(false),
		onchange,
		disabled = false,
		layout = 'inline',
		id = `${uid}-control`,
		name,
		value,
		// What is left can only be data-*, aria-* and {@attach}: the type allows nothing else
		...passthrough
	}: SwitchProps = $props();

	const hintId = $derived(`${id}-hint`);
	const describedBy = $derived(
		[hint && hintId, passthrough['aria-describedby']].filter(Boolean).join(' ') || undefined
	);
</script>

<div
	class={['dc-switch', layout === 'row' && 'dc-switch--row', disabled && 'dc-switch--disabled']}
	data-dc="switch"
>
	<label class="dc-switch__target" data-dc-focus="within">
		<span class="dc-switch__label">{label}</span>
		<input
			{...passthrough}
			class="dc-switch__track"
			type="checkbox"
			role="switch"
			{id}
			{name}
			{value}
			{disabled}
			aria-describedby={describedBy}
			bind:checked
			onchange={(event) => onchange?.((event.currentTarget as HTMLInputElement).checked)}
		/>
	</label>
	{#if hint}
		<p class="dc-switch__hint" id={hintId}>
			{#if typeof hint === 'string'}{hint}{:else}{@render hint()}{/if}
		</p>
	{/if}
</div>

<style>
	.dc-switch,
	.dc-switch__track {
		box-sizing: border-box;
	}

	.dc-switch {
		display: flex;
		flex-direction: column;
		gap: var(--dc-field-gap);
		min-width: 0;
	}

	/* The label and the track: one target, at least 44px high. Where the label's longest word and
	   the track don't fit side by side (large text on a phone), the track goes under the label */
	.dc-switch__target {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-switch-gap);
		align-self: flex-start;
		max-inline-size: 100%;
		min-block-size: var(--dc-target-min);
		color: var(--dc-text-strong);
		cursor: pointer;
	}

	/* The 44px comes from room round the track, so a one-line label is not centred in a taller box;
	   the hint takes that room back and stands directly under the label, as a Field's does */
	.dc-switch--row {
		--dc-switch-room: calc((var(--dc-target-min) - var(--dc-switch-track-height)) / 2);
	}

	.dc-switch--row .dc-switch__target {
		display: flex;
		align-self: stretch;
		justify-content: space-between;
		padding-block: var(--dc-switch-room);
		box-sizing: border-box;
	}

	.dc-switch--row .dc-switch__hint {
		margin-block-start: calc(-1 * var(--dc-switch-room));
	}

	/* The label is never narrower than its longest word, which decides where the track goes, nor
	   wider than its row (`max-inline-size` caps a flex item's automatic minimum): a word longer
	   than the whole row, 30 letters in a narrow box, breaks (`break-word`) instead of pushing the
	   page sideways. `anywhere` would break it too, but it makes the minimum one letter, and an
	   ordinary word would then break beside the track at 200% text on a phone */
	.dc-switch__label {
		flex: 1 1 0;
		max-inline-size: 100%;
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		overflow-wrap: break-word;
	}

	/* Inline: the track comes first */
	.dc-switch:not(.dc-switch--row) .dc-switch__label {
		order: 1;
	}

	.dc-switch--row .dc-switch__label {
		color: var(--dc-text-label);
	}

	.dc-switch__hint {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
		/* A word longer than the row breaks, and never widens the Switch */
		overflow-wrap: anywhere;
	}

	/* The track is the checkbox itself; the thumb is its ::before */
	.dc-switch__track {
		position: relative;
		flex: none;
		inline-size: var(--dc-switch-track-width);
		block-size: var(--dc-switch-track-height);
		margin: 0;
		border-width: var(--dc-switch-border-width);
		border-style: solid;
		border-color: var(--dc-border-strong);
		border-radius: 0;
		background: var(--dc-surface-sunken);
		color: var(--dc-text-muted);
		cursor: inherit;
		appearance: none;
		transition:
			background-color var(--dc-dur-state) ease-out,
			border-color var(--dc-dur-state) ease-out;
	}

	.dc-switch__track::before {
		position: absolute;
		inset-block: var(--dc-switch-thumb-inset);
		inset-inline-start: var(--dc-switch-thumb-inset);
		aspect-ratio: 1;
		background: currentColor;
		content: '';
		transition: translate var(--dc-dur-state) ease-out;
	}

	.dc-switch__track:checked {
		border-color: var(--dc-link);
		background: var(--dc-link);
		color: var(--dc-text-on-accent);
	}

	/* The thumb runs to the far end. It is as high as the track inside its borders and insets, so
	   it travels the track's width less its height */
	.dc-switch__track:checked::before {
		translate: calc(var(--dc-switch-track-width) - var(--dc-switch-track-height)) 0;
	}

	.dc-switch__track:dir(rtl):checked::before {
		translate: calc(var(--dc-switch-track-height) - var(--dc-switch-track-width)) 0;
	}

	@media (hover: hover) {
		.dc-switch:not(.dc-switch--disabled) .dc-switch__target:hover .dc-switch__track {
			border-color: var(--dc-link);
		}
	}

	/* Cannot be used: a dashed line, muted, and nothing answers the pointer */
	.dc-switch--disabled .dc-switch__target {
		color: var(--dc-text-muted);
		cursor: not-allowed;
	}

	.dc-switch__track:disabled {
		border-style: dashed;
		border-color: var(--dc-text-muted);
	}

	.dc-switch__track:disabled:checked {
		background: var(--dc-text-muted);
		color: var(--dc-surface-sunken);
	}

	@media (prefers-reduced-motion: reduce) {
		.dc-switch__track,
		.dc-switch__track::before {
			transition: none;
		}
	}

	/* The visitor's own colours: on is a Highlight fill with a HighlightText thumb, off is Canvas
	   with a CanvasText line and thumb; disabled is GrayText (dashed) */
	@media (forced-colors: active) {
		.dc-switch__track {
			forced-color-adjust: none;
			border-color: var(--dc-control-forced-line);
			background: var(--dc-control-forced-off);
			color: var(--dc-control-forced-line);
		}

		.dc-switch__track:checked {
			border-color: var(--dc-control-forced-on);
			background: var(--dc-control-forced-on);
			color: var(--dc-control-forced-on-text);
		}

		.dc-switch__track:disabled,
		.dc-switch__track:disabled:checked {
			border-color: var(--dc-control-forced-disabled);
			background: var(--dc-control-forced-off);
			color: var(--dc-control-forced-disabled);
		}
	}
</style>
