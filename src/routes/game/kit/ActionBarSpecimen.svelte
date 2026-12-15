<script lang="ts">
	/*
	 * ActionBar: a form's bar (the way back, where you are as a Picker, Save) and a confirmation's (two
	 * answers at the end). A selection's bar, with quiet links, is QuietLink's specimen.
	 */
	import { Button } from '#lib';
	import ActionBar from '#lib/game/ActionBar.svelte';
	import Picker from '#lib/game/Picker.svelte';
</script>

<div class="spec" id="action-bar">
	<ActionBar needs="30rem">
		{#snippet start()}
			<Button variant="outline" back href="#action-bar">Back</Button>
		{/snippet}
		{#snippet grow()}
			<Picker count="09 / 13" label="Abilities" href="#action-bar" />
		{/snippet}
		{#snippet end()}
			<Button type="submit">Save</Button>
		{/snippet}
	</ActionBar>
	<ActionBar>
		{#snippet end()}
			<Button variant="secondary" back href="#action-bar">Keep</Button>
			<Button variant="outline" tone="danger" type="submit">Delete character</Button>
		{/snippet}
	</ActionBar>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
