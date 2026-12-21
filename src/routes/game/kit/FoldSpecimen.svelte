<script lang="ts">
	/*
	 * Fold: a part of a panel that opens and shuts. Shut, with its meta; open, holding a few
	 * lines in the panel's padding; and open and flush, holding rows that run to the edges.
	 */
	import Fold from '#lib/game/Fold.svelte';
	import List from '#lib/game/List.svelte';
	import ListRow from '#lib/game/ListRow.svelte';
	import Panel from '#lib/game/Panel.svelte';
</script>

{#snippet chains()}
	<svg class="spec__glyph" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M9 15 15 9 M7 11l-2 2a3.5 3.5 0 0 0 5 5l2-2 M17 13l2-2a3.5 3.5 0 0 0-5-5l-2 2" />
	</svg>
{/snippet}

<div class="spec" id="fold">
	<Panel title="Parts that fold" meta="Fold" flush>
		<Fold title="Filters" meta="None in force">
			<p>A form's fields stand here, in the panel's padding.</p>
		</Fold>
		<Fold title="What it is for" meta="Open at first" level={3} open openChevron="up">
			<p>
				A fold holds a few lines, or a form's fields, and shuts them away until they are wanted.
			</p>
		</Fold>
		<Fold title="Wirephreak" meta="Your specialty · 2 chains" lead={chains} open flush>
			<List>
				<ListRow title="Ghost in the Wire" meta="Links 1 to 5" href="#fold" />
				<ListRow title="Signal Thief" meta="Links 1 to 5" href="#fold" />
			</List>
		</Fold>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	.spec__glyph {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
	}
</style>
