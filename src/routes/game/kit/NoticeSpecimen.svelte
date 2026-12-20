<script lang="ts">
	/*
	 * Notice: a line in each tone (the saved form a status, the refusal an alert with a link), and
	 * the block that fills an empty panel, with its title; the button is in the panel's head. A link
 * Button inside a Notice keeps its own label colour, whatever the page or the Notice sets for `a`.
	 */
	import { Button } from '#lib';
	import Notice from '#lib/game/Notice.svelte';
	import Panel from '#lib/game/Panel.svelte';
</script>

<div class="spec" id="notice">
	<Panel title="Notice" meta="Four tones">
		<Notice>The catalog has augs for 2 of 13 slots.</Notice>
		<Notice tone="success" role="status">Changes saved.</Notice>
		<Notice tone="warning">Operator view: Rook Mallow's character, private.</Notice>
		<Notice tone="danger" role="alert">
			Not saved. To fix: <a href="#notice">Hit Points and Ability Points (1)</a>
		</Notice>
	</Panel>
	<Panel title="Journal" meta="No entries">
		<Notice block title="Nothing written yet">
			A block notice has words alone: the button that makes the first one is in the panel's head.
		</Notice>
		{#snippet action()}
			<Button href="#notice">New entry</Button>
		{/snippet}
	</Panel>
	<Panel title="Hub" meta="Empty state">
		<Notice block title="Nothing here yet">
			Make your first character.
			<Button href="#notice" data-testid="notice-button">New character</Button>
		</Notice>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
