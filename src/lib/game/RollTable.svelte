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
	import './book.css';

	let { caption, die, resultHead = 'Result', rows, ...passthrough }: RollTableProps = $props();

	const captionId = $props.id();
</script>

<div {...passthrough} class="dc-roll-table" data-dc="roll-table">
	<div class="dc-roll-table-caption" id={captionId}>
		{#if die}<span class="dc-roll-table-die">{die}</span>{/if}
		<span class="dc-roll-table-name">{caption}</span>
	</div>
	<table aria-labelledby={captionId}>
		<thead>
			<tr>
				<th scope="col">Roll</th>
				<th scope="col">{resultHead}</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as row, i (i)}
				<tr>
					<th scope="row">{row.roll}</th>
					<td>{row.result}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
