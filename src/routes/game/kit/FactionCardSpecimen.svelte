<script lang="ts">
	/*
	 * FactionCard: an organization's profile, each kind with its own silhouette, band and badge
	 * word.
	 */
	import FactionCard from '#lib/game/FactionCard.svelte';
</script>

<div class="spec" id="faction-card">
	<p class="spec__note">
		An organization's profile. Each kind has its own silhouette, band and badge word.
	</p>

	<div class="spec__row">
		<FactionCard
			kind="megacorp"
			title="Halcyon Reach Holdings"
			tagline="HQ: Tech District. Led by Orla Vantine."
		>
			<p>They own the lights and the water and would like to own the rest.</p>
		</FactionCard>

		<FactionCard kind="cabal" title="The Quiet Table" tagline="Meets: a back booth, never twice.">
			<p>A back booth, a rotating guest list, and a very long memory.</p>
		</FactionCard>

		<FactionCard kind="cult" title="The Church of Static" tagline="Founded in the Landfill.">
			<p>Sing the signal and the signal sings back.</p>
		</FactionCard>

		<FactionCard kind="enforcer" title="Blue Line Wardens" tagline="Charter: civic order.">
			<p>They keep the peace, for a fee.</p>
			<ul>
				<li>Patrols the Tech District day and night.</li>
				<li>Will not enter the Landfill.</li>
			</ul>
		</FactionCard>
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
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: var(--dc-space-lg);
		padding-inline-end: var(--dc-space-sm);
	}

	.spec__row > :global(*) {
		min-inline-size: 0;
	}
</style>
