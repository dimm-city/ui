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

<!-- The foot as a site writes it: a snippet, line breaks and indentation round a pager that draws
     nothing where there is one page -->
{#snippet more()}
	<Pagination compact page={1} pages={4} href={(at) => `#tabs-filter-page-${at}`} label="Pages" />
{/snippet}

{#snippet none()}
	<Pagination compact page={1} pages={1} href={(at) => `#tabs-filter-page-${at}`} label="Pages" />
{/snippet}

{#snippet words()}
	3 of 9 shown
{/snippet}

<div class="spec" id="tabs-filter">
	<Panel title="On record" meta="3 people" flush foot={more} data-testid="foot-pager">
		<LinkTabs items={tabs} current="#tabs-filter" label="Roles" />
		<Table {columns} {rows} plain />
	</Panel>
	<Panel title="On record" meta="No one" flush foot={none} data-testid="foot-none">
		<LinkTabs items={tabs} current="#tabs-filter-founders" label="Roles of those on record" />
		<Notice>No one here.</Notice>
	</Panel>
	<Panel title="Words in the foot" meta="Not hidden" flush foot={words} data-testid="foot-words">
		<Notice>3 of 9 shown below.</Notice>
	</Panel>
	<Panel title="No foot" meta="As before" flush data-testid="foot-absent">
		<Notice>A panel with no foot prop.</Notice>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
