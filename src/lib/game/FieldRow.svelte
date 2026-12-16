<!--
@component
FieldRow: a row of fields with one action after them (a Find panel: a text field, two selects,
Search). Its children are `Field`s, in the order the page and the Tab key have them, and `action`
is the one trailing control, last in both. Where they fit one line the labels share one top, the
controls one line and one height, each hint stands directly under its own control, and the action
is level with the controls (never with the labels or the hints): a grid whose rows are the
label, the control, the hint and the error, which each `Field` joins by a subgrid inside this
piece only (a `Field` is unchanged anywhere else). The fields keep the Field's least width and
grow; where they do not fit one line they wrap into rows, the action last; where there is room
for one column (a phone) each field is the row's width, its hint under it, then the action at
the row's width. It needs no script, and the order a screen reader hears (label, control, hint)
is the Field's own.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface FieldRowProps {
		/** The fields: `Field`s (a text field, selects), in order */
		children: Snippet;
		/** The one trailing control, level with the fields' controls: a button */
		action?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { children, action, ...passthrough }: FieldRowProps = $props();
</script>

<div {...passthrough} class="dcg-fieldrow" data-dc="field-row">
	<div class="dcg-fieldrow__grid">
		{@render children()}
		{#if action}
			<div class="dcg-fieldrow__action">
				<div class="dcg-fieldrow__control">{@render action()}</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.dcg-fieldrow {
		container-type: inline-size;
		min-inline-size: 0;
	}

	/* A column is the Field's least width and grows; what does not fit goes to the next line. Four
	   rows to a line (label, control, hint, error) and a gap between lines, which is the margin a
	   field and the action keep under their last row (and the grid takes back at its end) */
	.dcg-fieldrow__grid {
		--_line-gap: var(--dc-space-md);

		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--dcg-fieldrow-min)), 1fr));
		column-gap: var(--dc-space-md);
		row-gap: 0;
		margin-block-end: calc(-1 * var(--_line-gap));
	}

	.dcg-fieldrow__grid > :global([data-dc='field']),
	.dcg-fieldrow__action {
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
		row-gap: 0;
		margin-block-end: var(--_line-gap);
		min-inline-size: 0;
		/* A subgrid cannot be a size container: the Field's own narrow rules read the row's width,
		   which is the field's where the row is one column (a phone, large text) */
		container-type: normal;
	}

	.dcg-fieldrow__grid > :global([data-dc='field']) :global(.dc-field__label) {
		grid-row: 1;
		margin-block-end: var(--dc-field-label-gap);
	}

	.dcg-fieldrow__grid > :global([data-dc='field']) :global(.dc-field__line) {
		grid-row: 2;
	}

	.dcg-fieldrow__grid > :global([data-dc='field']) :global(.dc-field__hint) {
		grid-row: 3;
		margin-block-start: var(--dc-field-gap);
	}

	.dcg-fieldrow__grid > :global([data-dc='field']) :global(.dc-field__error) {
		grid-row: 4;
		margin-block-start: var(--dc-field-gap);
	}

	/* The action stands on the controls' row, the label's row above it empty */
	.dcg-fieldrow__control {
		display: flex;
		grid-row: 2;
		align-items: start;
	}

	/* The face of a filled button is what is level with the controls: it is moved down by the half
	   of its plate's offset the box keeps above it, and the plate hangs below */
	.dcg-fieldrow__control:has(:global(.dc-button:not(.dc-button--outline))) {
		translate: 0 calc(var(--dc-button-plate-offset) / 2);
	}

	/* One column (a phone): the action is the row's width */
	@container (width < 30rem) {
		.dcg-fieldrow__action {
			--dc-button-min-width: 100%;
		}

		.dcg-fieldrow__control {
			flex-direction: column;
			align-items: stretch;
		}
	}

	/* Large text on a small phone: the button gives its mark's room and its padding to its word, as
	   a button in a panel that narrow does, so the word is never cut ("SEARC/H") */
	@container (width < 15rem) {
		.dcg-fieldrow__action {
			--dc-button-padding-inline: var(--dc-space-sm);
			--dc-button-mark-display: var(--dcg-button-mark-none);
			--dc-button-mark-gap: var(--dcg-here);
		}
	}
</style>
