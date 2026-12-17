<!--
@component
Callout: the book's editorial aside, a note set in the margin of the text. One shell, nine kinds,
each told by its silhouette, its edge and its label before a word is read. It is a `role="note"`.

`kind`: `note` (a player's rule; the default; chamfered, a blue rail), `warning` (a sign plate with
a hazard-stripe rail and a yellow tape label), `dm` (a file folder under a dark bar: for the
Dream Master only), `vibe` (the narrator's voice; long diagonals, violet all round), `origin` (a
backstory; a torn foot and a rubber stamp), `location` (a place written up; the same document in
teal), `visit` (a place to go; a wobbling outline ending in a signpost point, a pin on its label),
`example` (a sample; a ticket with a V cut from its edge), `read-aloud` (words to say at the
table: a speech bubble with a tail, in upright type). `label` replaces the word on the kind's
sticker (the kind's own name by default). `title` is an optional heading under the label, of
`level` (3 by default). The words are `children`: paragraphs, lists, a link.

Ported from the plugin's `alert`, `callout` and `dm-note` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type CalloutKind =
		'note' | 'warning' | 'dm' | 'vibe' | 'origin' | 'location' | 'visit' | 'example' | 'read-aloud';

	export interface CalloutProps {
		/** The words: paragraphs, a list, a link */
		children: Snippet;
		/** What the aside is, which gives it its shape, colour and label word; a note by default */
		kind?: CalloutKind;
		/** A heading under the label */
		title?: string;
		/** The word on the label, in place of the kind's own */
		label?: string;
		/** The title's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let { children, kind = 'note', title, label, level = 3, ...passthrough }: CalloutProps = $props();

	/** The word each kind wears on its label */
	const words: Record<CalloutKind, string> = {
		note: 'Note',
		warning: 'Warning',
		dm: 'Dream Master note',
		vibe: 'Vibe',
		origin: 'Origin',
		location: 'Location',
		visit: 'Visit',
		example: 'Example',
		'read-aloud': 'Read aloud'
	};
</script>

<div {...passthrough} class={['dcg-callout', `dcg-callout--${kind}`]} data-dc="callout" role="note">
	<Sheet shape="var(--_shape)" line="var(--_line)">
		<div class="dcg-callout__body">
			<p class="dcg-callout__label">{label ?? words[kind]}</p>
			{#if title}
				<svelte:element this={`h${level}`} class="dcg-callout__title">{title}</svelte:element>
			{/if}
			<div class="dcg-callout__text">{@render children()}</div>
		</div>
	</Sheet>
</div>

<style>
	.dcg-callout {
		/* Each kind sets its hue, its solid label colours, its silhouette and where its rail
		   starts and stops; the note's are the defaults */
		--_hue: var(--dcg-hue-blue);
		--_fill: var(--dcg-hue-blue-fill);
		--_on: var(--dcg-hue-blue-on);
		--_line: var(--_hue);
		--_shape: var(--dcg-callout-shape-note);
		--_rail-width: var(--dcg-callout-rail-width);
		/* An image, not a colour: the rail is a mark on the sheet, not the ground the words stand on */
		--_rail-fill: linear-gradient(var(--_hue), var(--_hue));
		--_rail-top: var(--dcg-callout-cut);
		--_rail-bottom: var(--dcg-callout-cut);
		--_pad-end: var(--dc-space-md);
		--_pad-bottom: var(--dc-space-md);
		min-inline-size: 0;
		/* The shadow of a printed sheet falls outside it: room for it */
		margin-block-end: var(--dcg-sheet-shadow-y);
		margin-inline-end: var(--dcg-sheet-shadow-x);
	}

	.dcg-callout--warning {
		--_hue: var(--dcg-hue-yellow);
		--_fill: var(--dcg-hue-yellow-fill);
		--_on: var(--dcg-hue-yellow-on);
		--_line: var(--dcg-sheet-line);
		--_shape: var(--dcg-callout-shape-warning);
		--_rail-width: var(--dcg-callout-rail-wide);
		--_rail-fill: repeating-linear-gradient(
			-45deg,
			var(--dcg-hue-yellow-fill) 0 var(--dcg-callout-stripe-width),
			var(--dcg-fill-ink) var(--dcg-callout-stripe-width) calc(2 * var(--dcg-callout-stripe-width))
		);
		--_rail-top: var(--dcg-callout-cut-wide);
		--_rail-bottom: var(--dcg-callout-cut-wide);
	}

	.dcg-callout--dm {
		--_hue: var(--dcg-hue-cyan);
		--_fill: var(--dcg-fill-ink);
		--_on: var(--dcg-hue-cyan-fill);
		--_line: var(--dcg-sheet-line);
		--_shape: var(--dcg-callout-shape-dm);
		--_rail-top: 0;
		--_rail-bottom: var(--dcg-callout-cut);
	}

	.dcg-callout--vibe {
		--_hue: var(--dcg-hue-violet);
		--_fill: var(--dcg-hue-violet-fill);
		--_on: var(--dcg-hue-violet-on);
		--_shape: var(--dcg-callout-shape-vibe);
		--_rail-width: 0px;
	}

	.dcg-callout--origin,
	.dcg-callout--location {
		--_shape: var(--dcg-callout-shape-torn);
		--_rail-top: 0;
		--_rail-bottom: var(--dc-space-xs);
		--_pad-bottom: var(--dc-space-lg);
	}

	.dcg-callout--origin {
		--_hue: var(--dcg-hue-orange);
		--_stamp: var(--dcg-hue-red);
	}

	.dcg-callout--location {
		--_hue: var(--dcg-hue-teal);
		--_stamp: var(--dcg-hue-teal);
	}

	.dcg-callout--visit {
		--_hue: var(--dcg-hue-green);
		--_fill: var(--dcg-hue-green-fill);
		--_on: var(--dcg-hue-green-on);
		--_shape: var(--dcg-callout-shape-visit);
		--_rail-top: var(--dc-space-xs);
		--_rail-bottom: var(--dc-space-xs);
		--_pad-end: calc(var(--dc-space-md) + var(--dcg-callout-point-depth));
	}

	.dcg-callout--example {
		--_hue: var(--dcg-hue-cyan);
		--_fill: var(--dcg-hue-yellow-fill);
		--_on: var(--dcg-hue-yellow-on);
		--_shape: var(--dcg-callout-shape-example);
		--_rail-top: 0;
		--_rail-bottom: 0;
		--_pad-end: calc(var(--dc-space-md) + var(--dcg-callout-cut-wide));
	}

	.dcg-callout--read-aloud {
		--_hue: var(--dcg-hue-amber);
		--_fill: var(--dcg-hue-amber-fill);
		--_on: var(--dcg-hue-amber-on);
		--_shape: var(--dcg-callout-shape-read-aloud);
		--_rail-top: 0;
		--_rail-bottom: var(--dcg-callout-tail-depth);
		--_pad-bottom: calc(var(--dc-space-md) + var(--dcg-callout-tail-depth));
	}

	.dcg-callout__body {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--dc-space-sm);
		min-inline-size: 0;
		padding-block: var(--dc-space-md) var(--_pad-bottom);
		padding-inline: calc(var(--dc-space-md) + var(--_rail-width)) var(--_pad-end);
		color: var(--dc-text-body);
	}

	/* The rail: a bar down the start edge, kept off the cut corners */
	.dcg-callout__body::before {
		content: '';
		position: absolute;
		inset-block: var(--_rail-top) var(--_rail-bottom);
		inset-inline-start: 0;
		inline-size: var(--_rail-width);
		background: var(--_rail-fill);
	}

	/* The label: a sticker, told by its word */
	.dcg-callout__label {
		position: relative;
		max-inline-size: 100%;
		margin: 0;
		padding: var(--dc-space-xs) var(--dc-space-sm);
		background: var(--_fill);
		color: var(--_on);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	/* The warning's is caution tape, a little askew, with an ink edge */
	.dcg-callout--warning .dcg-callout__label {
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: var(--dcg-fill-ink);
		transform: rotate(-1.5deg);
		transform-origin: left center;
	}

	/* The example's is a tag taped on */
	.dcg-callout--example .dcg-callout__label {
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: var(--dcg-fill-ink);
	}

	/* The origin's and the location's are rubber stamps: ink on the sheet, a worn ring round it */
	.dcg-callout--origin .dcg-callout__label,
	.dcg-callout--location .dcg-callout__label {
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: currentColor;
		outline: var(--dcg-sheet-line-width) dashed currentColor;
		outline-offset: var(--dcg-sheet-line-width);
		margin-block-start: var(--dc-space-xs);
		background: none;
		color: var(--_stamp);
		transform: rotate(-2deg);
		transform-origin: left center;
	}

	/* The visit's carries a pin, drawn (no glyph to fall back) */
	.dcg-callout--visit .dcg-callout__label::before {
		content: '';
		display: inline-block;
		inline-size: var(--dc-space-sm);
		block-size: var(--dc-space-sm);
		margin-inline-end: var(--dc-space-sm);
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: currentColor;
		border-radius: 50% 50% 50% 0;
		transform: rotate(-45deg);
	}

	/* The DM's is the bar across the top, its end rising as the folder's tab; the body is cut to
	   the folder so the bar stops at its edge */
	.dcg-callout--dm .dcg-callout__body {
		clip-path: var(--_shape);
		padding-block-start: 0;
	}

	.dcg-callout--dm .dcg-callout__label {
		justify-self: stretch;
		max-inline-size: none;
		margin-inline: calc(-1 * var(--dc-space-md));
		padding-block-start: calc(var(--dcg-callout-tab-depth) + var(--dc-space-xs));
		padding-inline: var(--dc-space-md);
		border-block-end-width: var(--dcg-sheet-line-width);
		border-block-end-style: solid;
		border-block-end-color: var(--_on);
	}

	.dcg-callout__title {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dcg-type-panel-title);
		overflow-wrap: break-word;
	}

	/* The words: the narrator's italic, but a read-aloud is said word for word, upright */
	.dcg-callout__text {
		display: grid;
		gap: var(--dc-space-sm);
		justify-self: stretch;
		min-inline-size: 0;
		max-inline-size: var(--dc-measure);
		font: var(--dcg-type-body);
		font-style: italic;
		text-wrap: pretty;
		overflow-wrap: break-word;
	}

	.dcg-callout--dm .dcg-callout__text {
		font: var(--dc-type-small);
		font-style: italic;
	}

	.dcg-callout--read-aloud .dcg-callout__text {
		font-style: normal;
	}

	.dcg-callout__text > :global(*) {
		margin: 0;
	}

	.dcg-callout__text :global(a) {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	.dcg-callout__text :global(ul),
	.dcg-callout__text :global(ol) {
		padding-inline-start: var(--dc-space-lg);
	}

	/* Forced colours: the rail and the sticker are drawn as lines, not fills */
	@media (forced-colors: active) {
		.dcg-callout__body::before {
			background: none;
			border-inline-start-width: var(--_rail-width);
			border-inline-start-style: solid;
			border-inline-start-color: currentColor;
		}

		.dcg-callout__label {
			border-width: var(--dcg-sheet-line-width);
			border-style: solid;
			border-color: currentColor;
		}

		.dcg-callout--dm .dcg-callout__body {
			clip-path: none;
		}
	}
</style>
