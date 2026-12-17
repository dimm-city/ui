<script lang="ts">
	/*
	 * RollTable: a random table, one die and equal rows; then one without a die, with its own
	 * result head.
	 */
	import RollTable from '#lib/game/RollTable.svelte';
</script>

<div class="spec" id="roll-table">
	<p class="spec__note">
		A random table: one die, equal rows. The roll is set off in the mono face; the caption bar holds
		the die and the name.
	</p>

	<div class="spec__item">
		<RollTable
			caption="Pocket lint"
			die="d20"
			rows={[
				{ roll: '1–4', result: 'A bent key that opens nothing nearby.' },
				{ roll: '5–8', result: 'Half a noodle voucher, still valid.' },
				{ roll: '9–12', result: 'A dead earbud with a name scratched in.' },
				{ roll: '13–16', result: 'A folded map of a different district.' },
				{ roll: '17–20', result: 'A battered signal flare.' }
			]}
		/>
	</div>

	<p class="spec__note">Without a die, with its own result head.</p>

	<div class="spec__item">
		<RollTable
			caption="Street rumours"
			resultHead="Rumour"
			rows={[
				{ roll: '1', result: 'The Undercroft is flooding again, and somebody opened the gates.' },
				{ roll: '2', result: 'A Streetwarden was seen buying a ticket out of the district.' },
				{ roll: '3', result: 'Antidisestablishmentarianismcorporationholdingsincorporatedlimited.' }
			]}
		/>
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

	.spec__item {
		max-inline-size: 40rem;
	}
</style>
