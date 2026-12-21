<script lang="ts">
	/*
	 * Readout: a record's facts. A value in words, a value that leads somewhere, a count the game
	 * draws (a snippet), and a long value that wraps.
	 */
	import Panel from '#lib/game/Panel.svelte';
	import Readout from '#lib/game/Readout.svelte';
	import Reading from '#lib/game/Reading.svelte';
	const LONG = 'The Burrows, under the Market District and the Old Spore Works';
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
	<!-- A record as a site draws it: the facts the last thing in the panel's body, the last value a
	     link, and the facts beside a text that is taller (then the other way round) -->
	<Panel title="A record" meta="Facts, then text" data-testid="readout-record">
		<div class="spec__record">
			<Readout
				smallLinks
				items={[
					{ term: 'Kind', value: 'Tunnel' },
					{ term: 'Depth', value: '12 m' },
					{ term: 'In', value: 'The Burrows', href: '#readout' }
				]}
			/>
			<Reading>
				<p>
					The Burrows run under the Market District, a city of tunnels the Sporos dug before the
					towers rose. Long text in a screen is a Reading: the body face at the measure.
				</p>
				<p>
					Its first block is the lead. The facts beside it are shorter than the text, so they end
					where their own last line ends, not where the text does.
				</p>
			</Reading>
		</div>
	</Panel>
	<Panel title="Links and plain" meta="Same words, same rows" data-testid="readout-links">
		<Readout
			data-testid="links-pairs"
			items={[
				{ term: 'First', value: 'Tunnel' },
				{ term: 'One line', value: 'The Burrows' },
				{ term: 'One line', value: 'The Burrows', href: '#readout' },
				{ term: 'Lines', value: LONG },
				{ term: 'Lines', value: LONG, href: '#readout' },
				{ term: 'Last', value: 'Tunnel' }
			]}
		/>
		<Readout data-testid="last-plain" items={[{ term: 'Last', value: 'The Burrows' }]} />
		<Readout data-testid="after-plain" items={[{ term: 'Next', value: 'Tunnel' }]} />
		<Readout
			data-testid="last-link"
			items={[{ term: 'Last', value: 'The Burrows', href: '#readout' }]}
		/>
		<Readout data-testid="after-link" items={[{ term: 'Next', value: 'Tunnel' }]} />
		<Readout data-testid="last-lines" items={[{ term: 'Last', value: LONG, href: '#readout' }]} />
		<Readout data-testid="after-lines" items={[{ term: 'Next', value: 'Tunnel' }]} />
	</Panel>
	<Panel title="A tall record" meta="Facts taller than the text" data-testid="readout-tall">
		<div class="spec__record">
			<Readout
				items={[
					{ term: 'Designation', value: 'she/her' },
					{ term: 'Species', value: 'Sporos' },
					{ term: 'Where I stay', value: 'A converted water tower above the Rootwarden markets' },
					{
						term: 'Where I am from',
						value: 'The Burrows, under the Market District',
						href: '#readout'
					}
				]}
			/>
			<Reading><p>A short note.</p></Reading>
		</div>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	.spec__record {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: var(--dcg-panel-gap);
		align-items: start;
	}

	.spec__count {
		font: var(--dcg-type-mono);
		font-variant-numeric: tabular-nums;
	}
</style>
