<!--
@component
Picker: where you are in a series, as a boxed control that opens the way to the rest ("09 / 13
Abilities", a caret at its end): a form's step picker in an ActionBar's `grow`, between the way
back and the way on. It fills the room it is given. A link (`href`: the map of the steps) or a
button (`onclick`, with `expanded` and `controls` where it opens a list of the page's own). The
count is in the meta face, the name in the tab face, and the whole box is the target.
-->
<script lang="ts" module>
	export interface PickerProps {
		/** What is shown: the current step's name ("Abilities") */
		label: string;
		/** Where it stands in the series, before the name: "09 / 13" */
		count?: string;
		/** A link: the address of the way to the rest (the map of the steps) */
		href?: string;
		/** A button: what it does (opens a list) */
		onclick?: (event: MouseEvent) => void;
		/** A button's list is open */
		expanded?: boolean;
		/** The id of the list a button opens */
		controls?: string;
		/** The control's name for a screen reader, where the words shown are not enough
		 *  ("Step 9 of 13, Abilities: all steps") */
		'aria-label'?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let {
		label,
		count,
		href,
		onclick,
		expanded,
		controls,
		'aria-label': ariaLabel,
		...passthrough
	}: PickerProps = $props();
</script>

{#snippet inside()}
	{#if count}<span class="dcg-picker__count" data-dc-meta>{count}</span>{/if}
	<span class="dcg-picker__label">{label}</span>
	<i class="dcg-picker__mark" data-dc-mark="chevron" aria-hidden="true"></i>
{/snippet}

{#if href !== undefined}
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		{...passthrough}
		class="dcg-picker"
		data-dc="picker"
		data-dc-focus
		{href}
		aria-label={ariaLabel}
	>
		{@render inside()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<button
		{...passthrough}
		type="button"
		class="dcg-picker"
		data-dc="picker"
		data-dc-focus
		{onclick}
		aria-expanded={expanded}
		aria-controls={controls}
		aria-label={ariaLabel}
	>
		{@render inside()}
	</button>
{/if}

<style>
	/* A field's well, a button's height: the bar's controls stand one height (K2) */
	.dcg-picker {
		display: flex;
		flex: 1 1 auto;
		align-items: center;
		gap: var(--dc-space-sm);
		box-sizing: border-box;
		inline-size: 100%;
		min-inline-size: min-content;
		min-block-size: max(var(--dc-target-min), var(--dc-button-face-height));
		margin: 0;
		padding: var(--dc-space-xs) var(--dcg-picker-padding-inline, var(--dc-field-padding-inline));
		border-width: var(--dc-field-border-width);
		border-style: solid;
		border-color: var(--dc-border-strong);
		border-radius: 0;
		background: var(--dc-surface-sunken);
		color: var(--dc-text-strong);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-align: start;
		text-decoration: none;
		text-transform: uppercase;
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	.dcg-picker:hover {
		background: color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), var(--dc-surface-sunken));
	}

	.dcg-picker:active {
		background: color-mix(in srgb, var(--dc-link) var(--dcg-press-tint), var(--dc-surface-sunken));
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-picker {
			transition: none;
		}
	}

	/* The count is never cut: it and the caret are the picker's least width (the name, where it is
	   drawn, wraps or gives way first) */
	.dcg-picker__count {
		flex: none;
		white-space: nowrap;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		font-variant-numeric: tabular-nums;
		letter-spacing: var(--dcg-tracking-mono);
	}

	/* The name keeps its words: a long one wraps, never under the caret */
	.dcg-picker__label {
		flex: 1 1 auto;
		min-inline-size: 0;
		overflow-wrap: break-word;
	}

	/* At the end, with the name drawn or not */
	.dcg-picker__mark {
		flex: none;
		margin-inline-start: auto;
		inline-size: var(--dcg-mark-size);
		block-size: var(--dcg-mark-size);
		background: currentColor;
		clip-path: var(--dcg-mark-chevron);
		rotate: 90deg;
	}

	.dcg-picker[aria-expanded='true'] .dcg-picker__mark {
		rotate: -90deg;
	}

	@media (prefers-reduced-motion: no-preference) {
		/* The caret turns over as its list opens, and back, a little faster, as it shuts */
		.dcg-picker__mark {
			transition: rotate var(--dc-dur-enter) var(--dc-ease-enter);
		}

		.dcg-picker[aria-expanded='true'] .dcg-picker__mark {
			transition-duration: var(--dc-dur-overlay);
		}
	}

	@media (forced-colors: active) {
		.dcg-picker {
			border-color: var(--dc-control-forced-line);
		}

		.dcg-picker__mark {
			forced-color-adjust: none;
			background: var(--dc-control-forced-line);
		}
	}
</style>
