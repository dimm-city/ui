<!--
@component
Steps: a numbered procedure, for anything the table runs in order. An instruction plate: a sheet
with a solid number strip down its start edge, each step a ruled row beside its number. It is an
`ol`; the numbers are drawn, two figures each (01, 02), and are not read twice.

The steps are `children`: one `li` each, holding words that may carry a bold lead, a link or a
roll's call. The plate stands on its own sheet and may be as long as the procedure is.

Ported from the plugin's `procedure` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface StepsProps {
		/** The steps, one `li` each */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let { children, ...passthrough }: StepsProps = $props();
</script>

<div {...passthrough} class="dcg-steps" data-dc="steps">
	<Sheet>
		<ol class="dcg-steps__list">{@render children()}</ol>
	</Sheet>
</div>

<style>
	.dcg-steps {
		min-inline-size: 0;
		margin-inline-end: var(--dcg-sheet-shadow-x);
		margin-block-end: var(--dcg-sheet-shadow-y);
	}

	.dcg-steps__list {
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: dcg-step;
	}

	.dcg-steps__list > :global(li) {
		position: relative;
		min-inline-size: 0;
		margin: 0;
		padding: var(--dc-space-sm) var(--dc-space-md);
		padding-inline-start: calc(var(--dcg-steps-strip-width) + var(--dc-space-md));
		counter-increment: dcg-step;
		color: var(--dc-text-body);
		font: var(--dcg-type-body);
		overflow-wrap: break-word;
	}

	/* A ruled row: the rule runs across the strip, so each number is its own cell */
	.dcg-steps__list > :global(li + li) {
		border-block-start-width: var(--dcg-sheet-line-width);
		border-block-start-style: solid;
		border-block-start-color: var(--dcg-sheet-line);
	}

	/* The number: reversed on a solid strip that runs the row's full height */
	.dcg-steps__list > :global(li)::before {
		content: counter(dcg-step, decimal-leading-zero) / '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		inline-size: var(--dcg-steps-strip-width);
		display: grid;
		place-items: center;
		background: var(--dcg-hue-blue-fill);
		color: var(--dcg-hue-blue-on);
		font: var(--dcg-type-mono);
		letter-spacing: var(--dcg-tracking-mono);
	}

	.dcg-steps__list > :global(li strong) {
		color: var(--dc-text-strong);
	}

	.dcg-steps__list :global(a) {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	@media (forced-colors: active) {
		.dcg-steps__list > :global(li)::before {
			background: none;
			border-inline-end-width: var(--dcg-sheet-line-width);
			border-inline-end-style: solid;
			border-inline-end-color: currentColor;
		}
	}
</style>
