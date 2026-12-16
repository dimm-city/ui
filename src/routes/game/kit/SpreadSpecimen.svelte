<script lang="ts">
	/*
	 * Spread: how a screen's body uses its width. A list beside a body, and a record's panels in
	 * columns: here the page's width, so two columns where it is wide.
	 */
	import Panel from '#lib/game/Panel.svelte';
	import Spread from '#lib/game/Spread.svelte';
</script>

{#snippet list()}
	<Panel title="Beside"><p>A list's width, before or after the body.</p></Panel>
{/snippet}

<div class="spec" id="spread">
	<Spread layout="split" side="start" beside={list}>
		<Spread layout="columns">
			<Panel title="Columns"><p>Side by side where there is room for each.</p></Panel>
			<Panel title="Record"><p>One under another where there is not.</p></Panel>
		</Spread>
	</Spread>
</div>
