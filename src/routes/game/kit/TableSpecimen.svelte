<script lang="ts">
	/*
	 * Table: a Ledger to choose rows from, with a chosen row and its bulk bar; a plain Ledger, with
	 * nothing to choose and a link in a cell; and a Ledger after a bulk action, a refused row
	 * still chosen with its reason under it. A name of one long word stays inside the row; a name of
	 * three letters is still a whole target.
	 */
	import ActionBar from '#lib/game/ActionBar.svelte';
	import Chip from '#lib/game/Chip.svelte';
	import Notice from '#lib/game/Notice.svelte';
	import Panel from '#lib/game/Panel.svelte';
	import QuietLink from '#lib/game/QuietLink.svelte';
	import Table, { type TableColumn, type TableRow } from '#lib/game/Table.svelte';

	const places: TableColumn[] = [
		{ key: 'name', label: 'Name' },
		{ key: 'state', label: 'State' },
		{ key: 'world', label: 'World' },
		{ key: 'under', label: 'Under' }
	];
	const placeRows: TableRow[] = [
		{
			name: 'Dimm City',
			href: '#table',
			value: '1',
			cells: { state: publicChip, world: 'The Ether', under: 'Nothing' }
		},
		{
			name: 'The Burrows',
			href: '#table',
			value: '2',
			checked: true,
			cells: { state: publicChip, world: 'The Ether', under: 'Market District' }
		},
		{
			name: 'The Great Market',
			href: '#table',
			value: '3',
			cells: { state: draftChip, world: 'The Ether', under: 'Market District' }
		},
		{
			name: 'Undermarketcatacombsofthegloam',
			href: '#table',
			value: '4',
			cells: { state: draftChip, world: 'The Ether', under: 'The Great Market' }
		},
		{
			name: 'Vat',
			href: '#table',
			value: '5',
			cells: { state: publicChip, world: 'The Ether', under: 'The Burrows' }
		}
	];

	const history: TableColumn[] = [
		{ key: 'when', label: 'When' },
		{ key: 'who', label: 'Who' },
		{ key: 'what', label: 'What' }
	];
	const historyRows: TableRow[] = [
		{
			name: '2026-12-15 10:42 UTC',
			cells: {
				when: when1,
				who: { text: 'Ash Corvane', href: '#table' },
				what: 'Gave the role Dream Master.'
			}
		},
		{
			name: '2026-11-18 20:31 UTC',
			cells: {
				when: when2,
				who: { text: 'Vesper Gloam', href: '#table' },
				what: 'Removed the role Dream Master.'
			}
		}
	];

	const augs: TableColumn[] = [
		{ key: 'name', label: 'Name' },
		{ key: 'state', label: 'State' },
		{ key: 'kind', label: 'Kind' },
		{ key: 'slot', label: 'Slot' },
		{ key: 'ego', label: 'Ego Points' }
	];
	const augRows: TableRow[] = [
		{
			name: 'UniArm 100',
			href: '#table',
			value: '1',
			checked: true,
			cells: { state: publicChip, kind: 'Aug', slot: 'Limb', ego: '0' }
		},
		{
			name: 'Neurolink',
			href: '#table',
			value: '2',
			cells: { state: publicChip, kind: 'Aug', slot: 'Neurolink', ego: '1' }
		},
		{
			name: 'Third Eye',
			href: '#table',
			value: '6',
			cells: { state: draftChip, kind: 'Mod', slot: 'None', ego: '0' }
		}
	];
</script>

{#snippet publicChip()}<Chip label="Public" tone="info" />{/snippet}
{#snippet draftChip()}<Chip label="Draft" tone="draft" />{/snippet}
{#snippet when1()}<time datetime="2026-12-15T10:42:00.000Z">2026-12-15 10:42 UTC</time>{/snippet}
{#snippet when2()}<time datetime="2026-11-18T20:31:00.000Z">2026-11-18 20:31 UTC</time>{/snippet}

{#snippet bulk(label: string)}
	<ActionBar bulk>
		{#snippet grow()}
			<span>{label}</span>
		{/snippet}
		{#snippet end()}
			<QuietLink name="action" value="publish">Publish</QuietLink>
			<QuietLink name="action" value="draft">Unpublish</QuietLink>
			<QuietLink name="action" value="delete" tone="danger">Delete</QuietLink>
		{/snippet}
	</ActionBar>
{/snippet}

<div class="spec" id="table">
	<form class="spec__form" method="post" action="#table" aria-label="Places chosen">
		<Panel title="Ledger" meta="9 places · 1 draft" flush>
			<Table
				columns={places}
				rows={placeRows}
				selectable="id"
				refusals={{ '2': 'Not made a draft: a public row with rows under it.' }}
			/>
		</Panel>
		{@render bulk('1 chosen')}
	</form>
	<Panel title="Ledger, plain" meta="Nothing to choose" flush>
		<Table columns={history} rows={historyRows} plain />
	</Panel>
	<form class="spec__form" method="post" action="#table" aria-label="Augs chosen">
		<Panel title="On record" meta="9 rows" flush>
			<Notice tone="danger" role="alert">
				2 of 3 unpublished. Refused: <a href="#table">UniArm 100</a>
			</Notice>
			<Table
				columns={augs}
				rows={augRows}
				selectable="id"
				refusals={{ '1': 'Not made a draft. It is used by: characters who have it installed.' }}
				data-testid="ledger-chosen"
			/>
		</Panel>
		{@render bulk('1 chosen')}
	</form>
</div>

<style>
	/* A Ledger takes the kit's whole width, as a list screen's panel does */
	.spec {
		display: grid;
		grid-column: 1 / -1;
		gap: var(--dcg-panel-gap);
	}

	.spec__form {
		display: grid;
		gap: var(--dcg-panel-gap);
		margin: 0;
	}
</style>
