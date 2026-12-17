<script lang="ts">
	/*
	 * Section: a titled section in each of the book's eight kinds, told by its shape, its bar and
	 * its edge.
	 */
	import Section from '#lib/game/Section.svelte';
</script>

<div class="spec" id="section">
	<p class="spec__note">
		A titled section in each of the book's eight kinds: the kind of words it holds is told by its
		shape, its bar and its edge.
	</p>

	<div class="spec__stack">
		<Section kind="panel" title="Action Economy">
			<p>
				On your turn you get <strong>one Move and one Action</strong>. Spend Augment Points to push
				past it.
			</p>
			<ul>
				<li><strong>Move:</strong> shift one Distance band. Free.</li>
				<li><strong>Action:</strong> attack, hack, or trigger an ability.</li>
			</ul>
		</Section>

		<Section kind="reference" title="Street Prices">
			<table>
				<thead><tr><th>Item</th><th>Cost</th></tr></thead>
				<tbody>
					<tr><td>Noodle voucher</td><td>2 DC</td></tr>
					<tr><td>Signal flare</td><td>15 DC</td></tr>
					<tr><td>Fixer's favour</td><td>40 DC</td></tr>
				</tbody>
			</table>
			<p>Prices are for a Tuesday. Ask the fixer on a Friday.</p>
		</Section>

		<Section kind="lore" title="The Lower Monoverse">
			<p>
				Where the city keeps what it would rather forget: dripping pipework, dead billboards, and
				neighbours who still wave.
			</p>
			<h3>What the pipes say</h3>
			<p>Every drip has a schedule. Learn it and the Lower Monoverse will let you pass.</p>
		</Section>

		<Section kind="dm" title="Running a Chase">
			<p>Keep the pressure on. Let the dice say who gets away, and let the city complicate it.</p>
		</Section>

		<Section kind="choose" title="Pick a Quirk">
			<ul>
				<li>Hums when nervous.</li>
				<li>Never sits with their back to a door.</li>
				<li>Collects bus tickets.</li>
			</ul>
		</Section>

		<Section kind="challenge" title="The Rooftop Dash">
			<p>The crew must cross four rooftops before the drones sweep back round.</p>
			<h3>Option: the cable</h3>
			<p>Roll Agility. On a success, you slide across and land running.</p>
		</Section>

		<Section kind="slate" title="The Core Loop">
			<ol>
				<li>The Dream Master presents a situation.</li>
				<li>The Dreamers declare intent.</li>
				<li>The fiction resolves, sometimes on a die, sometimes on a word.</li>
			</ol>
		</Section>

		<Section kind="shard" title="The Neon Bazaar" label="Fiction">
			<p>
				Hologram haze cuts the gloom you're stumbling through. Flickering ads claw the air above hot
				blades of neon, and the scent of burnt oil rides over hot garbage.
			</p>
		</Section>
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

	.spec__stack {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-lg);
		padding-inline-end: var(--dc-space-sm);
	}

	.spec__stack > :global(*) {
		min-inline-size: 0;
	}
</style>
