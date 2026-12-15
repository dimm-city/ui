<script lang="ts">
	/*
	 * LinkTabs: a row of links with one current (it wraps, never scrolls), and upright steps in
	 * groups, numbered, each state with its mark: done (one with its count seen), to fix, changed, a
	 * warning, and the
	 * current one keeping its state's colour.
	 */
	import LinkTabs from '#lib/game/LinkTabs.svelte';
	import Panel from '#lib/game/Panel.svelte';
</script>

<div class="spec" id="link-tabs">
	<Panel title="Links in a row" meta="LinkTabs" flush>
		<LinkTabs
			label="Whose characters"
			current="#link-tabs"
			items={[
				{ href: '#link-tabs', label: 'Yours' },
				{ href: '#link-tabs-all', label: 'All' },
				{ href: '#link-tabs-shared', label: 'Shared with the whole table' }
			]}
		/>
	</Panel>
	<Panel title="Steps" meta="Upright, in groups" flush>
		<LinkTabs
			label="Parts of the form"
			upright
			current="#link-tabs-path"
			items={[
				{ href: '#link-tabs-name', label: 'Name', index: '01', state: 'done', group: 'Who' },
				{
					href: '#link-tabs-path',
					label: 'Path',
					index: '02',
					state: 'error',
					stateLabel: 'To fix 1',
					group: 'Who'
				},
				{
					href: '#link-tabs-abilities',
					label: 'Abilities',
					index: '03',
					state: 'done',
					meta: '3 learned',
					group: 'Who'
				},
				{ href: '#link-tabs-augs', label: 'Augs', index: '04', state: 'changed', group: 'Gear' },
				{
					href: '#link-tabs-items',
					label: 'Inventory',
					index: '05',
					state: 'warning',
					stateLabel: 'Check 2',
					group: 'Gear'
				},
				{
					href: '#link-tabs-notes',
					label: 'Notes',
					index: '06',
					stateLabel: 'Empty',
					group: 'Gear'
				}
			]}
		/>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
