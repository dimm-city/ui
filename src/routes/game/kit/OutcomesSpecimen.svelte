<script lang="ts">
	/*
	 * Outcomes: the ladder every roll resolves against, five bands best first; then one with a
	 * title and rolls of its own.
	 */
	import Outcomes from '#lib/game/Outcomes.svelte';
</script>

<div class="spec" id="outcomes">
	<p class="spec__note">
		The ladder every roll resolves against: five bands, best first, each told by its roll and its
		name.
	</p>

	<div class="spec__item">
		<Outcomes
			outcomes={[
				{ kind: 'crit', text: 'Best-case outcome. You do it, and the moment breaks your way.' },
				{ kind: 'hit', text: 'You do it. Clean.' },
				{ kind: 'mixed', text: 'You succeed, but it costs you.' },
				{ kind: 'miss', text: "You don't get what you wanted." },
				{ kind: 'fail', text: 'It goes bad, and then worse.' }
			]}
		/>
	</div>

	<p class="spec__note">A title and rolls of its own, for another die.</p>

	<div class="spec__item">
		<Outcomes
			title="Hacking a lock"
			level={4}
			outcomes={[
				{ kind: 'crit', roll: '6', label: 'Ghost', text: 'The door opens and nobody logs it.' },
				{ kind: 'mixed', roll: '3–5', label: 'Noisy', text: 'It opens. A guard hears the click.' },
				{
					kind: 'fail',
					roll: '1–2',
					label: 'Lockout',
					text: 'The panel seizes and the whole floor is told.'
				}
			]}
		/>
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

	.spec__item {
		max-inline-size: 40rem;
	}
</style>
