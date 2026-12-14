<script lang="ts">
	import '#lib/game/theme.css';
	import '#lib/game/fonts.css';
	import { on } from 'svelte/events';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Button } from '#lib';
	import GameCard from '#lib/game/GameCard.svelte';
	import KeyArt from './KeyArt.svelte';

	// ?theme=paper|neon|system picks a look (read in the browser only: the address has no
	// query while the site is built)
	const query = $derived(
		typeof window !== 'undefined' ? page.url.searchParams : new URLSearchParams()
	);
	const theme = $derived(query.get('theme') ?? undefined);

	const click = (act: () => void) => (node: HTMLElement) => on(node, 'click', act);

	// The Solo RPG's home screen, as it stood on its main branch: four games, one with a latest
	// save (its Continue is the screen's one primary), one with an older save, one uploaded
	// (custom, with a remove button) and one from a GitHub source
	interface Game {
		slug: string;
		title: string;
		subtitle: string;
		custom?: boolean;
		source?: string;
		save?: { round: number; ago: string };
		latest?: boolean;
	}
	const games: Game[] = [
		{
			slug: 'future-lost',
			title: 'Future Lost',
			subtitle: 'Escape a failing tower, one card at a time.'
		},
		{
			slug: 'district-zero',
			title: 'District Zero',
			subtitle: 'A city that remembers every promise broken inside it.',
			save: { round: 3, ago: '5 min ago' },
			latest: true
		},
		{ slug: 'my-upload', title: 'My Upload', subtitle: '', custom: true },
		{
			slug: 'gh-game',
			title: 'Wolf Moon',
			subtitle: '',
			source: 'itlackey/wolf-moon',
			save: { round: 7, ago: '3 h ago' }
		}
	];
	const description = (g: Game) =>
		g.subtitle || (g.source ? 'From GitHub' : g.custom ? 'Your uploaded game' : '');

	let note = $state('');

	// The Story Library: finished runs, as the Solo RPG's Browse screen has them
	const stories = [
		{ title: 'Future Lost', kind: 'escaped', status: 'Escaped', detail: '12 rounds · Oct 3' },
		{
			title: 'District Zero',
			kind: 'kings',
			status: 'Taken by the fourth King',
			detail: '1 round · Oct 3'
		},
		{
			title: 'Wolf Moon',
			kind: 'stability',
			status: 'Fell when Stability reached 0',
			detail: '5 rounds · Oct 3'
		}
	];
</script>

