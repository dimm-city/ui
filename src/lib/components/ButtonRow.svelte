<script lang="ts">
	/**
	 * ButtonRow (a copy of the website's primitive at dimm-city-web 53699dc): Buttons side by
	 * side, 16px apart, with the space a row of buttons keeps above
	 * it. It lays its buttons out and has no look of its own.
	 */
	import type { Snippet } from 'svelte';

	export interface ButtonRowProps {
		/** Where the buttons stand in the row */
		align?: 'start' | 'center';
		/** Buttons only */
		children: Snippet;
	}

	let { align = 'start', children }: ButtonRowProps = $props();
</script>

<div class={['dc-button-row', align === 'center' && 'dc-button-row--center']} data-dc="button-row">
	{@render children()}
</div>

<style>
	.dc-button-row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-button-row-gap);
	}

	.dc-button-row:not(:first-child) {
		margin-block-start: var(--dc-gap-actions);
	}

	.dc-button-row--center {
		justify-content: center;
	}

	/* An outline button has no plate: in a row it keeps the plate's room under it, so every
	   face of the row starts and ends on one line */
	.dc-button-row > :global(.dc-button--outline) {
		margin-block-end: var(--dc-button-plate-offset);
	}

	/* Three buttons or more: in a row narrower than 72rem they would wrap and leave the last
	   one alone on a line (launch-todo M19), so there each takes a line of its own. A column
	   gap as wide as the row is what leaves room for one button a line; from 72rem it is the
	   usual gap. */
	.dc-button-row:has(> :global(:nth-child(3))) {
		column-gap: clamp(var(--dc-button-row-gap), (72rem - 100%) * 999, 100%);
	}

	/* On a phone the buttons stack and fill the row */
	@media (max-width: 30rem) {
		.dc-button-row {
			flex-direction: column;
		}
	}
</style>
