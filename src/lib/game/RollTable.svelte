<!--
@component
RollTable: a random table, one die and equal-weight rows. A real table: a cut plate whose caption
bar holds the die chip and the table's name, a head row (Roll, Result), then one ruled row per
result, the roll in the mono face set off by a rule.

`caption`: the table's name. `die`: the die as it is written, "d20", shown as a chip in the
caption bar (none by default). `resultHead`: the result column's head; "Result" by default.
`rows`: each a `roll` ("1–4", "17") and its `result`.

Ported from the plugin's `roll-table` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	export interface RollTableRow {
		/** The roll or range that picks the row, "1–4" */
		roll: string;
		/** What the roll gives */
		result: string;
	}

	export interface RollTableProps {
		/** The table's name, in its caption bar */
		caption: string;
		/** The die, "d20", as a chip in the caption bar */
		die?: string;
		/** The result column's head; "Result" by default */
		resultHead?: string;
		/** The rows, in roll order */
		rows: RollTableRow[];
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let { caption, die, resultHead = 'Result', rows, ...passthrough }: RollTableProps = $props();
</script>

<div {...passthrough} class="dcg-roll-table" data-dc="roll-table">
	<Sheet shape="var(--dcg-rolltable-shape)">
		<div class="dcg-roll-table__plate">
			<table class="dcg-roll-table__table">
				<caption class="dcg-roll-table__caption">
					<span class="dcg-roll-table__bar">
						{#if die}<span class="dcg-roll-table__die">{die}</span>{/if}
						<span class="dcg-roll-table__name">{caption}</span>
					</span>
				</caption>
				<thead>
					<tr>
						<th scope="col" class="dcg-roll-table__roll-head">Roll</th>
						<th scope="col" class="dcg-roll-table__result-head">{resultHead}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as row, i (i)}
						<tr>
							<th scope="row" class="dcg-roll-table__roll">{row.roll}</th>
							<td class="dcg-roll-table__result">{row.result}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</Sheet>
</div>

<style>
	.dcg-roll-table {
		min-inline-size: 0;
		padding-inline-end: var(--dcg-sheet-shadow-x);
		padding-block-end: var(--dcg-sheet-shadow-y);
	}

	.dcg-roll-table__plate {
		clip-path: var(--dcg-rolltable-shape);
	}

	.dcg-roll-table__table {
		inline-size: 100%;
		border-collapse: collapse;
		/* Columns by the head row's widths, so a word no cell holds breaks in its cell */
		table-layout: fixed;
		color: var(--dc-text-body);
	}

	/* The caption bar: the die chip and the name, clear of the top right cut */
	.dcg-roll-table__caption {
		/* As wide as the table and no wider: its words never set the table's least width */
		inline-size: 0;
		min-inline-size: 100%;
		padding: var(--dc-space-sm) var(--dcg-inset);
		padding-inline-end: calc(var(--dcg-rolltable-cut) + var(--dc-space-sm));
		background: var(--dcg-hue-blue-fill);
		color: var(--dcg-hue-blue-on);
		text-align: start;
	}

	.dcg-roll-table__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-sm);
	}

	.dcg-roll-table__die {
		padding: var(--dc-space-xs) var(--dc-space-sm);
		background: var(--dcg-hue-blue-on);
		clip-path: polygon(
			0 0,
			calc(100% - var(--dcg-rolltable-die-cut)) 0,
			100% var(--dcg-rolltable-die-cut),
			100% 100%,
			0 100%
		);
		color: var(--dcg-hue-blue-fill);
		font: var(--dcg-type-chain-chip);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: lowercase;
	}

	.dcg-roll-table__name {
		min-inline-size: 0;
		font: var(--dcg-type-strip-title);
		letter-spacing: var(--dc-type-heading-tracking);
		text-transform: uppercase;
		/* A name the bar cannot hold breaks: the caption's width is the table's least width */
		overflow-wrap: break-word;
	}

	.dcg-roll-table thead th {
		padding: var(--dc-space-xs) var(--dc-space-sm);
		background: color-mix(in srgb, var(--dcg-hue-blue) 22%, var(--dcg-surface-panel));
		color: var(--dc-text-strong);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-align: start;
		text-transform: uppercase;
		/* A head that the column cannot hold breaks, so the table stays in its plate */
		overflow-wrap: break-word;
	}

	.dcg-roll-table__roll-head {
		inline-size: var(--dcg-rolltable-roll-col);
		text-align: center;
	}

	/* On a phone the roll takes at most a third of the plate (a fixed table's column cannot be min() of a width and a share) */
	@media (max-width: 600px) {
		.dcg-roll-table__roll-head {
			inline-size: 35%;
		}
	}

	.dcg-roll-table tbody tr {
		border-block-start: var(--dc-hairline-width) solid var(--dc-border-strong);
	}

	.dcg-roll-table__roll,
	.dcg-roll-table__result {
		padding: var(--dc-space-sm);
		background: var(--dcg-surface-panel);
		vertical-align: middle;
	}

	/* The roll: mono, centred, ruled off from the result */
	.dcg-roll-table__roll {
		inline-size: var(--dcg-rolltable-roll-col);
		border-inline-end: var(--dcg-rolltable-rule-width) solid var(--dcg-hue-blue);
		color: var(--dcg-hue-blue);
		font: var(--dcg-type-chain-chip);
		letter-spacing: var(--dcg-tracking-mono);
		text-align: center;
		white-space: nowrap;
	}

	.dcg-roll-table__result {
		min-inline-size: 0;
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	/* The last row's roll stays clear of the bottom left cut */
	.dcg-roll-table tbody tr:last-child .dcg-roll-table__roll {
		padding-inline-start: calc(var(--dcg-rolltable-cut) + var(--dc-space-xs));
	}

	@media (forced-colors: active) {
		.dcg-roll-table__plate {
			clip-path: none;
		}

		.dcg-roll-table__caption {
			border-block-end: var(--dcg-rolltable-rule-width) solid currentColor;
		}

		.dcg-roll-table__die {
			border: var(--dcg-dialog-forced-border);
		}
	}
</style>
