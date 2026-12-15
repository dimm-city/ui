<script lang="ts">
	/*
	 * Portrait: in a row's lead, a picture and the citizen glyph where there is none; at a Plate's
	 * size, a picture that says what it shows, and none. An upright picture (3:4, a character's)
	 * and a wide one (4:3) fill the square at both sizes and are cut to it; `whole`, each picture at
	 * its own shape, a very tall and a very wide one too, and none.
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
	// A picture of its own shape, its width and height given, as a photograph has them
	const shaped = (w: number, h: number) =>
		'data:image/svg+xml,' +
		encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 10}" height="${h * 10}" viewBox="0 0 ${w} ${h}">` +
				`<rect width="${w}" height="${h}" fill="#0d6b73"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 3}" fill="#e9d8a6"/></svg>`
		);
	const upright = shaped(30, 40);
	const wide = shaped(40, 30);
	// The picture's own page and an upload's preview: a very tall and a very wide picture
	const tall = shaped(30, 200);
	const banner = shaped(200, 30);
</script>

{#snippet withPicture()}<Portrait src={picture} />{/snippet}
{#snippet without()}<Portrait />{/snippet}
{#snippet uprightLead()}<Portrait src={upright} data-testid="portrait-upright" />{/snippet}
{#snippet wideLead()}<Portrait src={wide} data-testid="portrait-wide" />{/snippet}

<div class="spec" id="portrait">
	<Panel title="Portraits" meta="Portrait" flush>
		<List>
			<ListRow title="Mox Ashgrin" meta="Sporos · Wirephreak" href="#portrait" lead={withPicture} />
			<ListRow title="Saint Velvet" meta="No picture yet" href="#portrait" lead={without} />
			<ListRow title="Ilsa Thorn" meta="An upright picture" href="#portrait" lead={uprightLead} />
			<ListRow title="Brother Lumen" meta="A wide picture" href="#portrait" lead={wideLead} />
		</List>
	</Panel>
	<Panel title="On a plate" meta="size plate">
		<div class="spec__row">
			<Portrait src={picture} alt="A figure under a dusk sky" size="plate" />
			<Portrait size="plate" />
			<Portrait src={upright} alt="A pale moon, upright" size="plate" data-testid="plate-upright" />
			<Portrait src={wide} alt="A pale moon, wide" size="plate" data-testid="plate-wide" />
		</div>
	</Panel>
	<Panel title="Whole" meta="size whole">
		<div class="spec__row">
			<Portrait src={upright} alt="A pale moon, 3:4" size="whole" data-testid="whole-upright" />
			<Portrait src={wide} alt="A pale moon, 4:3" size="whole" data-testid="whole-wide" />
			<Portrait src={tall} alt="A pale moon, very tall" size="whole" data-testid="whole-tall" />
			<Portrait src={banner} alt="A pale moon, very wide" size="whole" data-testid="whole-banner" />
			<Portrait size="whole" />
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
