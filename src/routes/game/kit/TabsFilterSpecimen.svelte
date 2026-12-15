<script lang="ts">
	/*
	 * Tabs that filter a list: LinkTabs are the first thing in the body of the flush Panel whose list
	 * they filter, over a plain Table (or a Notice where there is no row), and the foot's pager
	 * (Pagination, compact) draws nothing where there is one page, so the foot takes no room.
	 */
	import Pagination from '#lib/components/Pagination.svelte';
	import LinkTabs from '#lib/game/LinkTabs.svelte';
	import Notice from '#lib/game/Notice.svelte';
	import Panel from '#lib/game/Panel.svelte';
	import Table, { type TableColumn, type TableRow } from '#lib/game/Table.svelte';

	const tabs = [
		{ href: '#tabs-filter', label: 'Everyone' },
		{ href: '#tabs-filter-founders', label: 'Founders' },
		{ href: '#tabs-filter-masters', label: 'Dream Masters' },
		{ href: '#tabs-filter-dreamers', label: 'Dreamers' }
	];
	const columns: TableColumn[] = [
		{ key: 'name', label: 'Name' },
		{ key: 'role', label: 'Role' }
	];
	const rows: TableRow[] = [
		{
			name: 'Ash Corvane',
			cells: { name: { text: 'Ash Corvane', href: '#tabs-filter' }, role: 'Founder' }
		},
		{
			name: 'Vesper Gloam',
			cells: { name: { text: 'Vesper Gloam', href: '#tabs-filter' }, role: 'Dream Master' }
		},
		{
			name: 'Rook Mallow',
			cells: { name: { text: 'Rook Mallow', href: '#tabs-filter' }, role: 'Dreamer' }
		}
	];
</script>

{#snippet pager(pages: number)}
	<Pagination compact page={1} {pages} href={(at) => `#tabs-filter-page-${at}`} label="Pages" />
{/snippet}

<div class="spec" id="tabs-filter">
	<Panel title="On record" meta="3 people" flush>
		<LinkTabs items={tabs} current="#tabs-filter" label="Roles" />
		<Table {columns} {rows} plain />
		{#snippet foot()}{@render pager(4)}{/snippet}
	</Panel>
	<Panel title="On record" meta="No one" flush>
		<LinkTabs items={tabs} current="#tabs-filter-founders" label="Roles of those on record" />
		<Notice>No one here.</Notice>
		{#snippet foot()}{@render pager(1)}{/snippet}
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
