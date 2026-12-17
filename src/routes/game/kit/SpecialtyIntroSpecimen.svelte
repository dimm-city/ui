<script lang="ts">
	/*
	 * SpecialtyIntro: a specialty's opening block: its band, a tagline and the introduction.
	 */
	import SpecialtyIntro from '#lib/game/SpecialtyIntro.svelte';
</script>

<div class="spec" id="specialty-intro">
	<p class="spec__note">A specialty's opening block: its band, a tagline, and the introduction.</p>

	<div class="spec__row">
		<div data-dc-specialty="augmerc">
			<SpecialtyIntro title="Augmerc" tagline="Muscle for hire.">
				<p>
					An Augmerc is muscle for hire. Street thugs, corporate bodyguards, deniable enforcers: the
					difference is gear, grafts, and how much of them is still original.
				</p>
				<h3>Spec tweak: wired to kill</h3>
				<p>
					Augmerc learning paths assume combat-grade augmentations. Without the implants, the
					Augmerc spends 1 extra AP to activate a path's abilities.
				</p>
			</SpecialtyIntro>
		</div>

		<div data-dc-specialty="proxy">
			<SpecialtyIntro title="Proxy" tagline="Faith, kept loud.">
				<p>
					A Proxy carries someone else's cause into the fray: a deity, an ideal, a personal creed.
				</p>
			</SpecialtyIntro>
		</div>

		<SpecialtyIntro title="No specialty">
			<p>Without a specialty the sheet is a rectangle and the band the book's bar.</p>
		</SpecialtyIntro>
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