{#snippet escaped()}
	<svg viewBox="0 0 24 24">
		<path d="M14 4h5v16h-5" />
		<path d="M3 12h11" />
		<path d="M10 8l4 4-4 4" />
	</svg>
{/snippet}
{#snippet kings()}
	<svg viewBox="0 0 24 24">
		<path d="M4 18h16" />
		<path d="M4 15l-1-9 5 4 4-6 4 6 5-4-1 9z" />
	</svg>
{/snippet}
{#snippet stability()}
	<svg viewBox="0 0 24 24">
		<path d="M2 12h5l2-5 3 10 2-5h8" />
	</svg>
{/snippet}

<div class="page" data-dc-theme={theme}>
	<main class="demo">
		<h1 class="demo__title">Game card</h1>
		<p class="demo__lead">
			<code>GameCard</code> from <code>@dimm-city/ui/game</code>: a game on a home screen (the
			poster) and a finished run in a library (the entry), as the Solo RPG draws them.
		</p>
		<nav aria-label="Looks">
			<p>
				<a class="demo__link" href={resolve('/game/gamecard')}>Brand</a> ·
				<a class="demo__link" href="{resolve('/game/gamecard')}?theme=paper">Paper</a> ·
				<a class="demo__link" href="{resolve('/game/gamecard')}?theme=neon">Neon</a> ·
				<a class="demo__link" href={resolve('/game')}>Game components</a>
			</p>
		</nav>

		<section aria-labelledby="poster">
			<h2 class="demo__heading" id="poster">Poster: a game on the home screen</h2>
			<div class="home-grid" data-testid="home-grid">
				{#each games as game, index (game.slug)}
					<GameCard
						title={game.title}
						{index}
						description={description(game)}
						meta="About 30 min"
						badge={game.source ?? (game.custom ? 'Custom' : undefined)}
						badgeVerbatim={!!game.source}
						badgeTitle={game.source ? 'Loaded from GitHub' : undefined}
						removeLabel="Remove custom game"
						onremove={game.custom ? () => (note = `Remove ${game.title}`) : undefined}
						data-testid="game-card-{game.slug}"
					>
						{#snippet art()}<KeyArt seed={game.slug} />{/snippet}
						{#snippet actions(titleId)}
							{#if game.save}
								<!-- prettier-ignore -->
								<Button
									variant={game.latest ? 'primary' : 'secondary'}
									--dc-button-height="60px"
									data-testid="resume-btn"
									aria-label="Continue, Round {game.save.round}, {game.save.ago}"
									aria-describedby={titleId}
									{@attach click(() => (note = `Continue ${game.title}`))}
									>Continue<br /><span class="detail"
										>{#each [`Round ${game.save.round}`, game.save.ago] as part, i (part)}<span class="detail-part"
												>{part}{i === 0 ? '\u00a0·' : ''}</span
											>{i === 0 ? ' ' : ''}{/each}</span
									></Button
								>
							{:else}
								<Button
									variant="secondary"
									--dc-button-height="60px"
									data-testid="start-btn"
									aria-describedby={titleId}
									{@attach click(() => (note = `Play ${game.title}`))}
								>
									Play
								</Button>
							{/if}
						{/snippet}
						{#snippet secondary(titleId)}
							{#if game.save}
								<Button
									variant="secondary"
									data-testid="new-game-btn"
									aria-describedby={titleId}
									{@attach click(() => (note = `New game ${game.title}`))}
								>
									New game
								</Button>
								<button
									type="button"
									class="dcg-game-card__link"
									data-dc-focus
									aria-describedby={titleId}
									onclick={() => (note = `Delete save ${game.title}`)}
								>
									Delete save
								</button>
							{/if}
						{/snippet}
					</GameCard>
				{/each}
			</div>
			<p class="demo__note" data-testid="note" role="status">{note}</p>
		</section>

		<section aria-labelledby="entry">
			<h2 class="demo__heading" id="entry">Entry: a finished run in a library</h2>
			<ul class="story-grid" data-testid="browse-grid">
				{#each stories as story, index (story.title)}
					<GameCard
						variant="entry"
						title={story.title}
						{index}
						status={story.status}
						tone={story.kind === 'escaped' ? 'accent' : 'danger'}
						detail={story.detail}
						actionLabel="Read story"
						icon={story.kind === 'escaped' ? escaped : story.kind === 'kings' ? kings : stability}
						menu={[
							{
								label: 'Delete story…',
								danger: true,
								onselect: () => (note = `Delete ${story.title}`)
							}
						]}
						onopen={() => (note = `Open ${story.title}`)}
						data-testid="story-card"
					/>
				{/each}
			</ul>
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

	/* The cards' grid, as the Solo RPG's home screen has it: two up, one on a phone. A poster
	   spans five rows of it (subgrid), so the rows line up */
	.home-grid {
		max-width: 960px;
		margin-inline: auto;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(var(--dc-space-md), 3vw, var(--dc-space-xl));
	}

	/* The Solo RPG's rows stand a further --dc-space-xl apart: a global rule of its own gives every
	   <article> that much padding below. The card keeps no such space; the page adds it. */
	.home-grid > :global(.dcg-game-card) {
		padding-bottom: var(--dc-space-xl);
	}

	@media (max-width: 640px) {
		.home-grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* The library's list, as Solo's Browse screen has it */
	.story-grid {
		max-width: 960px;
		margin-inline: auto;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: var(--dc-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (max-width: 640px) {
		.story-grid {
			grid-template-columns: 1fr;
			gap: var(--dc-space-md);
		}
	}

	/* The second line of a Continue button: where the save stands, in sentence case */
	.detail {
		font-size: 0.875rem;
		font-weight: 400;
		letter-spacing: 0;
		text-transform: none;
	}

	/* Each part of the save line stays whole ("5 min ago"); the line breaks only after a dot */
	.detail-part {
		white-space: nowrap;
	}

	/* In the card's narrow actions (large text on a phone) the line is a step smaller, so its last
	   part and the button's mark share a line */
	@container (width < 15rem) {
		.detail {
			font-size: 0.75rem;
		}
	}
</style>
