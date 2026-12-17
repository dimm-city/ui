<!--
@component
StatBlock: a creature or an NPC, read at one glance. A sheet with both right corners cut and a
rail down its start: the name under a rule, a line of what it is (type, size, role), the strip
of its stats, then `children`, its traits and attacks. A heading (`h4` to `h6`) in the children is a section
label (TRAITS, EQUIPMENT), drawn with a pip and a rule under it; an `Entry` in the children
sits in the block flat, ruled off rather than boxed.

`title`: the creature's name, the block's heading; `level` its heading level (4 by default).
`meta`: the line of what it is ("Fodder, usually small to medium"). `stats`: its labelled values
(HP, Damage), drawn as a `StatStrip`. `children`: the traits and attacks, paragraphs and labels.

Ported from the plugin's `npc-stat` and `npc-stat-compact` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { StatStripItem } from './StatStrip.svelte';

	export interface StatBlockProps {
		/** The creature's name: the block's heading */
		title: string;
		/** The heading's level; 4 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** What it is, in a line (type, size, role) */
		meta?: string;
		/** Its labelled values (HP, Damage), in the order shown */
		stats?: StatStripItem[];
		/** Its traits and attacks */
		children?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';
	import StatStrip from './StatStrip.svelte';
	let { title, level = 4, meta, stats, children, ...passthrough }: StatBlockProps = $props();
</script>

<div {...passthrough} class="dcg-stat-block" data-dc="stat-block">
	<Sheet shape="var(--dcg-stat-block-shape)">
		<span class="dcg-stat-block__rail" aria-hidden="true"></span>
		<div class="dcg-stat-block__inner">
			<header class="dcg-stat-block__head">
				<svelte:element this={`h${level}`} class="dcg-stat-block__name">{title}</svelte:element>
				{#if meta}<p class="dcg-stat-block__meta">{meta}</p>{/if}
			</header>
			{#if stats?.length}<StatStrip {stats} />{/if}
			{#if children}
				<div class="dcg-stat-block__body">{@render children()}</div>
			{/if}
		</div>
	</Sheet>
</div>

<style>
	.dcg-stat-block {
		min-inline-size: 0;
		/* The shadow falls outside the sheet: room for it */
		padding-inline-end: var(--dcg-sheet-shadow-x);
		padding-block-end: var(--dcg-sheet-shadow-y);
	}

	/* The rail: the sheet's own shape, so the cuts take it too */
	.dcg-stat-block__rail {
		position: absolute;
		inset: var(--dcg-sheet-line-width);
		z-index: var(--dcg-z-sheet-fill);
		clip-path: var(--dcg-stat-block-shape);
		border-inline-start: var(--dcg-stat-block-rail-width) solid var(--dcg-hue-magenta);
		pointer-events: none;
	}

	.dcg-stat-block__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		/* The right corners are cut: the padding clears them by more than 2px */
		padding: var(--dc-space-sm) var(--dc-space-lg) var(--dc-space-lg);
		padding-inline-start: calc(var(--dcg-stat-block-rail-width) + var(--dc-space-md));
		color: var(--dc-text-body);
	}

	.dcg-stat-block__head {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-xs);
		padding-block-start: var(--dc-space-sm);
		border-block-start: var(--dcg-stat-block-rule-width) solid var(--dcg-hue-orange);
	}

	.dcg-stat-block__name {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	.dcg-stat-block__meta {
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-stat-block__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
		font: var(--dc-type-small);
	}

	.dcg-stat-block__body :global(p) {
		margin: 0;
		overflow-wrap: break-word;
	}

	.dcg-stat-block__body :global(strong) {
		color: var(--dc-text-strong);
	}

	/* A section label: a pip at its start, a rule under it */
	.dcg-stat-block__body :global(:is(h4, h5, h6):not(.dcg-entry__name)) {
		margin: var(--dc-space-xs) 0 0;
		padding: var(--dc-space-xs) 0 var(--dc-space-xs) var(--dc-space-sm);
		border-inline-start: var(--dcg-stat-block-rail-width) solid var(--dcg-hue-blue);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-hue-blue);
		color: var(--dcg-hue-blue);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	/* Its gear is part of the block, not a card laid on it: ruled off, not boxed */
	.dcg-stat-block__body :global(.dcg-entry) {
		--_shape: none;
		--_fill: transparent;
		--_line: transparent;
		--_rail: 0;
		--_rule: var(--dcg-entry-nested-rule-width);
		--_seam: 0;
		--_pad-start: 0;
		--_pad-end: 0;
		--dcg-sheet-shadow: transparent;
	}

	.dcg-stat-block__body :global(.dcg-entry__eyelet) {
		display: none;
	}

	@media (forced-colors: active) {
		.dcg-stat-block__rail {
			display: none;
		}

		.dcg-stat-block__inner {
			border-inline-start: var(--dcg-dialog-forced-border);
		}
	}
</style>
