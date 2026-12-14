<script lang="ts">
	import '#lib/game/theme.css';
	import '#lib/game/fonts.css';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import DiceThemePicker, { type DiceTheme } from '#lib/game/DiceThemePicker.svelte';
	import black from './previews/black.webp';
	import earth from './previews/earth.webp';
	import fire from './previews/fire.webp';
	import ice from './previews/ice.webp';
	import glitterparty from './previews/glitterparty.webp';
	import pinkdreams from './previews/pinkdreams.webp';
	import radiant from './previews/radiant.webp';
	import tigerking from './previews/tigerking.webp';
	import water from './previews/water.webp';
	import white from './previews/default.webp';

	// ?theme=paper|neon|system picks a look (read in the browser only: the address has no
	// query while the site is built)
	const query = $derived(
		typeof window !== 'undefined' ? page.url.searchParams : new URLSearchParams()
	);
	const theme = $derived(query.get('theme') ?? undefined);

	// The previews are the Solo RPG's, rendered once with its own dice-box; the last theme has none
	const themes: DiceTheme[] = [
		{ key: 'default', name: 'White', preview: white },
		{ key: 'black', name: 'Black', preview: black },
		{ key: 'pinkdreams', name: 'Pink Dreams', preview: pinkdreams },
		{ key: 'radiant', name: 'Radiant', preview: radiant },
		{ key: 'fire', name: 'Fire', preview: fire },
		{ key: 'ice', name: 'Ice', preview: ice },
		{ key: 'water', name: 'Water', preview: water },
		{ key: 'earth', name: 'Earth', preview: earth },
		{ key: 'glitterparty', name: 'Glitter Party', preview: glitterparty },
		{ key: 'tigerking', name: 'Tiger King', preview: tigerking },
		{ key: 'plain', name: 'No picture' }
	];

	let chosen = $state('fire');
	let heard = $state('');
</script>

<div class="page" data-dc-theme={theme}>
	<main class="demo">
		<h1 class="demo__title">Dice theme</h1>
		<p class="demo__lead">
			<code>DiceThemePicker</code> from <code>@dimm-city/ui/game</code>: <code>PickOne</code> with a small
			picture of a die in each tile. It only chooses; the game applies the theme.
		</p>
		<nav aria-label="Looks">
			<p>
				<a class="demo__link" href={resolve('/game/dice')}>Brand</a> ·
				<a class="demo__link" href="{resolve('/game/dice')}?theme=paper">Paper</a> ·
				<a class="demo__link" href="{resolve('/game/dice')}?theme=neon">Neon</a> ·
				<a class="demo__link" href={resolve('/game')}>Game components</a>
			</p>
		</nav>

		<section aria-labelledby="picker" id="dice">
			<h2 class="demo__heading" id="picker">The picker</h2>
			<div data-testid="dice-picker">
				<DiceThemePicker {themes} bind:value={chosen} onchange={(key) => (heard = key)} />
			</div>
			<p class="demo__note" data-testid="dice-state">
				Chosen: {chosen}. Last change heard: {heard || 'none'}.
			</p>
		</section>
	</main>
</div>

<style>
	.page {
		min-height: 100vh;
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
	}

	.demo {
		max-width: var(--dc-frame-max);
		margin: 0 auto;
		padding: var(--dc-space-xl) var(--dc-frame-gutter) var(--dc-space-5xl);
	}

	.demo__title {
		margin: 0;
		font: var(--dc-type-title);
		color: var(--dc-text-title);
	}

	.demo__lead {
		max-width: var(--dc-measure);
		font: var(--dc-type-lead);
	}

	/* A long name (DiceThemePicker) breaks rather than run off a 320px screen at 200% text */
	.demo__lead :global(code) {
		overflow-wrap: anywhere;
	}

	.demo__link {
		color: var(--dc-link);
	}

	.demo__note {
		min-height: 1.5em;
		font: var(--dc-type-small);
	}

	.demo__heading {
		margin: var(--dc-space-2xl) 0 var(--dc-space-md);
		font: var(--dc-type-heading);
		color: var(--dc-text-heading);
	}
</style>
