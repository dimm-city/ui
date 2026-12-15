<script lang="ts">
	/*
	 * FieldRow: a row of fields with one action after them. A hinted text field, two selects and an
	 * outline Search; and a text field alone with a filled Search.
	 */
	import { Button, Field } from '#lib';
	import FieldRow from '#lib/game/FieldRow.svelte';
	import Panel from '#lib/game/Panel.svelte';

	const worlds = ['Any world', 'The Ether', 'The Monoverse'];
	const kinds = ['Any kind', 'Place', 'Species', 'Faction'];
</script>

<div class="spec" id="field-row">
	<Panel title="Find" meta="FieldRow" data-testid="find-many">
		<form method="get" action="#field-row" aria-label="Find places">
			<FieldRow>
				<Field label="Name" name="q" hint="At least 2 characters of a name." />
				<Field label="World" name="world" control="select">
					{#each worlds as w (w)}<option>{w}</option>{/each}
				</Field>
				<Field label="Kind" name="kind" control="select">
					{#each kinds as k (k)}<option>{k}</option>{/each}
				</Field>
				{#snippet action()}
					<Button variant="outline" type="submit">Search</Button>
				{/snippet}
			</FieldRow>
		</form>
	</Panel>
	<Panel title="Find, one field" meta="FieldRow" data-testid="find-one">
		<form method="get" action="#field-row" aria-label="Search the codex">
			<FieldRow>
				<Field label="Search for" name="s" />
				{#snippet action()}
					<Button type="submit">Search</Button>
				{/snippet}
			</FieldRow>
		</form>
	</Panel>
	<Panel title="Find, a select alone" meta="FieldRow" data-testid="find-select">
		<form method="get" action="#field-row" aria-label="Filter by state">
			<FieldRow>
				<Field label="State" name="state" control="select">
					<option>Any state</option>
					<option>Published</option>
					<option>Draft</option>
				</Field>
				{#snippet action()}
					<Button variant="outline" type="submit">Search</Button>
				{/snippet}
			</FieldRow>
		</form>
	</Panel>
	<Panel title="Find, a field and a select" meta="FieldRow" data-testid="find-field-select">
		<form method="get" action="#field-row" aria-label="Find in the ledger">
			<FieldRow>
				<Field label="Name" name="q" />
				<Field label="World" name="world" control="select">
					{#each worlds as w (w)}<option>{w}</option>{/each}
				</Field>
				{#snippet action()}
					<Button type="submit">Search</Button>
				{/snippet}
			</FieldRow>
		</form>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	form {
		margin: 0;
	}
</style>
