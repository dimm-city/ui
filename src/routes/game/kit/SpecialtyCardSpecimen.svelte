<script lang="ts">
	/*
	 * SpecialtyCard: the catalog card of one specialty: name band, tagline, summary.
	 */
	import SpecialtyCard from '#lib/game/SpecialtyCard.svelte';
</script>

<div class="spec" id="specialty-card">
	<p class="spec__note">The catalog card of one specialty: name band, tagline, summary.</p>

	<div class="spec__row">
		<div data-dc-specialty="augmerc">
			<SpecialtyCard title="Augmerc" tagline="Cybernetic Commando">
				<p>Heavily armed and wired for war, Augmercs are the blunt force of any squad.</p>
			</SpecialtyCard>
		</div>

		<div data-dc-specialty="gutterdruid">
			<SpecialtyCard title="Gutterdruid" tagline="Wold Witch">
				<p>The city's cracks grow wild things, and a Gutterdruid speaks their language.</p>
			</SpecialtyCard>
		</div>

		<div data-dc-specialty="technosorcerer">
			<SpecialtyCard title="Technosorcerer" tagline="Ritual Coder">
				<p>Spells written as code, and code that answers to candlelight.</p>
			</SpecialtyCard>
		</div>

		<div data-dc-specialty="streetwarden">
			<SpecialtyCard title="Streetwarden" tagline="Block Keeper">
				{#snippet portrait()}
					<img
						alt="A streetwarden's badge"
						src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 5'%3E%3Crect width='4' height='5' fill='%23888'/%3E%3C/svg%3E"
					/>
				{/snippet}
				<p>The more you know the less you carry. A Streetwarden reads a block like a book.</p>
			</SpecialtyCard>
		</div>

		<SpecialtyCard title="No specialty" tagline="Plain card">
			<p>Without a specialty the sheet is a rectangle and the band the book's bar.</p>
		</SpecialtyCard>
	</div>
</div>

<style>
	.spec {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-lg);
	}

	.spec__note {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	.spec__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--dc-space-lg);
		padding-inline-end: var(--dc-space-sm);
	}

	.spec__row > * {
		min-inline-size: 0;
	}

	.spec p {
		margin: 0;
		color: var(--dc-text-body);
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}
</style>
