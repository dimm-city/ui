<script lang="ts">
	/*
	 * Readout: a record's facts. A value in words, a value that leads somewhere, a count the game
	 * draws (a snippet), and a long value that wraps.
	 */
	import Panel from '#lib/game/Panel.svelte';
	import Readout from '#lib/game/Readout.svelte';
</script>

{#snippet allowance()}
	<span class="spec__count">3 of 6</span>
{/snippet}

<div class="spec" id="readout">
	<Panel title="Readout" meta="Keys and values">
		<Readout
			items={[
				{ term: 'Designation', value: 'she/her' },
				{ term: 'Species', value: 'Sporos', href: '#readout' },
				{ term: 'Allowance', value: allowance },
				{ term: 'Where I stay', value: 'A converted water tower above the Rootwarden markets' },
				{ term: 'Undermarketcatacombsofthegloam', value: 'Undermarketcatacombsofthegloam' },
				{ term: 'Where I am from', value: 'Undermarketcatacombsofthegloam', href: '#readout' }
			]}
		/>
	</Panel>
</div>

<style>
	.spec__count {
		font: var(--dcg-type-mono);
		font-variant-numeric: tabular-nums;
	}
</style>
