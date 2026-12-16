<script lang="ts">
	/*
	 * IconButton: a button (Close), a link (Edit), and a pair of arrows where the one back leads
	 * nowhere: quiet, and no control.
	 */
	import { ChevronLeft, ChevronRight, X } from '#lib/icons/index.js';
	import IconButton from '#lib/game/IconButton.svelte';
	import Panel from '#lib/game/Panel.svelte';
</script>

{#snippet close()}
	<X class="spec__glyph" />
{/snippet}

{#snippet edit()}
	<svg viewBox="0 0 24 24" class="spec__glyph"><path d="M4 20h4L19 9l-4-4L4 16Z" /></svg>
{/snippet}

{#snippet back()}
	<ChevronLeft class="spec__glyph" />
{/snippet}

{#snippet next()}
	<ChevronRight class="spec__glyph" />
{/snippet}

<div class="spec" id="icon-button">
	<Panel title="Glyph controls" meta="IconButton">
		<ul class="spec__row">
			<li><IconButton label="Close" children={close} /></li>
			<li><IconButton label="Edit" href="#icon-button" children={edit} /></li>
			<li><IconButton label="No page before this one" none children={back} /></li>
			<li><IconButton label="Next page" href="#icon-button" children={next} /></li>
		</ul>
	</Panel>
</div>

<style>
	.spec__row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* The pencil is the app's own drawing; the others are the library's icons */
	.spec :global(.spec__glyph) {
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
	}
</style>
