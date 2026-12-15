<script lang="ts">
	/*
	 * Notice: a line in each tone (the saved form a status, the refusal an alert with a link), and
	 * the block that fills an empty panel, with its title and an action.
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
	<Panel title="Journal" meta="0 entries">
		<Notice block title="Nothing written yet">
			An empty list's notice says what is not there yet, and what to do.
			{#snippet action()}
				<Button variant="outline" href="#notice">New entry</Button>
			{/snippet}
		</Notice>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
