<!--
@component
Chip: a state in one or two words, in a small box (YOURS, SHARED, DRAFT). The mono face in
capitals on one line, the box's line in the text's colour.

`tone` says what kind of state: none (neutral, the muted text), `info` (the link colour),
`chosen` (strong text, the accent edge and the chosen tint), `warning`, `danger`, and `draft`
(a dashed line: not out in the open yet). The three that matter draw their own mark (a check, a
triangle, an octagon, as `HudCell`'s), so the state does not rest on colour; in forced colours
the system's text draws the words, the line and the mark, and a draft's line stays dashed. The
words say the state; the mark is decoration.
-->
<script lang="ts" module>
	export type ChipTone = 'info' | 'chosen' | 'warning' | 'danger' | 'draft';

	export interface ChipProps {
		/** The state, in a word or two */
		label: string;
		/** The kind of state; neutral by default */
		tone?: ChipTone;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { label, tone, ...passthrough }: ChipProps = $props();
</script>

<span {...passthrough} class={['dcg-chip', tone && `dcg-chip--${tone}`]} data-dc="chip">
	{#if tone === 'chosen' || tone === 'warning' || tone === 'danger'}
		<svg class="dcg-chip__mark" viewBox="0 0 24 24" aria-hidden="true">
			{#if tone === 'chosen'}
				<path d="M4 12.5 9.5 18 20 6.5" />
			{:else if tone === 'warning'}
				<path d="M12 3 22.5 20.5h-21Z M12 9.5v5 M12 17.5h.01" />
			{:else}
				<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8Z M12 7v6.5 M12 16.5h.01" />
			{/if}
		</svg>
	{/if}{label}
</span>

<style>
	/* A grid, its words in a track that is as wide as they are where there is room and gives way
	   where there is not: a word then wraps, and breaks only where no line holds it */
	.dcg-chip {
		display: inline-grid;
		grid-template-columns: minmax(0, max-content);
		align-items: center;
		gap: var(--dc-space-xs);
		min-block-size: var(--dc-space-lg);
		box-sizing: border-box;
		padding: var(--dcg-chip-padding);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: currentColor;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-type-mono-small-tracking);
		text-transform: uppercase;
		max-inline-size: 100%;
		overflow-wrap: break-word;
	}

	.dcg-chip:has(> svg) {
		grid-template-columns: auto minmax(0, max-content);
	}

	.dcg-chip--info {
		color: var(--dc-link);
	}

	.dcg-chip--chosen {
		color: var(--dc-text-strong);
		border-color: var(--dc-rule-accent);
		background: color-mix(in srgb, var(--dc-accent-alt) var(--dc-pick-tint), transparent);
	}

	.dcg-chip--warning {
		color: var(--dc-warning);
	}

	.dcg-chip--danger {
		color: var(--dc-danger);
	}

	/* Draft, Private: not out in the open yet */
	.dcg-chip--draft {
		border-style: dashed;
	}

	.dcg-chip__mark {
		flex: none;
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-chip-mark-stroke);
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
