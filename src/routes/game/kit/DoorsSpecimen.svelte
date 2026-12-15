<script lang="ts">
	/*
	 * Doors and Door: a group of doors under its name (a codex's kinds, each with its counts, some
	 * with a glyph and a long name),
	 * and doors with a glyph and a sentence (the tools of those who keep the game).
	 */
	import Door from '#lib/game/Door.svelte';
	import Doors from '#lib/game/Doors.svelte';
	import Panel from '#lib/game/Panel.svelte';
</script>

{#snippet tool()}
	<svg class="spec__glyph" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M4 20h4L19 9l-4-4L4 16Z M13 7l4 4" />
	</svg>
{/snippet}

<div class="spec" id="doors">
	<Panel title="Doors" meta="Doors, Door">
		<Doors label="World">
			<Door href="#doors" title="Locations" meta={['42 rows', '3 drafts']} />
			<Door href="#doors" title="Species" meta="7 rows" />
			<Door href="#doors" title="Factions" meta={['12 rows', 'No drafts']} />
		</Doors>
		<Doors label="Rules and equipment">
			<Door href="#doors" title="Specialties" meta="12 rows">{@render tool()}</Door>
			<Door href="#doors" title="Cybernetics" meta="64 rows">{@render tool()}</Door>
			<Door href="#doors" title="Hacking Programs" meta="23 rows">{@render tool()}</Door>
		</Doors>
	</Panel>
	<Panel title="Long names" meta="One line each">
		<Doors label="The catalog">
			<Door href="#doors" title="Dimmer Abilities" meta="18 rows">{@render tool()}</Door>
			<Door href="#doors" title="Hacking Programs" meta="23 rows">{@render tool()}</Door>
			<Door href="#doors" title="Species and kinds" meta="7 rows">{@render tool()}</Door>
			<Door href="#doors" title="Specialties and chains" meta="12 rows">{@render tool()}</Door>
		</Doors>
	</Panel>
	<Panel title="One to a line" meta="columns one">
		<Doors columns="one" data-testid="doors-one">
			<Door href="#doors" title="Suggested values" says="Words characters wrote.">
				{@render tool()}
			</Door>
			<Door href="#doors" title="People" says="Who signs in, and their roles.">
				{@render tool()}
			</Door>
			<Door href="#doors" title="Roles" says="Who may do what.">
				{@render tool()}
			</Door>
		</Doors>
	</Panel>
	<Panel title="Tools" meta="With a glyph and a sentence">
		<Doors>
			<Door
				href="#doors"
				title="Suggested values"
				says="Words a character wrote where a list was offered."
			>
				{@render tool()}
			</Door>
			<Door href="#doors" title="People" says="Who signs in, and their roles.">
				{@render tool()}
			</Door>
		</Doors>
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
