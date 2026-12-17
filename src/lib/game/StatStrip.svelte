<!--
@component
StatStrip: a row of labelled values read at one glance (a creature's HP and Damage), as a
definition list. Each stat is a small band with its label over its value in the big face; the
bands share one frame, and a row that is too narrow wraps its stats onto a second line.

`stats`: each a `label` and a `value`, in the order shown. A value is a number or a few words
("Fodder, Tiny"); a long word breaks rather than overflowing.

Ported from the plugin's `stat-strip` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	export interface StatStripItem {
		/** What the value measures (HP, Damage) */
		label: string;
		/** The value itself */
		value: string | number;
	}

	export interface StatStripProps {
		/** The stats, in the order shown */
		stats: StatStripItem[];
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { stats, ...passthrough }: StatStripProps = $props();

	/** A figure (2, 1d4, +3) is set big; words (Fodder, Climb and Jump) stay text */
	const isFigure = (value: string | number) => /^[+\u2212-]?[\dd]+$/i.test(String(value).trim());
</script>

<dl {...passthrough} class="dcg-stat-strip" data-dc="stat-strip">
	{#each stats as stat, i (`${i} ${stat.label}`)}
		<div class="dcg-stat-strip__cell">
			<dt class="dcg-stat-strip__label">{stat.label}</dt>
			<dd
				class={['dcg-stat-strip__value', !isFigure(stat.value) && 'dcg-stat-strip__value--words']}
			>
				{stat.value}
			</dd>
		</div>
	{/each}
</dl>

<style>
	.dcg-stat-strip {
		min-inline-size: 0;
		display: flex;
		flex-wrap: wrap;
		margin: 0;
		border-style: solid;
		border-width: var(--dcg-sheet-line-width);
		border-color: var(--dcg-hue-blue);
		background: var(--dcg-surface-panel);
	}

	.dcg-stat-strip__cell {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		flex: 1 1 var(--dcg-stat-cell-min);
		min-inline-size: 0;
		/* A cell on a second line is told from the one above by its own rule */
		box-shadow: 0 0 0 var(--dc-hairline-width) var(--dcg-hue-blue);
	}

	.dcg-stat-strip__label {
		padding: var(--dc-space-xs) var(--dc-space-sm);
		background: var(--dcg-hue-blue-fill);
		color: var(--dcg-hue-blue-on);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-align: center;
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-stat-strip__value {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		place-items: center;
		margin: 0;
		padding: var(--dc-space-xs) var(--dc-space-sm);
		color: var(--dcg-hue-orange);
		font: var(--dcg-type-name);
		text-align: center;
		overflow-wrap: break-word;
	}

	.dcg-stat-strip__value--words {
		color: var(--dc-text-strong);
		font: var(--dc-type-small);
	}

	@media (forced-colors: active) {
		.dcg-stat-strip__label {
			border-block-end: var(--dcg-dialog-forced-border);
		}
	}
</style>
