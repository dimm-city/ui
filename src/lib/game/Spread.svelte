<!--
@component
Spread: how a screen's body uses the screen's width, in one component so every screen that fills
or splits does it the same way. Layout only; it draws nothing of its own. The screen says which:

- `fill` (the default): the panels one under another, each the screen's width.
- `columns`: the panels side by side, as many as the screen has room for (one in a usual window,
  two or three in a wide one), each at least `--dcg-spread-column-width`.
- `split`: from 64em two columns, the body taking the room and `beside` a list's width
  (`--dcg-spread-list-width`), before the body (`side="start"`: a list and the pane of its row) or
  after it (`side="end"`: a form and its small panels). With no body, `beside` has the screen's
  width. `sticky` keeps the body in view while `beside` scrolls, where the window is at least 34em high.
- `read`: one column at a reading width (`--dcg-spread-read-width`), for text someone writes or reads.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SpreadProps {
		layout?: 'fill' | 'columns' | 'split' | 'read';
		/** A split's narrow column */
		beside?: Snippet;
		/** Where the narrow column stands: before the body, or after it */
		side?: 'start' | 'end';
		/** A split's body stays in view while the narrow column scrolls */
		sticky?: boolean;
		/** The body; none, and a split's narrow column stands alone */
		children?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let {
		layout = 'fill',
		beside,
		side = 'end',
		sticky = false,
		children,
		...passthrough
	}: SpreadProps = $props();
</script>

{#if layout === 'split'}
	<div
		{...passthrough}
		class="dcg-spread"
		data-dc="spread"
		data-side={children && beside ? side : undefined}
	>
		{#if beside && side === 'start'}<div class="dcg-spread__stack">{@render beside()}</div>{/if}
		{#if children}<div class={['dcg-spread__stack', sticky && 'dcg-spread__sticky']}>
				{@render children()}
			</div>{/if}
		{#if beside && side === 'end'}<div class="dcg-spread__stack">{@render beside()}</div>{/if}
	</div>
{:else}
	<div
		{...passthrough}
		class={[
			'dcg-spread',
			layout === 'columns' && 'dcg-spread--columns',
			layout === 'read' && 'dcg-spread--read'
		]}
		data-dc="spread"
	>
		{@render children?.()}
	</div>
{/if}

<style>
	.dcg-spread,
	.dcg-spread__stack {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dcg-gap-panels);
		align-items: start;
	}

	.dcg-spread__stack {
		min-inline-size: 0;
	}

	.dcg-spread--read {
		max-inline-size: var(--dcg-spread-read-width);
	}

	/* A grid, not CSS columns: a Panel asks its own width (a container query), which a column
	   that breaks its content does not answer */
	.dcg-spread--columns {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--dcg-spread-column-width)), 1fr));
	}

	@media (width >= 64em) {
		.dcg-spread[data-side='start'] {
			grid-template-columns: var(--dcg-spread-list-width) minmax(0, 1fr);
		}

		.dcg-spread[data-side='end'] {
			grid-template-columns: minmax(0, 1fr) var(--dcg-spread-list-width);
		}
	}

	@media (width >= 64em) and (height >= 34em) {
		.dcg-spread__sticky {
			position: sticky;
			inset-block-start: var(--dcg-spread-sticky-top);
		}
	}
</style>
