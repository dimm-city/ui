<!--
@component
ApChip: what an ability costs in action points, in a small chip: `2`, `0`, `X`. A word on a
fill, a hair askew, as a sticker is stuck on a sheet.

`cost`: what the chip shows. `kind`: `standard` (a deep blue fill, by default), `free` (an
unlit lamp, outline only), `variable` (deep magenta, for a range or X), `reduced` (a cyan fill
and a down arrow), `increased` (a red fill and an up arrow), `special` (amber). The lamp and the
arrows are drawn, so a kind is not colour alone. `label`: the chip's name for a screen reader;
by default it is built from the cost and the kind ("2 AP", "Free", "X AP, variable",
"1 AP, reduced"). The chip is an image with that name; the drawn text is decoration.

Ported from the plugin's `ap-chip` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	export type ApKind = 'standard' | 'free' | 'variable' | 'reduced' | 'increased' | 'special';

	export interface ApChipProps {
		/** What the chip shows: `2`, `0`, `X` */
		cost: string | number;
		/** The kind of cost; standard by default */
		kind?: ApKind;
		/** The chip's name for a screen reader; built from the cost and the kind by default */
		label?: string;
		[key: `data-${string}`]: string | undefined;
	}

	/** The words a kind adds to the cost, for a screen reader */
	const kindWords: Record<ApKind, string> = {
		standard: '',
		free: '',
		variable: ', variable',
		reduced: ', reduced',
		increased: ', increased',
		special: ', special'
	};

	/** The chip's name when none is given */
	export function apLabel(cost: string | number, kind: ApKind = 'standard'): string {
		if (kind === 'free') return 'Free';
		return `${cost} AP${kindWords[kind]}`;
	}
</script>

<script lang="ts">
	import './book.css';

	let { cost, kind = 'standard', label, ...passthrough }: ApChipProps = $props();

	const name = $derived(label ?? apLabel(cost, kind));
</script>

<span
	{...passthrough}
	class={['dc-ap', kind !== 'standard' && kind]}
	data-dc="ap-chip"
	role="img"
	aria-label={name}
>
	{cost} AP
</span>
