<script lang="ts">
	/*
	 * RowGroup: a chain's five Links to choose from, under its head and count (two a rule keeps,
	 * one chosen, a warning, one open), and the same chain read only, its head a heading with whose it is over its name.
	 */
	import ListRow from '#lib/game/ListRow.svelte';
	import Panel from '#lib/game/Panel.svelte';
	import RowGroup from '#lib/game/RowGroup.svelte';
</script>

{#snippet chosen()}<span>3 of 5</span>{/snippet}
{#snippet held()}<span>2 of 5</span>{/snippet}

<div class="spec" id="row-group">
	<Panel title="Rows in a group" meta="RowGroup" flush>
		<RowGroup title="Old Debts" count={chosen}>
			<ListRow
				title="Know a Guy"
				meta="Link 1"
				says="Kept: the character holds it."
				name="ability"
				value="1"
				checked
				locked
			/>
			<ListRow title="Favours Owed" meta="Link 2" name="ability" value="2" checked locked />
			<ListRow title="Street Credit" meta="Link 3" name="ability" value="3" checked />
			<ListRow
				title="Called In"
				meta="Link 4"
				says="Learn Street Credit first."
				name="ability"
				value="4"
				tone="warning"
			/>
			<ListRow title="Untouchable" meta="Link 5" name="ability" value="5" />
		</RowGroup>
	</Panel>
	<Panel title="Read only" meta="A heading over the rows" flush>
		<RowGroup title="Old Debts" kicker="Wirephreak" level={3} count={held}>
			<ListRow title="Know a Guy" meta="Link 1" href="#row-group" />
			<ListRow title="Favours Owed" meta="Link 2" href="#row-group" />
		</RowGroup>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
