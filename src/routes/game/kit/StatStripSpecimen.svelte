<script lang="ts">
	/*
	 * StatStrip, GlanceTile: a creature's numbers in one row, and the same facts as single tiles.
	 */
	import StatStrip from '#lib/game/StatStrip.svelte';
	import GlanceTile from '#lib/game/GlanceTile.svelte';
</script>

<div class="spec" id="stat-strip">
	<p class="spec__note">A creature's numbers in one row, and the same facts as single tiles.</p>

	<StatStrip
		stats={[
			{ label: 'Name', value: 'Beacon Bug' },
			{ label: 'HP', value: 1 },
			{ label: 'Damage', value: 1 },
			{ label: 'Traits', value: 'Climb, Jump, Invisible' }
		]}
	/>

	<div class="spec__narrow">
		<StatStrip
			stats={[
				{ label: 'HP', value: 14 },
				{ label: 'Damage', value: 3 }
			]}
		/>
	</div>

	<p class="spec__label">Glance tiles</p>
	<div class="spec__tiles">
		<GlanceTile label="HP" value={14} />
		<GlanceTile label="Armour" value="Light" />
		<GlanceTile label="Speed" value="Near" />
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

	.spec__narrow {
		max-inline-size: 12rem;
	}

	.spec__label {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
	}

	.spec__tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
		gap: var(--dc-space-md);
	}
</style>
