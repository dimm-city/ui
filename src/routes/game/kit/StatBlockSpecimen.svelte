<script lang="ts">
	/*
	 * StatBlock: a creature read at one glance: the name under a rule, what it is, its stats, then
	 * its traits.
	 */
	import StatBlock from '#lib/game/StatBlock.svelte';
	import Entry from '#lib/game/Entry.svelte';
</script>

<div class="spec" id="stat-block">
	<p class="spec__note">
		A creature read at one glance: the name under a rule, what it is, its stats, then its traits.
	</p>

	<div class="spec__row">
		<StatBlock
			level={3}
			title="Patchhead"
			meta="Fodder, usually small to medium"
			stats={[
				{ label: 'HP', value: 2 },
				{ label: 'Damage', value: 1 }
			]}
		>
			<p>
				<em>See a Patchhead comin' at you, you best move. Ain't no reasoning with 'em.</em>
			</p>
			<h4>Traits</h4>
			<p>
				<strong>Bloodlust:</strong> Patchheads add 1 to their Damage whenever they hit a creature that
				is missing Hit Points.
			</p>
			<h4>Equipment</h4>
			<p>Weighted chains, shivs, knuckle dusters; junk shields or crash helmets.</p>
		</StatBlock>

		<StatBlock
			level={3}
			title="Grease Monkey"
			meta="Specialist, medium"
			stats={[
				{ label: 'HP', value: 6 },
				{ label: 'Damage', value: 2 },
				{ label: 'Speed', value: 'Near' }
			]}
		>
			<h4>Equipment</h4>
			<Entry
				title="Throwaway Blaster"
				tagline="Ranged. Pistol. CQC locked, pack fed."
				cost="40 scrip"
			>
				<p>Reach to Near only. Damage 2 on a Hit, 4 on a Triumph.</p>
			</Entry>
		</StatBlock>

		<StatBlock level={3} title="Undertow" />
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
		align-items: start;
	}

	.spec__row > * {
		min-inline-size: 0;
	}
</style>
