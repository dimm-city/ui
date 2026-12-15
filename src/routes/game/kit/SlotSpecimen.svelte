<script lang="ts">
	/*
	 * Slot and Slots: a body read (one wide slot, then pairs, one empty), lines of an inventory,
	 * and a body chosen in a form (a select in each slot, its facts again under it, one refused,
	 * one empty), which ends with a Fold that is an empty slot: the slots the catalog has nothing
	 * for.
	 */
	import Fold from '#lib/game/Fold.svelte';
	import Panel from '#lib/game/Panel.svelte';
	import Slot from '#lib/game/Slot.svelte';
	import Slots from '#lib/game/Slots.svelte';

	const eyes = [
		{ value: '', label: 'Nothing' },
		{ value: 'lens', label: 'Optic Lens', meta: '1 EP · 2 Mod Slots' },
		{ value: 'night', label: 'Night Sight Implant', meta: '2 EP · 1 Mod Slot' }
	];
	const arms = [
		{ value: '', label: 'Nothing' },
		{ value: 'grip', label: 'Grip Plates', meta: '1 EP' },
		{ value: 'blade', label: 'Wrist Blade', meta: '2 EP · Weapon' }
	];
	const none = { value: '', label: 'Nothing in the catalog' };
	// The left eye's last change, for the browser test that a choice made before the scripts
	// ran is heard as they do
	let changed = $state('');
</script>

<div class="spec" id="slot" data-changed={changed}>
	<Panel title="A body, read" meta="Slots, Slot">
		<Slots layout="body" label="Augs">
			<Slot index="01" label="Neurolink" value="Standard Neurolink" meta="0 EP" wide />
			<Slot index="02" label="Left eye" value="Optic Lens" meta="1 EP · 2 Mod Slots" />
			<Slot index="03" label="Right eye" />
			<Slot
				index="04"
				label="Left arm"
				value="Grip Plates"
				meta="1 EP"
				href="#slot"
				data-testid="slot-linked"
			/>
			<Slot index="05" label="Right arm" value="Wrist Blade" meta="2 EP · Weapon" />
		</Slots>
	</Panel>
	<Panel title="Inventory" meta="Lines">
		<Slots label="Inventory">
			<Slot index="01" value="Glowcap lantern" meta="From the Codex" href="#slot" />
			<Slot index="02" value="A tin of rust-red spores" meta="Your own words" />
			<Slot index="03" />
		</Slots>
	</Panel>
	<Panel title="A body, chosen" meta="In a form">
		<Slots layout="controls" label="Augs">
			<Slot
				index="02"
				label="Left eye"
				name="aug-left-eye"
				value="lens"
				options={eyes}
				onchange={(value) => (changed = value)}
			/>
			<Slot index="03" label="Right eye" name="aug-right-eye" options={eyes} />
			<Slot
				index="04"
				label="Left arm"
				name="aug-left-arm"
				value="blade"
				options={arms}
				error="Refused: a Wrist Blade needs the right arm."
			/>
			<Fold
				title="8 slots with nothing in the catalog"
				meta="05 to 12 · Nervous system to Right ear"
				empty
				data-testid="fold-empty"
			>
				{#snippet lead()}
					<svg class="spec__glyph" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M4 8l8-4 8 4v9l-8 4-8-4z M4 8l8 4 8-4 M12 12v9" />
					</svg>
				{/snippet}
				<p>
					The catalog has no aug for these slots yet. What your Dream Master allows goes in the note
					below.
				</p>
				<Slots layout="controls" label="Slots with nothing in the catalog">
					<Slot index="05" label="Nervous system" name="aug-nervous" options={[none]} />
				</Slots>
			</Fold>
		</Slots>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	.spec__glyph {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
	}
</style>
