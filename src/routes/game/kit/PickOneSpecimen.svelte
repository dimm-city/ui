<script lang="ts">
	/*
	 * PickOne, a Field's select and a Combobox's field in a panel of the kit: the library's own
	 * controls, which night draws on the kit's surfaces (their paddings on the scale, their
	 * boundaries at 3:1).
	 */
	import Field from '#lib/components/Field.svelte';
	import PickOne from '#lib/components/PickOne.svelte';
	import Panel from '#lib/game/Panel.svelte';

	let path = $state('');
</script>

<div class="spec" id="pick-one">
	<Panel title="Choose one" meta="PickOne, Field">
		<PickOne
			legend="Path"
			bind:value={path}
			options={[
				{
					value: 'dual',
					label: 'Dual Specialist',
					hint: 'Two specialties, a shorter list of abilities'
				},
				{ value: 'general', label: 'Generalist', hint: 'One specialty, a longer one' },
				{ value: 'none', label: 'Not yet', hint: 'Decide at the table', disabled: true }
			]}
		/>
		<Field label="Species" control="select" value="sporos">
			<option value="sporos">Sporos</option>
			<option value="human">Human</option>
		</Field>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
