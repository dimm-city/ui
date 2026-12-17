<!--
@component
StatStrip: a row of labelled values read at one glance (a creature's HP and Damage), as a
table of one row, the plugin's `.dc-stat-strip`: the labels in a blue band over their values, a
figure in the big face and words in the text face. A value too long for its column breaks.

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
	import './book.css';

	let { stats, ...passthrough }: StatStripProps = $props();

	/** A figure (2, 1d4, +3) is set big; words (Fodder, Climb and Jump) stay text */
	const isFigure = (value: string | number) => /^[+\u2212-]?[\dd]+$/i.test(String(value).trim());
</script>

{#if stats.length}
	<table {...passthrough} class="dc-stat-strip" data-dc="stat-strip">
		<thead>
			<tr>
				{#each stats as stat, i (`${i} ${stat.label}`)}
					<th scope="col">{stat.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			<tr>
				{#each stats as stat, i (`${i} ${stat.label}`)}
					<td class={[isFigure(stat.value) && 'dc-stat-num']}>{stat.value}</td>
				{/each}
			</tr>
		</tbody>
	</table>
{/if}
