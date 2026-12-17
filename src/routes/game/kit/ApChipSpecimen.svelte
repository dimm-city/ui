<script lang="ts">
	/*
	 * ApChip: what an ability costs. Free is an unlit lamp, reduced and increased carry an arrow,
	 * so no cost is told by colour alone.
	 */
	import ApChip from '#lib/game/ApChip.svelte';
</script>

<div class="spec" id="ap-chip">
	<p class="spec__note">
		What an ability costs. Free is an unlit lamp, reduced and increased carry an arrow, so no cost
		is told by colour alone.
	</p>

	<ul class="spec__row">
		<li><ApChip cost={2} /><span class="spec__label">Standard</span></li>
		<li><ApChip cost={0} kind="free" /><span class="spec__label">Free</span></li>
		<li><ApChip cost="X" kind="variable" /><span class="spec__label">Variable</span></li>
		<li><ApChip cost={1} kind="reduced" /><span class="spec__label">Reduced</span></li>
		<li><ApChip cost={3} kind="increased" /><span class="spec__label">Increased</span></li>
		<li><ApChip cost={2} kind="special" /><span class="spec__label">Special</span></li>
	</ul>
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
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-lg);
		margin: 0;
		padding: var(--dc-space-sm);
		list-style: none;
	}

	.spec__row li {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--dc-space-sm);
	}

	.spec__label {
		color: var(--dc-text-muted);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: uppercase;
	}
</style>
