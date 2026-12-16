<script lang="ts">
	/*
	 * Pips: a budget part spent, one spent past its end (hatched after a gap), one past a limit
	 * (the warning colour), a count in groups, and pips at a group's head.
	 */
	import Panel from '#lib/game/Panel.svelte';
	import Pips from '#lib/game/Pips.svelte';
	import Readout from '#lib/game/Readout.svelte';
</script>

{#snippet spent()}<Pips value={3} max={6}>3 of 6 spent</Pips>{/snippet}
{#snippet past()}<Pips value={8} max={6}>8 of 6: 2 over</Pips>{/snippet}
{#snippet limit()}<Pips value={12} max={10} tone="warning">12 of 10: over the limit</Pips>{/snippet}
{#snippet groups()}<Pips value={7} max={15} first={[5, 10]}>7 of 15 filled in</Pips>{/snippet}

<div class="spec" id="pips">
	<Panel title="Counts" meta="Pips">
		<Readout
			items={[
				{ term: 'Ability Allowance', value: spent },
				{ term: 'Spent past it', value: past },
				{ term: 'Ego Points', value: limit },
				{ term: 'In parts', value: groups }
			]}
		/>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
