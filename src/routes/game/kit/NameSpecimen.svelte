<script lang="ts">
	/*
	 * Name: a typed name with its kicker, naming its panel (a record's head), and a long one that
	 * wraps. On a screen the name is level 1; here, under the kit's own h1, level 2.
	 */
	import Name from '#lib/game/Name.svelte';
	import Panel from '#lib/game/Panel.svelte';
</script>

<div class="spec" id="name">
	<Panel title="Character" labelledby="kit-name">
		<Name name="Mox Ashgrin" kicker="Rook Mallow's character" id="kit-name" />
	</Panel>
	<Panel title="Location" labelledby="kit-name-long">
		<Name name="The Undercroft of Saint Wexley-Marrowgate" kicker="Edit" id="kit-name-long" />
	</Panel>
	<Panel title="A long word" labelledby="kit-name-word">
		<Name
			name="Undermarketcatacombsofthegloam"
			kicker="Undermarketcatacombsofthegloam"
			id="kit-name-word"
		/>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}
</style>
