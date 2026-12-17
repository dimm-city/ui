<!--
@component
GlanceTile: one fact to read at a glance, a big value under a small label (HP 14). A tile
on the wall: a frame, a label band with its top-right corner cut, the value centred under it,
and in the print look a hard shadow behind. Several sit side by side in a grid the caller makes.

`label`: what the value measures. `value`: a number or a few words; a figure is drawn in the
readout's digits, words in the name face.

Ported from the plugin's `at-a-glance-card` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	export interface GlanceTileProps {
		/** What the value measures (HP) */
		label: string;
		/** The value, a number or a few words */
		value: string | number;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';
	let { label, value, ...passthrough }: GlanceTileProps = $props();

	/** A figure (14, 1d4) is drawn in the readout's digits; words are not */
	const isFigure = $derived(/^[+\u2212-]?[\dd]+$/i.test(String(value).trim()));
</script>

<div {...passthrough} class="dcg-glance-tile" data-dc="glance-tile">
	<Sheet line="var(--dcg-hue-blue)">
		<dl class="dcg-glance-tile__body">
			<dt class="dcg-glance-tile__label">{label}</dt>
			<dd class={['dcg-glance-tile__value', !isFigure && 'dcg-glance-tile__value--words']}>
				{value}
			</dd>
		</dl>
	</Sheet>
</div>

<style>
	.dcg-glance-tile {
		min-inline-size: 0;
		/* The shadow falls outside the tile: room for it */
		padding-inline-end: var(--dcg-sheet-shadow-x);
		padding-block-end: var(--dcg-sheet-shadow-y);
	}

	.dcg-glance-tile__body {
		display: grid;
		/* A track that may shrink: a word the tile cannot hold breaks, it does not widen it */
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		margin: 0;
		padding-block-end: var(--dc-space-sm);
	}

	.dcg-glance-tile__label {
		padding: var(--dc-space-xs) var(--dc-space-md);
		background: var(--dcg-hue-blue-fill);
		clip-path: var(--dcg-stat-glance-band-shape);
		color: var(--dcg-hue-blue-on);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-align: center;
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-glance-tile__value {
		margin: 0;
		padding-inline: var(--dc-space-sm);
		color: var(--dc-text-strong);
		font: var(--dcg-type-stat);
		text-align: center;
		overflow-wrap: break-word;
	}

	.dcg-glance-tile__value--words {
		font: var(--dcg-type-name);
	}

	@media (forced-colors: active) {
		.dcg-glance-tile__label {
			border-block-end: var(--dcg-dialog-forced-border);
		}
	}
</style>
