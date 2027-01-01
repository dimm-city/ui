<!--
@component
Fold: a part of a panel that opens and shuts (a list's filters, a group of rows). A
`details`, so it opens and shuts without scripts; its `summary` is a row, its `title` and
`meta` as a ListRow's, with a glyph at its end that says which way it is (a chevron to the
side when shut, down when open or up with `openChevron="up"`). `lead` is the game's glyph at
its start. `level` makes the title a heading of that level (inside
the summary) so that a reader can jump between folds by heading; the look is the same.

`empty`: the row is an empty slot (a `Slot`'s dashed line and sunk well, `lead` in its number's
column): the slots the catalog has nothing for, folded into one ("8 slots with nothing in the
catalog", its `meta` which they are).

What it holds stands in the panel's padding (a form's fields, a few lines), or, `flush`, runs
to the panel's edges (rows, groups of rows: they need no padding of their own).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface FoldProps {
		/** The row's name: what opens */
		title: string;
		/**
		 * The title is a heading of this level inside the summary (a Fold that is the name of
		 * something a reader jumps to by heading: an ability, a link); without it the title is plain
		 * text. The look is the same
		 */
		level?: 2 | 3 | 4 | 5 | 6;
		/** Facts, in a short line: "None in force", "Your specialty · 3 learned" */
		meta?: string;
		/** Open. Bindable: `bind:open` follows the reader's presses, and the app can open or shut it */
		open?: boolean;
		/** Where the chevron points while open. Defaults to down. */
		openChevron?: 'down' | 'up';
		/** What it holds runs to the panel's edges: rows, or groups of rows */
		flush?: boolean;
		/** At the row's start: the game's glyph */
		lead?: Snippet;
		/** The row is an empty slot, in a body of Slots: the slots with nothing to choose */
		empty?: boolean;
		/** What it holds */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import { untrack } from 'svelte';

	let {
		title,
		meta,
		level,
		open = $bindable(false),
		openChevron = 'down',
		flush = false,
		lead,
		empty = false,
		children,
		...passthrough
	}: FoldProps = $props();

	const id = $props.id();

	// A press made before the page's scripts ran has opened or shut the element the server drew,
	// and `bind:open` would write the server's state over it as it hydrates. This runs before
	// the binding and takes the element's state. In the browser the element is not there yet
	$effect.pre(() => {
		const drawn = document.getElementById(id) as HTMLDetailsElement | null;
		if (drawn) untrack(() => (open = drawn.open));
	});

	// Set by the first press: a fold that is open from the start does not animate as the page loads
	let pressed = $state(false);
</script>

<details
	{...passthrough}
	class={['dcg-fold', empty && 'dcg-fold--empty', pressed && 'dcg-fold--pressed']}
	data-dc="fold"
	{id}
	data-dc-atomic={empty ? '' : undefined}
	bind:open
