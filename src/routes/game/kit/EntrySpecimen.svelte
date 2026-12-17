<script lang="ts">
	/*
	 * Entry, EntryField: six kinds of catalogue entry, each told apart by its silhouette before a
	 * word is read.
	 */
	import Entry from '#lib/game/Entry.svelte';
	import EntryField from '#lib/game/EntryField.svelte';
</script>

<div class="spec" id="entry">
	<p class="spec__note">
		Six kinds of catalogue entry, each told apart by its silhouette before a word is read.
	</p>

	<div class="spec__row">
		<Entry
			level={3}
			kind="gear"
			title="Throwaway Blaster"
			tagline="Ranged. Pistol. CQC locked, pack fed."
			cost="40 scrip"
		>
			<p>
				<strong>Range</strong> Reach to Near only. <strong>Damage</strong> 2 on a Hit, 4 on a
				Triumph. Disposable after the run; <span class="spec__word">serial-clean</span> and untraceable.
			</p>
		</Entry>

		<Entry
			level={3}
			kind="augment"
			title="Kestrel Optics"
			tagline="Sees what you would rather not."
		>
			<p>
				Two lenses in the orbit, a thermal layer, and a tiny voice that names what it sees. The
				chrome is rated for rain, not for sentiment.
			</p>
			<EntryField kind="specs" label="Specs">
				See in the dark to Far range. +1 to spot rolls. Needs a Neurolink to run the overlay.
			</EntryField>
		</Entry>

		<Entry
			level={3}
			kind="treasure"
			title="Lantern of Second Thoughts"
			tagline="A brass lantern with a very honest flame."
		>
			<p>Whoever carries it hears the doubts of anyone standing in its light.</p>
			<EntryField label="Rewind">Once per cycle, take back one thing you just said.</EntryField>
			<EntryField label="Fast Forward">Skip a conversation that was going nowhere.</EntryField>
		</Entry>

		<Entry
			level={3}
			kind="vehicle"
			title="Skyskiff Courier"
			tagline="Two seats, one fuel cell, no questions."
		>
			<p>A <span class="spec__word">ducted-fan</span> runabout built for rooftops and bad ideas.</p>
			<EntryField kind="specs" label="Specs">IL: 3. Durability: 10. Mod Slots: 2.</EntryField>
		</Entry>

		<Entry level={3} kind="drug" title="Slowglass">
			<p>A pale syrup sold in thimbles. The world gets quiet and a little too clear.</p>
			<EntryField kind="effect" label="Effects">Reroll one failed roll this scene.</EntryField>
			<EntryField kind="side-effect" label="Side effects">
				The next cycle begins with a Tough Choice you did not ask for.
			</EntryField>
		</Entry>

		<Entry
			level={3}
			kind="program"
			title="DDoS"
			tagline="Can't crack it? Bury it."
			cost="1 AP · Attack program, 2 SesHP"
		>
			<p>
				You flood a target system with junk traffic. It takes 1d4 SesHP of damage and cannot run
				programs until your next turn.
			</p>
		</Entry>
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
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--dc-space-lg);
		align-items: start;
	}

	.spec__row > * {
		min-inline-size: 0;
	}

	/* A hyphenated word moves to the next line whole, rather than breaking at its hyphen */
	.spec__word {
		white-space: nowrap;
	}
</style>
