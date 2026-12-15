<script lang="ts">
	/*
	 * Portrait: in a row's lead, a picture and the citizen glyph where there is none; at a Plate's
	 * size, a picture that says what it shows, and none.
	 */
	import List from '#lib/game/List.svelte';
	import ListRow from '#lib/game/ListRow.svelte';
	import Panel from '#lib/game/Panel.svelte';
	import Portrait from '#lib/game/Portrait.svelte';

	// A picture made here, so the kit needs no file: a figure on a dusk sky
	const picture =
		'data:image/svg+xml,' +
		encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">' +
				'<defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#3b1f5c"/>' +
				'<stop offset="1" stop-color="#0d6b73"/></linearGradient></defs>' +
				'<rect width="60" height="60" fill="url(#g)"/>' +
				'<circle cx="30" cy="24" r="10" fill="#e9d8a6"/><path d="M12 60c2-14 9-20 18-20s16 6 18 20z" fill="#14213d"/></svg>'
		);
</script>

{#snippet withPicture()}<Portrait src={picture} />{/snippet}
{#snippet without()}<Portrait />{/snippet}

<div class="spec" id="portrait">
	<Panel title="Portraits" meta="Portrait" flush>
		<List>
			<ListRow title="Mox Ashgrin" meta="Sporos · Wirephreak" href="#portrait" lead={withPicture} />
			<ListRow title="Saint Velvet" meta="No picture yet" href="#portrait" lead={without} />
		</List>
	</Panel>
	<Panel title="On a plate" meta="size plate">
		<div class="spec__row">
			<Portrait src={picture} alt="A figure under a dusk sky" size="plate" />
			<Portrait size="plate" />
		</div>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	.spec__row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-md);
	}
</style>
