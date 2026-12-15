<script lang="ts">
	/*
	 * Panel: lit (the one a screen is about: index, meta, body, foot), and plain with a control
	 * in its head and a flush body.
	 */
	import { Button } from '#lib';
	import Panel from '#lib/game/Panel.svelte';
</script>

<div class="spec" id="panel">
	<Panel title="Panel, lit" index="01" meta="Its meta" lit>
		<p>
			A panel is plain unless it is the one the screen is about. The lit one wears the frame, and a
			screen has one at most.
		</p>
		{#snippet foot()}
			<Button href="#panel">New character</Button>
		{/snippet}
	</Panel>
	<Panel title="A head with a control" meta="2 entries" flush>
		<p class="spec__flush">A flush body: its rows run to the panel's edges.</p>
		{#snippet head()}
			<Button variant="outline" href="#panel">New entry</Button>
		{/snippet}
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	.spec__flush {
		padding: var(--dcg-panel-padding);
	}
</style>
