<!--
@component
ActionBar: the row of a form's buttons (Back, Save), or of a selection's (`bulk`: "1 chosen",
Publish, Delete). The last child of its form, after the form's panels, never inside one. One row
of two to five targets on the panel's band; with large text it takes a second row, never a cut
word: a button keeps its words on its line, and what does not fit goes under it.

Snippets: `start` (the way back), `grow` (what takes the room between: a count, a picker) and
`end` (the main action, at the row's end). It draws itself; where it stands (at the window's foot
while its form is in view, in the menu's place on a phone) is the frame's, which reads `needs`,
the width its one row takes, as `--dcg-actionbar-needs`.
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
		padding: var(--dc-space-xs) var(--dc-space-md) var(--dc-space-xs) var(--dc-space-sm);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-line);
		box-sizing: border-box;
		background: var(--dcg-surface-panel-raised);
		container: dcg-actionbar / inline-size;
	}

	/* A button keeps its words on a line; what does not fit beside it goes under it */
	.dcg-actionbar :global(.dc-button) {
		flex: none;
		max-inline-size: 100%;
	}

	/* The quiet way out (Cancel, Keep) and a selection's actions: in the tab face */
	.dcg-actionbar :global(.dcg-quiet-link) {
		padding-inline: var(--dc-space-sm);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-type-tab-tracking);
		text-transform: uppercase;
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
		.dcg-actionbar :global(.dc-button) {
			--dc-button-padding-inline: var(--dc-space-md);
		}
	}
</style>
