<script lang="ts">
	/*
	 * The finish (docs/design.md, "The finish"): the pieces as a screen puts them together. A
	 * panel with a band above its title (a form's chapter and its progress); two
	 * panels side by side, one with an action in its head and one without, whose heads are one
	 * height; a panel of rows; a text field, a select and a button on one line, one height; and
	 * four readouts, whose numerals stand on one line, one with the game's own marks under it.
	 * e2e/finish.test.ts holds every specimen of this page to the rules with finishOf.
	 */
	import { Button, Field } from '#lib';
	import Chip from '#lib/game/Chip.svelte';
	import Hud from '#lib/game/Hud.svelte';
	import HudCell from '#lib/game/HudCell.svelte';
	import List from '#lib/game/List.svelte';
	import ListRow from '#lib/game/ListRow.svelte';
	import Panel from '#lib/game/Panel.svelte';
	import Pips from '#lib/game/Pips.svelte';

	let search = $state('');
	let kind = $state('all');
</script>

{#snippet shared()}<Chip label="Shared" tone="info" />{/snippet}

<div class="spec" id="finish">
	<Panel title="Abilities" index="09" meta="Allowance 3 / 6">
		{#snippet above()}
			<span>Loadout</span>
			<Pips value={12} max={13} first={[2, 7, 11]}>12 of 13 filled in</Pips>
		{/snippet}
		<p>A step of a form in its chapter: the chapter and its progress in a band of the head.</p>
	</Panel>
	<div class="spec__pair">
		<Panel title="Journal" meta="3 entries">
			<p>A head with an action at its end.</p>
			{#snippet action()}
				<Button href="#finish">New entry</Button>
			{/snippet}
		</Panel>
		<Panel title="Notes" meta="None yet">
			<p>The same head with no action: as high as its neighbour's.</p>
		</Panel>
	</div>
	<Panel title="Characters" meta="2 characters" flush>
		<List>
			<ListRow title="Mox Ashgrin" meta="Sporos · Wirephreak" href="#finish" trail={shared} />
			<ListRow title="Saint Velvet" meta="Human · Ghostwire" href="#finish" />
		</List>
	</Panel>
	<Panel title="Find a place" meta="Search">
		<form class="spec__line" action="#finish" onsubmit={(event) => event.preventDefault()}>
			<Field label="Name" bind:value={search} />
			<Field label="Kind" control="select" bind:value={kind}>
				<option value="all">Every kind</option>
				<option value="district">District</option>
				<option value="site">Site</option>
			</Field>
			<Button type="submit">Search</Button>
		</form>
	</Panel>
	<Hud label="Status">
		<HudCell label="Stability" value={14} max={20} fraction={14 / 20} />
		<HudCell label="Kings" value={1} max={4}>
			{#snippet foot()}<Pips value={1} max={4} />{/snippet}
		</HudCell>
		<HudCell label="Roll" value="--" valueText="none yet" />
		<HudCell label="Tokens" value={6} max={10} />
	</Hud>
</div>

<style>
	.spec {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dcg-gap-panels);
	}

	/* Two panels side by side where each has 16rem, one under the other below that */
	.spec__pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		align-items: start;
		gap: var(--dcg-gap-panels);
	}

	/* A field, a select and a button on one line where they fit, their bottoms level */
	.spec__line {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--dcg-gap-group);
	}

	.spec__line > :global(*) {
		flex: 1 1 10rem;
	}

	.spec__line > :global(:last-child) {
		flex: none;
	}
</style>