>
	<summary class="dcg-fold__row" data-dc-focus onclick={() => (pressed = true)}>
		{#if lead}<span class="dcg-fold__lead" data-dc-lead>{@render lead()}</span>{/if}
		<span class="dcg-fold__text">
			<svelte:element this={level ? `h${level}` : 'span'} class="dcg-fold__title" data-dc-title>
				{title}
			</svelte:element>
			{#if meta}<span class="dcg-fold__meta">{meta}</span>{/if}
		</span>
		<span
			class={['dcg-fold__trail', openChevron === 'up' && 'dcg-fold__trail--up']}
			aria-hidden="true"
		>
			<i class="dcg-fold__mark dcg-fold__when-shut" data-dc-mark="chevron"></i>
			<i class="dcg-fold__mark dcg-fold__when-open" data-dc-mark="chevron"></i>
		</span>
	</summary>
	<div class={['dcg-fold__body', flush && 'dcg-fold__body--flush']}>
		{@render children()}
	</div>
</details>

<style>
	.dcg-fold {
		container-type: inline-size;
		min-inline-size: 0;
	}

	/* The summary is a row: a ListRow's look, its focus marks inside it */
	.dcg-fold__row {
		--dc-focus-host-edge: calc(-1 * (var(--dc-focus-room) + var(--dc-focus-offset)));
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		/* As a ListRow's: the glyph and the chevron beside the title's first line (L16) */
		align-items: start;
		align-content: center;
		column-gap: var(--dc-space-sm);
		min-block-size: var(--dcg-row-min-height);
		padding: var(--dc-space-sm) var(--dcg-row-padding-inline);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		box-sizing: border-box;
		color: var(--dc-text-body);
		list-style: none;
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	.dcg-fold__row::-webkit-details-marker {
		display: none;
	}

	.dcg-fold__row:has(> .dcg-fold__lead) {
		grid-template-columns: auto minmax(0, 1fr) auto;
	}

	.dcg-fold__lead {
		display: grid;
		place-items: center;
		min-inline-size: var(--dc-space-lg);
		min-block-size: var(--dcg-title-line);
		color: var(--dc-text-muted);
	}

	.dcg-fold__text {
		display: flex;
		flex-direction: column;
		/* A title and its meta: the rhythm's smallest step (S5) */
		gap: var(--dcg-gap-meta);
		min-inline-size: 0;
	}

	.dcg-fold__title {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dcg-type-value);
		overflow-wrap: break-word;
	}

	.dcg-fold__meta {
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-fold__trail {
		--_open-angle: 90deg;
		display: grid;
		align-items: center;
		min-block-size: var(--dcg-title-line);
		color: var(--dc-text-muted);
	}

	.dcg-fold__trail--up {
		--_open-angle: -90deg;
	}

	/* Both the open mark and the start of the closing animation use the same angle. */
	.dcg-fold__mark {
		display: block;
		inline-size: var(--dcg-mark-size);
		block-size: var(--dcg-mark-size);
		background: currentColor;
		clip-path: var(--dcg-mark-chevron);
	}

	.dcg-fold__when-open {
		rotate: var(--_open-angle);
	}

	/* An empty slot: a Slot's dashed line and well, the glyph in its number's column; in a body
	   of Slots it takes a whole line */
	.dcg-fold--empty {
		grid-column: 1 / -1;
	}

	.dcg-fold--empty .dcg-fold__row {
		min-block-size: var(--dcg-slot-min-height);
		padding-inline-start: 0;
		border: var(--dcg-slot-empty-line);
		background: var(--dcg-surface-well);
	}

	/* Its number column runs the socket's height; the glyph stands beside the title's line */
	.dcg-fold--empty .dcg-fold__lead {
		align-self: stretch;
		align-content: start;
		grid-auto-rows: var(--dcg-title-line);
		padding-block-start: var(--dc-space-sm);
		inline-size: min(var(--dcg-slot-index-width), 18%);
		margin-block: calc(-1 * var(--dc-space-sm));
		border-inline-end: var(--dcg-slot-empty-line);
	}

	/* The glyph says which way it is */
	.dcg-fold:not([open]) .dcg-fold__when-open,
	.dcg-fold[open] .dcg-fold__when-shut {
		display: none;
	}

	@media (hover: hover) {
		.dcg-fold__row:hover {
			background: color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), transparent);
		}
	}

	.dcg-fold__row:active {
		background: color-mix(in srgb, var(--dc-link) var(--dcg-press-tint), transparent);
	}

	/* What it holds: a form's fields or a few lines, in the panel's padding */
	.dcg-fold__body {
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-md);
		padding: var(--dcg-panel-padding);
	}

	.dcg-fold__body--flush {
		gap: 0;
		padding: 0;
	}

	/* A press turns the chevron to its new way. What the fold holds drops into place as it fades
	   in, and goes back up as it fades out: opening takes the longer time, shutting the shorter */
	@media (prefers-reduced-motion: no-preference) {
		.dcg-fold--pressed[open] .dcg-fold__when-open {
			animation: dcg-fold-open var(--dc-dur-overlay) var(--dc-ease-enter);
		}

		.dcg-fold--pressed:not([open]) .dcg-fold__when-shut {
			animation: dcg-fold-shut var(--dc-dur-enter) var(--dc-ease-enter);
		}

		.dcg-fold--pressed[open] > .dcg-fold__body {
			animation: dcg-fold-body var(--dc-dur-overlay) var(--dc-ease-enter);
		}

		/* Shutting: it stays on the page until it has gone. A browser that does not give a
		   `details` this part (or cannot hold it there) shuts the fold at once */
		.dcg-fold--pressed:not([open])::details-content {
			opacity: 0;
			translate: 0 calc(-1 * var(--dc-space-xs));
			transition:
				opacity var(--dc-dur-enter) var(--dc-ease-exit),
				translate var(--dc-dur-enter) var(--dc-ease-exit),
				content-visibility var(--dc-dur-enter) allow-discrete;
		}
	}

	@keyframes dcg-fold-open {
		from {
			rotate: 0deg;
		}
	}

	@keyframes dcg-fold-shut {
		from {
			rotate: var(--_open-angle);
		}
	}

	@keyframes dcg-fold-body {
		from {
			opacity: 0;
			translate: 0 calc(-1 * var(--dc-space-sm));
		}
	}

	.dcg-fold__body > :global(p) {
		margin: 0;
	}

	/* Large text on a phone: the glyph and the padding give their room to the words */
	@container (width < 15rem) {
		.dcg-fold__row {
			padding-inline: var(--dcg-inset-narrow);
		}

		.dcg-fold__lead {
			display: none;
		}

		.dcg-fold__row:has(> .dcg-fold__lead) {
			grid-template-columns: minmax(0, 1fr) auto;
		}

		.dcg-fold__body:not(.dcg-fold__body--flush) {
			padding-inline: var(--dcg-inset-narrow);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-fold__row {
			transition: none;
		}
	}

	/* Forced colours: the chevron in the text's colour, as a ListRow's */
	@media (forced-colors: active) {
		.dcg-fold__mark {
			forced-color-adjust: none;
			background: var(--dc-control-forced-line);
		}
	}
</style>
