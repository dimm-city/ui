<!--
@component
ActionBar: the row of a form's buttons (Back, Save), or of a selection's (`bulk`: "1 chosen",
Publish, Delete). The last child of its form, after the form's panels, never inside one. One row
of two to five targets on the panel's band; with large text it takes a second row, never a cut
word: a button keeps its words on its line, and what does not fit goes under it.

Snippets: `start` (the way back), `grow` (what takes the room between: a count, a picker) and
`end` (the main action, at the row's end). A `Picker` in `grow` fills it; under 30rem of bar it
draws its count and caret, its name heard and not drawn (the step's own head draws it). It draws itself; where it stands (at the window's foot
while its form is in view, in the menu's place on a phone) is the frame's. A bar sticks only
where its one row fits: the bar works out `--dcg-actionbar-foot`, the frame's `inset-block-end`
for it, from the width its row takes (`--dcg-actionbar-needs`: 14rem, a `bulk` bar's 22.5rem,
or `needs`) and the window's, less what the frame takes beside it (`--dcg-actionbar-beside`, which the frame sets): 0 where
the row fits, and far below the window where it does not, which leaves the bar in the flow.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ActionBarProps {
		/** A selection's actions, rather than a form's buttons */
		bulk?: boolean;
		/** The width its one row takes (a CSS length), for the frame that places it */
		needs?: string;
		/** At the start: the way back */
		start?: Snippet;
		/** Between: a count, a picker; it takes the room */
		grow?: Snippet;
		/** At the end: the main action */
		end?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { bulk = false, needs, start, grow, end, ...passthrough }: ActionBarProps = $props();
</script>

<div
	{...passthrough}
	class={['dcg-actionbar', bulk && 'dcg-actionbar--bulk']}
	data-dc="action-bar"
	style:--dcg-actionbar-needs={needs}
>
	{#if start}{@render start()}{/if}
	{#if grow}<div class="dcg-actionbar__grow">{@render grow()}</div>{/if}
	{#if end}<div class="dcg-actionbar__end">{@render end()}</div>{/if}
</div>

<style>
	.dcg-actionbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		min-block-size: var(--dcg-menu-bar-height);
		/* The surface's one inset at both ends, as a panel's (S2) */
		padding-block: var(--dc-space-xs);
		/* The surface's inset, the narrow one where the bar is under 15rem, as a panel's: a bar is
		   its own size container, so the step is a clamp of its own width (a percentage of the form's,
		   which is its width) */
		padding-inline: clamp(var(--dcg-inset-narrow), (100% - 15rem) * 100, var(--dcg-inset));
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-line);
		box-sizing: border-box;
		background: var(--dcg-surface-panel-raised);
		container: dcg-actionbar / inline-size;
		/* Where it sticks it is one row high, never more: in a window too narrow for its row the
		   offset is far below the window, which leaves the bar in the flow, at its form's end.
		   Lengths in rem, so the browser's text size and a larger root both count */
		--dcg-actionbar-foot: min(
			var(--dcg-here),
			calc(
				(var(--dcg-window) - var(--dcg-actionbar-beside) - var(--dcg-actionbar-needs)) *
					var(--dcg-far)
			)
		);
	}

	.dcg-actionbar--bulk {
		--dcg-actionbar-needs: var(--dcg-actionbar-needs-bulk);
	}

	/* A button keeps its words on a line; what does not fit beside it goes under it */
	.dcg-actionbar :global([data-dc='button']) {
		flex: none;
		max-inline-size: 100%;
	}

	/* The quiet way out (Cancel, Keep) and a selection's actions: in the tab face */
	.dcg-actionbar :global([data-dc='quiet-link']) {
		/* A verb, kept whole as a button's words are: never held to the bar's width */
		--dcg-quiet-link-words-max: none;
		max-inline-size: none;
		padding-inline: var(--dc-space-sm);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
	}

	/* A link at the start or the end of its row keeps its 8px target padding outside the inset, so its
	   words start (or end) on the surface's inset (S2) */
	.dcg-actionbar :global([data-dc='quiet-link']:first-child) {
		margin-inline-start: calc(-1 * var(--dc-space-sm));
	}

	.dcg-actionbar :global([data-dc='quiet-link']:last-child) {
		margin-inline-end: calc(-1 * var(--dc-space-sm));
	}

	.dcg-actionbar__grow {
		display: flex;
		flex: 1 1 auto;
		align-items: center;
		min-inline-size: 0;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono);
		font-variant-numeric: tabular-nums;
	}

	.dcg-actionbar__end {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		margin-inline-start: auto;
		max-inline-size: 100%;
	}

	/* A narrow bar (a phone): the buttons sit closer */
	@container dcg-actionbar (width < 30rem) {
		/* The builder's row (back, picker, next, the main action) is one row down to 320px: the gaps
		   close to the least step, and the picker takes the room that is left, not the room its
		   words would like, so the end group never goes under it */
		.dcg-actionbar__end {
			gap: var(--dc-space-xs);
		}

		.dcg-actionbar__grow:has(> :global([data-dc='picker'])) {
			flex-basis: 0;
		}

		.dcg-actionbar :global([data-dc='picker']) {
			--dcg-picker-padding-inline: var(--dc-space-sm);
		}

		.dcg-actionbar :global([data-dc='button']) {
			--dc-button-padding-inline: var(--dc-space-md);
		}

		/* A Picker with a count keeps the count and its caret, and its name is heard, not drawn:
		   the step's own head draws it */
		.dcg-actionbar :global([data-dc='picker']:has(.dcg-picker__count) .dcg-picker__label) {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}

	/* Large text on a small phone: a picker keeps its own width and the end group goes under it, as
	   large text always did (below this width one row has no room for a readable picker); 320px at
	   the usual size is the least width a builder's row holds */
	@container dcg-actionbar (width < 14rem) {
		.dcg-actionbar__grow:has(> :global([data-dc='picker'])) {
			flex-basis: auto;
		}
	}

	/* A very narrow bar (large text on a small phone): its button draws no mark (a Back's either), as a button in a
	   panel that narrow does, so the mark never takes a line of its own under the word */
	@container dcg-actionbar (width < 15rem) {
		/* A verb at 14px, doubled, is as wide as the bar: its tracking goes before a word of it
		   breaks, as a panel's title does */
		.dcg-actionbar :global([data-dc='quiet-link']) {
			letter-spacing: 0;
		}

		.dcg-actionbar :global([data-dc='button']) {
			--dc-button-mark: var(--dcg-button-mark-none);
			--dc-button-mark-back: var(--dcg-button-mark-none);
			--dc-button-mark-gap: var(--dcg-here);
		}
	}
</style>
