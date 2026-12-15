<script lang="ts">
	/*
	 * Slot and Slots: a body read (one wide slot, then pairs, one empty), lines of an inventory,
	 * and a body chosen in a form (a select in each slot, its facts again under it, one refused,
	 * one empty).
	 */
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
</script>

<div class="spec" id="slot">
	<Panel title="A body, read" meta="Slots, Slot">
		<Slots layout="body" label="Augs">
			<Slot index="01" label="Neurolink" value="Standard Neurolink" meta="0 EP" wide />
			<Slot index="02" label="Left eye" value="Optic Lens" meta="1 EP · 2 Mod Slots" />
			<Slot index="03" label="Right eye" />
			<Slot index="04" label="Left arm" value="Grip Plates" meta="1 EP" />
			<Slot index="05" label="Right arm" value="Wrist Blade" meta="2 EP · Weapon" />
		</Slots>
	</Panel>
	<Panel title="Inventory" meta="Lines">
		<Slots label="Inventory">
			<Slot index="01" value="Glowcap lantern" meta="From the Codex" />
			<Slot index="02" value="A tin of rust-red spores" meta="Your own words" />
			<Slot index="03" />
		</Slots>
	</Panel>
	<Panel title="A body, chosen" meta="In a form">
		<Slots layout="controls" label="Augs">
			<Slot index="02" label="Left eye" name="aug-left-eye" value="lens" options={eyes} />
			<Slot index="03" label="Right eye" name="aug-right-eye" options={eyes} />
			<Slot
				index="04"
				label="Left arm"
				name="aug-left-arm"
				value="blade"
				options={arms}
				error="Refused: a Wrist Blade needs the right arm."
			/>
		</Slots>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
