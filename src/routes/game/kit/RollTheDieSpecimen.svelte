<script lang="ts">
	/*
	 * RollTheDie: the instruction as a mark in a sentence, and as the die call on a line of its
	 * own.
	 */
	import RollTheDie from '#lib/game/RollTheDie.svelte';
</script>

<div class="spec" id="roll-the-die">
	<p class="spec__note">
		In a sentence the instruction is a mark; on a line of its own it is the die call.
	</p>

	<div class="spec__row">
		<p class="spec__text">
			<em>Break the Read:</em>
			<RollTheDie>ROLL THE DIE!</RollTheDie> On a hit the target is Dazed; extend it for 1 AP per round.
		</p>

		<div data-dc-specialty="augmerc">
			<p class="spec__text">
				<RollTheDie>ROLL THE DIE!</RollTheDie> in a specialty's own ink.
			</p>
		</div>

		<RollTheDie call>ROLL THE DIE!</RollTheDie>
	</div>
</div>

<style>
	.spec {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-md);
	}

	.spec__note {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	.spec__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		padding: var(--dc-space-md);
		background: var(--dcg-surface-panel);
	}

	.spec__text {
		margin: 0;
		color: var(--dc-text-body);
		font: var(--dc-type-body);
		overflow-wrap: break-word;
	}
</style>
