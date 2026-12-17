<script lang="ts">
	/*
	 * Definition: a term and its meaning; lucid and surreal, the two states of a roll, drawn as
	 * opposites.
	 */
	import Definition from '#lib/game/Definition.svelte';
</script>

<div class="spec" id="definition">
	<p class="spec__note">
		A term and its meaning. Lucid and surreal are the two states of a roll, drawn as opposites.
	</p>

	<div class="spec__grid">
		<Definition term="Tick / Tic">
			<span>
				A heartbeat. The space between deciding and doing. Used in ability text to mean immediate.
			</span>
		</Definition>
		<Definition kind="lucid" term="Lucid">
			<span>Roll 2d20, take the higher. You're sharp, aligned, in control.</span>
		</Definition>
		<Definition kind="surreal" term="Surreal">
			<span>Roll 2d20, take the lower. Reality pushes back.</span>
		</Definition>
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

	.spec__grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: var(--dc-space-lg);
		padding-inline-end: var(--dcg-sheet-shadow-x);
		align-items: start;
	}

	.spec__grid > :global(*) {
		min-inline-size: 0;
	}
</style>
