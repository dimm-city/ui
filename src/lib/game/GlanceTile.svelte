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
	import './book.css';

	let { label, value, ...passthrough }: GlanceTileProps = $props();

	/** A figure (14, 1d4) is drawn in the readout's digits; words are not */
	const isFigure = $derived(/^[+\u2212-]?[\dd]+$/i.test(String(value).trim()));
</script>

<dl {...passthrough} class="dc-at-a-glance-card" data-dc="glance-tile">
	<dt>{label}</dt>
	<dd class={[isFigure && 'dc-stat-num']}>{value}</dd>
</dl>
