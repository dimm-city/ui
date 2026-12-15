<script lang="ts">
	/*
	 * Chip: each tone, in a row of states as a record's head shows them. Then chips a press takes
	 * (onclick): the book's rows under a field, the one in the field pressed, with a long word.
	 */
	import Chip from '#lib/game/Chip.svelte';
	import Panel from '#lib/game/Panel.svelte';

	const ideals = ['Curious', 'Loyal', 'Ruthless', 'Undermarketcatacombsofthegloam'];
	let ideal = $state('Loyal');
</script>

<div class="spec" id="chip">
	<Panel title="Chip" meta="Six tones">
		<ul class="spec__chips">
			<li><Chip label="Yours" /></li>
			<li><Chip label="Shared" tone="info" /></li>
			<li><Chip label="Private" tone="draft" /></li>
			<li><Chip label="Chosen" tone="chosen" /></li>
			<li><Chip label="To fix 2" tone="warning" /></li>
			<li><Chip label="Refused" tone="danger" /></li>
			<li><Chip label="Undermarketcatacombsofthegloam" tone="warning" /></li>
		</ul>
	</Panel>
	<Panel title="Chip, pressed" meta="Ideal: {ideal}">
		<ul class="spec__chips" aria-label="Ideals from the book">
			{#each ideals as word (word)}
				<li>
					<Chip
						label={word}
						pressed={ideal === word}
						onclick={() => (ideal = word)}
						data-testid="suggestion"
					/>
				</li>
			{/each}
		</ul>
	</Panel>
</div>

<style>
	.spec__chips {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* A flex item may be narrower than its longest word: the chip then breaks it */
	.spec__chips > li {
		min-inline-size: 0;
	}
</style>
