<script lang="ts">
	/*
	 * List and ListRow: rows that open (with chips, current, out, still, a number, no lead; a
	 * compact pager under them), rows you choose, side by side where two fit (chosen, a
	 * warning, a refusal), with a row a rule keeps, and a brief list (beside a pane: no lines).
	 */
	import { Pagination } from '#lib';
	import Chip from '#lib/game/Chip.svelte';
	import List from '#lib/game/List.svelte';
	import ListRow from '#lib/game/ListRow.svelte';
	import Panel from '#lib/game/Panel.svelte';

	const page = (n: number) => `?page=${n}#list`;
</script>

{#snippet person()}
	<svg class="spec__glyph" viewBox="0 0 24 24" aria-hidden="true">
		<circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 4-7 8-7s7 2 8 7" />
	</svg>
{/snippet}

{#snippet place()}
	<svg class="spec__glyph" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" />
	</svg>
{/snippet}

{#snippet lock()}
	<svg class="spec__glyph" viewBox="0 0 24 24" aria-hidden="true">
		<rect x="5" y="11" width="14" height="10" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
	</svg>
{/snippet}

{#snippet shared()}<Chip label="Shared" tone="info" />{/snippet}
{#snippet hidden()}<Chip label="Private" tone="draft" />{/snippet}
{#snippet twoChips()}<Chip label="Yours" /><Chip label="Private" tone="draft" />{/snippet}
{#snippet twelve()}<span>12</span>{/snippet}

<div class="spec" id="list">
	<Panel title="Rows that open" meta="List, ListRow" flush>
		<List>
			<ListRow
				title="Mox Ashgrin"
				meta="Sporos · Wirephreak"
				href="#list"
				lead={person}
				trail={shared}
			/>
			<ListRow
				title="Saint Velvet"
				meta="Sporos · Augmerc and Proxy"
				href="#list"
				lead={person}
				trail={hidden}
			/>
			<ListRow
				title="The Burrows"
				meta="In Market District"
				line="The current row: the bar, the tint, and the diamond in place of the chevron. Its line holds a long word whole where it can: Saintwexleymarrowgateundercroft."
				href="#list"
				lead={place}
				current
			/>
			<ListRow
				title="Market District"
				meta="In Dimm City"
				href="#list"
				lead={place}
				out
				outLabel="On the website"
				data-sveltekit-reload=""
			/>
			<ListRow
				title="Two chips"
				meta="In a narrow row they wrap; the mark keeps the end"
				href="#list"
				lead={person}
				trail={twoChips}
			/>
			<ListRow
				title="3 characters"
				meta="Holds it"
				says="A sentence in a row stands in the reading face, in sentence case."
				lead={person}
			/>
			<ListRow title="A row with no lead" meta="2026-12-14 · Private" href="#list" trail={twelve} />
		</List>
		{#snippet foot()}
			<Pagination page={1} pages={3} href={page} compact />
		{/snippet}
	</Panel>

	<Panel title="Rows you choose" meta="Two to a line where two fit" flush>
		<List label="Professional Courtesy" columns="field">
			<ListRow title="Dead or Alive" meta="Link 1" name="ability" value="1" checked />
			<ListRow title="Killer Instinct" meta="Link 2" name="ability" value="2" checked />
			<ListRow
				title="Hemorrhage"
				meta="Link 3"
				says="Not learned. Link 4 needs it."
				name="ability"
				value="3"
				tone="warning"
			/>
			<ListRow
				title="Toxins of the Trade"
				meta="Link 4"
				says="Refused: learn Hemorrhage first."
				name="ability"
				value="4"
				tone="refused"
				checked
			/>
			<ListRow title="Last Word" meta="Link 5" name="ability" value="5" />
		</List>
		<List>
			<ListRow title="Address" meta="Kept: a public row keeps its address" lead={lock} locked />
		</List>
	</Panel>
	<Panel title="Beside a pane" meta="List brief" flush data-testid="list-brief">
		<List brief>
			<ListRow
				title="Market District"
				meta="District · 12 places"
				href="#list"
				line="The pane beside the list shows this line; the brief row draws its title and meta."
			/>
			<ListRow
				title="The Burrows"
				meta="District · 9 places"
				href="#list"
				line="Under the market, where the roots go down."
			/>
		</List>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	.spec__glyph {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
	}
</style>
