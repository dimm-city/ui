<script lang="ts">
	/*
	 * Panel's head by its content: a panel about 570px wide, its title, its count and its button fit one
	 * line, so they share it (the count by the title, the button at the end).
	 */
	import { Button } from '#lib';
	import Panel from '#lib/game/Panel.svelte';
</script>

<div class="spec" id="panel-head" data-testid="head-one-line">
	<Panel title="Your characters" meta="2 characters">
		<p>
			A panel about 570px wide: its title, its count and its button fit one line, so they share it,
			the count by the title and the button at the end.
		</p>
		{#snippet action()}
			<Button href="#panel-head">New character</Button>
		{/snippet}
	</Panel>
</div>

<style>
	.spec {
		max-inline-size: 36rem;
	}
</style>
