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
	let { cost, kind = 'standard', label, ...passthrough }: ApChipProps = $props();

	const name = $derived(label ?? apLabel(cost, kind));
</script>

<span
	{...passthrough}
	class={['dcg-ap', `dcg-ap--${kind}`]}
	data-dc="ap-chip"
	role="img"
	aria-label={name}
>
	{#if kind === 'free' || kind === 'reduced' || kind === 'increased'}
		<span class="dcg-ap__mark" aria-hidden="true"></span>
	{/if}
	<span class="dcg-ap__text" aria-hidden="true">{cost} AP</span>
</span>

<style>
	.dcg-ap {
		--_fill: var(--dcg-hue-blue-fill);
		--_on: var(--dcg-hue-blue-on);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--dc-space-xs);
		box-sizing: border-box;
		min-inline-size: var(--dcg-skill-ap-width);
		max-inline-size: 100%;
		padding: var(--dc-space-xs) var(--dc-space-sm);
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: var(--dcg-sheet-line);
		background: var(--_fill);
		color: var(--_on);
		box-shadow: var(--dcg-skill-ap-shadow-offset) var(--dcg-skill-ap-shadow-offset) 0
			var(--dcg-sheet-shadow);
		font: var(--dcg-type-skill-ap);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		text-align: center;
		white-space: nowrap;
		transform: rotate(var(--dcg-skill-tilt));
	}

	.dcg-ap--variable {
		--_fill: var(--dcg-hue-magenta-fill);
		--_on: var(--dcg-hue-magenta-on);
	}

	.dcg-ap--reduced {
		--_fill: var(--dcg-hue-cyan-fill);
		--_on: var(--dcg-hue-cyan-on);
	}

	.dcg-ap--increased {
		--_fill: var(--dcg-hue-red-fill);
		--_on: var(--dcg-hue-red-on);
	}

	.dcg-ap--special {
		--_fill: var(--dcg-hue-amber-fill);
		--_on: var(--dcg-hue-amber-on);
	}

	/* Free: an unlit lamp, the quietest chip, outline only */
	.dcg-ap--free {
		--_fill: var(--dcg-surface-well);
		--_on: var(--dc-text-strong);
		border-color: var(--dc-text-strong);
	}

	.dcg-ap__mark {
		flex: none;
		box-sizing: border-box;
		inline-size: var(--dcg-skill-ap-mark-size);
		block-size: var(--dcg-skill-ap-mark-size);
	}

	/* The lamp: a ring */
	.dcg-ap--free .dcg-ap__mark {
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: currentColor;
		border-radius: 50%;
	}

	/* The arrows: a triangle down for reduced, up for increased */
	.dcg-ap--reduced .dcg-ap__mark,
	.dcg-ap--increased .dcg-ap__mark {
		background: currentColor;
	}

	.dcg-ap--reduced .dcg-ap__mark {
		clip-path: polygon(0 0, 100% 0, 50% 100%);
	}

	.dcg-ap--increased .dcg-ap__mark {
		clip-path: polygon(50% 0, 100% 100%, 0 100%);
	}

	@media (forced-colors: active) {
		.dcg-ap {
			border-color: currentColor;
		}

		.dcg-ap__mark {
			forced-color-adjust: none;
		}
	}
</style>
