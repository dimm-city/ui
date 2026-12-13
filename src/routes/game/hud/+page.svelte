<script lang="ts">
	import '#lib/game/theme.css';
	import '#lib/game/fonts.css';
	import { on } from 'svelte/events';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Button, ButtonRow } from '#lib';
	import Hud from '#lib/game/Hud.svelte';
	import HudCell, { type HudTone } from '#lib/game/HudCell.svelte';

	// ?theme=paper|neon|system picks a look (read in the browser only: the address has no
	// query while the site is built)
	const query = $derived(
		typeof window !== 'undefined' ? page.url.searchParams : new URLSearchParams()
	);
	const theme = $derived(query.get('theme') ?? undefined);

	const click = (act: () => void) => (node: HTMLElement) => on(node, 'click', act);

	// The Solo RPG's six cells: the caller works the tone out from the value
	let stability = $state(9);
	let kings = $state(2);
	const stabilityTone = $derived<HudTone>(
		stability <= 4 ? 'danger' : stability <= 15 ? 'warning' : 'success'
	);
	const kingsTone = $derived<HudTone>(kings >= 3 ? 'danger' : 'neutral');
	const cards = 31;
	const tokens = 6;

	// A match HUD, as dc-cyberwar's GameInfo has it
	const hp = 18;
	const hpMax = 24;
</script>

{#snippet pips(lit: number)}
	{#each [0, 1, 2, 3] as i (i)}
		<span class="pip" class:pip--lit={i < lit}></span>
	{/each}
{/snippet}

<div class="page" data-dc-theme={theme}>
	<main class="demo">
		<h1 class="demo__title">HUD</h1>
		<p class="demo__lead">
			<code>Hud</code> and <code>HudCell</code> from <code>@dimm-city/ui/game</code>: a row of
			status cells, each a label over a value on the LED face.
		</p>
		<nav aria-label="Looks">
			<p>
				<a class="demo__link" href={resolve('/game/hud')}>Brand</a> ·
				<a class="demo__link" href="{resolve('/game/hud')}?theme=paper">Paper</a> ·
				<a class="demo__link" href="{resolve('/game/hud')}?theme=neon">Neon</a> ·
				<a class="demo__link" href={resolve('/game')}>Game components</a>
			</p>
		</nav>

		<section aria-labelledby="solo">
			<h2 class="demo__heading" id="solo">Six cells, as the Solo RPG has them</h2>
			<div data-testid="solo-hud">
				<Hud label="Game status">
					<HudCell
						label="Stability"
						value={stability}
						max={20}
						tone={stabilityTone}
						fraction={stability / 20}
						data-testid="cell-stability"
					/>
					<HudCell label="Kings" value={kings} max={4} tone={kingsTone}>
						{#snippet foot()}{@render pips(kings)}{/snippet}
					</HudCell>
					<HudCell label="Roll" value="--" valueText="none yet" />
					<HudCell label="Cards" value={cards} digits={2} fraction={cards / 52} />
					<HudCell label="Aces" value={1} max={4}>
						{#snippet foot()}{@render pips(1)}{/snippet}
					</HudCell>
					<HudCell label="Tokens" value={tokens} max={10} fraction={tokens / 10} />
				</Hud>
			</div>
			<ButtonRow>
				<Button variant="secondary" {@attach click(() => (stability = Math.max(0, stability - 3)))}>
					Lose 3 Stability
				</Button>
				<Button
					variant="secondary"
					{@attach click(() => (stability = Math.min(20, stability + 3)))}
				>
					Gain 3 Stability
				</Button>
				<Button variant="secondary" {@attach click(() => (kings = (kings + 1) % 5))}>
					Next King
				</Button>
			</ButtonRow>
			<p class="demo__note" data-testid="tone-note">Stability is {stabilityTone}.</p>
		</section>

		<section aria-labelledby="tones">
			<h2 class="demo__heading" id="tones">Tones</h2>
			<div data-testid="tones-hud">
				<Hud label="Tones">
					<HudCell label="Neutral" value={12} max={20} fraction={0.6} />
					<HudCell label="Success" value={18} max={20} tone="success" fraction={0.9} />
					<HudCell label="Warning" value={11} max={20} tone="warning" fraction={0.55} />
					<HudCell label="Danger" value={3} max={20} tone="danger" fraction={0.15} />
				</Hud>
			</div>
		</section>

		<section aria-labelledby="match">
			<h2 class="demo__heading" id="match">A match HUD</h2>
			<div data-testid="match-hud">
				<Hud label="Match">
					<HudCell label="Your HP" value={hp} max={hpMax} tone="warning" fraction={hp / hpMax} />
					<HudCell label="Round" value={3} max={10} />
					<HudCell label="Their HP" value={7} max={hpMax} tone="danger" fraction={7 / hpMax} />
				</Hud>
			</div>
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

	/* The game's own foot marks: four small squares, lit or not */
	.pip {
		width: 0.625rem;
		height: 0.625rem;
		border: var(--dc-hairline-width) solid currentColor;
		opacity: 0.35;
	}

	.pip--lit {
		background: currentColor;
		opacity: 1;
	}
</style>
