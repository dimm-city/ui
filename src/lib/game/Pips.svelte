<!--
@component
Pips: a small count you read at a glance (3 of 6 spent, 3 of 5 learned): a pip for each of
`max`, the first `value` of them lit: a count, never which ones (a pip is no thing of its own). Past the budget, each pip over it stands after a gap,
hatched, so too many is not colour alone; `tone="warning"` draws those in the warning colour
(past a limit, not only a budget). `first` puts a gap before the pips that start a group (a
form's parts).

Decoration: the pips are hidden from a screen reader, so they always stand beside the count in
words, their `children` ("3 of 6 spent"). A pips with no words of its own is for a place that
says the count itself (a HudCell's foot). Forced colours: each pip a box in the system's line
colour, filled when lit.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface PipsProps {
		/** How many there are */
		value: number;
		/** How many there may be: one pip each */
		max: number;
		/** The pips (counted from 0) that start a group, each after a gap */
		first?: number[];
		/** Past a limit rather than a budget: the pips over it in the warning colour */
		tone?: 'warning';
		/** The count in words, beside the pips */
		children?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { value, max, first = [], tone, children, ...passthrough }: PipsProps = $props();

	const pips = $derived(
		Array.from({ length: Math.max(max, value, 0) }, (_, at) => ({
			on: at < value && at < max,
			over: at >= max,
			// The first pip over the budget stands after a gap too
			first: first.includes(at) || (at === max && value > max)
		}))
	);
</script>

{#snippet drawn(attributes: Record<string, string | undefined>)}
	<span
		{...attributes}
		class={['dcg-pips', tone && `dcg-pips--${tone}`]}
		data-dc={children ? undefined : 'pips'}
		aria-hidden="true"
	>
		{#each pips as pip, at (at)}
			<i class={[pip.on && 'is-on', pip.first && 'is-first', pip.over && 'is-over']}></i>
		{/each}
	</span>
{/snippet}

{#if children}
	<span {...passthrough} class="dcg-count" data-dc="pips">
		{@render drawn({})}{@render children()}
	</span>
{:else}
	{@render drawn(passthrough)}
{/if}

<style>
	/* The pips beside the count's words */
	.dcg-count {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		max-inline-size: 100%;
		color: var(--dcg-pip-on-band, var(--dc-text-muted));
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		font-variant-numeric: tabular-nums;
	}

	.dcg-pips {
		display: inline-flex;
		flex-wrap: wrap;
		gap: var(--dcg-pip-gap);
		color: var(--dcg-pip-on-band, var(--dc-text-strong));
	}

	.dcg-pips > i {
		box-sizing: border-box;
		inline-size: var(--dcg-pip-size);
		block-size: var(--dcg-pip-size);
		background: color-mix(in srgb, currentColor var(--dcg-pip-off), transparent);
		clip-path: var(--dcg-pip-shape);
		/* A count that changes: its pips fill and empty over the state's duration */
		transition: background-color var(--dc-dur-state) ease-out;
	}

	.dcg-pips > .is-on {
		background: currentColor;
	}

	/* A gap before a group's first pip */
	.dcg-pips > .is-first {
		margin-inline-start: var(--dcg-pip-gap);
	}

	/* Past the budget: hatched (the first after a gap) */
	.dcg-pips > .is-over {
		background: currentColor;
		mask: var(--dc-meter-pattern-poor);
	}

	.dcg-pips--warning > .is-over {
		background: var(--dc-warning);
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-pips > i {
			transition: none;
		}
	}

	@media (forced-colors: active) {
		.dcg-pips > i {
			forced-color-adjust: none;
			background: var(--dc-control-forced-off);
			outline: var(--dc-hairline-width) solid var(--dc-control-forced-line);
			outline-offset: calc(-1 * var(--dc-hairline-width));
			clip-path: none;
		}

		.dcg-pips > .is-on,
		.dcg-pips > .is-over {
			background: var(--dc-control-forced-line);
		}
	}
</style>
