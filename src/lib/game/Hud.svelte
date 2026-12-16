<!--
@component
Hud: a row of status cells (HudCell) in the readout's frame: the Solo RPG's status row (Stability,
Kings, Roll, Cards, Aces, Tokens) and any game's match HUD (hit points, a round).

A `role="group"` named by `label`, round a definition list: each HudCell is one label and its
value, so a screen reader reads "Stability, 9 of 20, Danger". The cells wrap: each is at least
`--dcg-hud-cell-min` wide, as many as fit share a row, and large text on a phone puts them one
to a row. The row is never wider than `--dcg-hud-max-width`; a game that must keep one row at
360px sets `--dcg-hud-cell-min` smaller.

It is not a live region. A value that changes is announced where the game announces the rest
(one polite region for the whole game), so six cells never speak at once.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface HudProps {
		/** The cells: HudCell components */
		children: Snippet;
		/** The group's accessible name */
		label?: string;
	}
</script>

<script lang="ts">
	let { children, label = 'Game status' }: HudProps = $props();
</script>

<div class="dcg-hud" role="group" aria-label={label} data-dc="hud">
	<span class="dcg-hud__frame" data-augmented-ui="tl-clip br-clip border" aria-hidden="true"></span>
	<dl class="dcg-hud__cells" data-dc-set>{@render children()}</dl>
</div>

<style>
	.dcg-hud {
		position: relative;
		isolation: isolate;
		box-sizing: border-box;
		width: 100%;
		max-width: var(--dcg-hud-max-width);
		margin-inline: auto;
		padding: var(--dcg-hud-frame-width, var(--dcg-dialog-border-width));
		color: var(--dc-text-strong);
	}

	/* The frame, behind the cells */
	.dcg-hud__frame {
		--aug-border-all: var(--dcg-hud-frame-width, var(--dcg-dialog-border-width));
		--aug-border-bg: var(--dcg-hud-frame-line, var(--dcg-frame-border));
		--aug-tl: var(--dcg-hud-corner);
		--aug-br: var(--dcg-hud-corner);

		position: absolute;
		inset: 0;
		z-index: var(--dcg-z-behind);
		display: block;
		background: var(--dcg-hud-surface);
		box-shadow: var(--dcg-hud-shadow);
	}

	/* Inside a theme (paper, neon, system) the row takes that theme's overlay surface, so its
	   text keeps its contrast in a light look too */
	:global([data-dc-theme]) .dcg-hud__frame {
		background: var(--dc-surface-overlay);
	}

	/* One hairline at the start of every cell; each cell is drawn one hairline to the start, so
	   the list's edge clips the first of each row and a wrapped row has no stray line */
	.dcg-hud__cells {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--dcg-hud-cell-min)), 1fr));
		margin: 0;
		padding: 0;
		/* Clipped to the frame's inner corners (its chamfer less the border), so a cell's tint
		   and hairline never run past them */
		overflow: hidden;
		clip-path: polygon(
			var(--_cut) 0,
			100% 0,
			100% calc(100% - var(--_cut)),
			calc(100% - var(--_cut)) 100%,
			0 100%,
			0 var(--_cut)
		);
		--_cut: calc(var(--dcg-hud-corner) - 1px);
	}

	/* No cell alone on a last row (S9): a set of two to eight cells takes a number of columns that
	   leaves none, the most its width holds at --dcg-hud-cell-min (6.5rem) a cell: four cells are
	   four or two by two, never three and one; five and seven leave two or three on the last row.
	   One to a row where no such number fits. A game that sets --dcg-hud-cell-min sets
	   --dcg-hud-columns too; nine cells and more wrap as they fit */
	.dcg-hud {
		container: dcg-hud / inline-size;
	}

	.dcg-hud__cells:not(:has(> :global(:nth-child(9)))) {
		--_cols: 1;
		grid-template-columns: repeat(var(--dcg-hud-columns, var(--_cols)), minmax(0, 1fr));
	}

	.dcg-hud__cells:has(> :global(:only-child)) {
		--_cols: 1;
	}

	@container dcg-hud (width >= 13rem) {
		.dcg-hud__cells:has(> :global(:nth-child(2):last-child)) {
			--_cols: 2;
		}

		.dcg-hud__cells:has(> :global(:nth-child(4):last-child)) {
			--_cols: 2;
		}

		.dcg-hud__cells:has(> :global(:nth-child(6):last-child)) {
			--_cols: 2;
		}

		.dcg-hud__cells:has(> :global(:nth-child(8):last-child)) {
			--_cols: 2;
		}
	}

	@container dcg-hud (width >= 19.5rem) {
		.dcg-hud__cells:has(> :global(:nth-child(3):last-child)) {
			--_cols: 3;
		}

		.dcg-hud__cells:has(> :global(:nth-child(5):last-child)) {
			--_cols: 3;
		}

		.dcg-hud__cells:has(> :global(:nth-child(6):last-child)) {
			--_cols: 3;
		}
	}

	@container dcg-hud (width >= 26rem) {
		.dcg-hud__cells:has(> :global(:nth-child(4):last-child)) {
			--_cols: 4;
		}

		.dcg-hud__cells:has(> :global(:nth-child(7):last-child)) {
			--_cols: 4;
		}

		.dcg-hud__cells:has(> :global(:nth-child(8):last-child)) {
			--_cols: 4;
		}
	}

	@container dcg-hud (width >= 32.5rem) {
		.dcg-hud__cells:has(> :global(:nth-child(5):last-child)) {
			--_cols: 5;
		}
	}

	@container dcg-hud (width >= 39rem) {
		.dcg-hud__cells:has(> :global(:nth-child(6):last-child)) {
			--_cols: 6;
		}
	}

	@container dcg-hud (width >= 45.5rem) {
		.dcg-hud__cells:has(> :global(:nth-child(7):last-child)) {
			--_cols: 7;
		}
	}

	@container dcg-hud (width >= 52rem) {
		.dcg-hud__cells:has(> :global(:nth-child(8):last-child)) {
			--_cols: 8;
		}
	}

	/* Forced colours drop augmented-ui's frame: the row draws its own edge */
	@media (forced-colors: active) {
		.dcg-hud {
			border: var(--dcg-dialog-forced-border);
		}
	}
</style>
