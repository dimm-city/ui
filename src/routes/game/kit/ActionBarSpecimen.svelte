<script lang="ts">
	/*
	 * ActionBar: a form's bar (the way back, where you are as a Picker, Save) and a confirmation's (two
	 * answers at the end). A selection's bar, with quiet links, is QuietLink's specimen.
	 */
	import { Button } from '#lib';
	import ActionBar from '#lib/game/ActionBar.svelte';
	import IconButton from '#lib/game/IconButton.svelte';
	import Picker from '#lib/game/Picker.svelte';
</script>

{#snippet arrowBack()}
	<svg viewBox="0 0 24 24" class="spec__glyph"><path d="M15 6l-6 6 6 6" /></svg>
{/snippet}
{#snippet arrowNext()}
	<svg viewBox="0 0 24 24" class="spec__glyph"><path d="M9 6l6 6-6 6" /></svg>
{/snippet}

<div class="spec" id="action-bar">
	<div data-testid="builder-bar">
		<ActionBar needs="26rem">
			{#snippet start()}
				<IconButton label="Back" href="#action-bar" children={arrowBack} />
			{/snippet}
			{#snippet grow()}
				<Picker count="09 / 13" label="Abilities" href="#action-bar" />
			{/snippet}
			{#snippet end()}
				<IconButton label="Next" href="#action-bar" children={arrowNext} />
				<Button type="submit">Create</Button>
			{/snippet}
		</ActionBar>
	</div>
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

	.spec__glyph {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
	}
</style>
