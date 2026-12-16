<script lang="ts">
	/*
	 * Screen kit: every piece of the game's screen kit in every state, one specimen a piece (a
	 * <Name>Specimen.svelte beside this page, each its own anchor). The library's form of the
	 * Console's kit sheet: the brand's night with game/night.css, as a dark-only interface has
	 * it, or a look from the address (?theme=paper, neon or system) for the library's checks, or
	 * without night.css (?night=off), as an app that does not import it has the kit.
	 */
	import '#lib/game/theme.css';
	import '#lib/game/fonts.css';
	// night.css is a link of the page's head, so ?night=off can leave it out
	import nightCss from '#lib/game/night.css?url';
	import { beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import FieldRowSpecimen from './FieldRowSpecimen.svelte';
	import PanelSpecimen from './PanelSpecimen.svelte';
	import PanelHeadSpecimen from './PanelHeadSpecimen.svelte';
	import NameSpecimen from './NameSpecimen.svelte';
	import ReadingSpecimen from './ReadingSpecimen.svelte';
	import ChipSpecimen from './ChipSpecimen.svelte';
	import ReadoutSpecimen from './ReadoutSpecimen.svelte';
	import ListSpecimen from './ListSpecimen.svelte';
	import NoticeSpecimen from './NoticeSpecimen.svelte';
	import ActionBarSpecimen from './ActionBarSpecimen.svelte';
	import QuietLinkSpecimen from './QuietLinkSpecimen.svelte';
	import IconButtonSpecimen from './IconButtonSpecimen.svelte';
	import RowGroupSpecimen from './RowGroupSpecimen.svelte';
	import FoldSpecimen from './FoldSpecimen.svelte';
	import PortraitSpecimen from './PortraitSpecimen.svelte';
	import PipsSpecimen from './PipsSpecimen.svelte';
	import SlotSpecimen from './SlotSpecimen.svelte';
	import LinkTabsSpecimen from './LinkTabsSpecimen.svelte';
	import PlateSpecimen from './PlateSpecimen.svelte';
	import DoorsSpecimen from './DoorsSpecimen.svelte';
	import TableSpecimen from './TableSpecimen.svelte';
	import PickOneSpecimen from './PickOneSpecimen.svelte';
	import TabsFilterSpecimen from './TabsFilterSpecimen.svelte';
	import FinishSpecimen from './FinishSpecimen.svelte';

	// A stylesheet stays in the document once loaded, and night.css changes the core's surfaces:
	// this page is left by a full load, so the other pages keep theirs
	beforeNavigate(({ to, willUnload, cancel }) => {
		if (willUnload || !to || to.url.pathname === location.pathname) return;
		cancel();
		location.assign(to.url.href);
	});

	// The look is read in the browser only: the address has no query while the site is built
	const query = $derived(
		typeof window !== 'undefined' ? page.url.searchParams : new URLSearchParams()
	);
	const theme = $derived(query.get('theme') ?? undefined);
	const night = $derived(query.get('night') !== 'off');
</script>

<svelte:head>
	<title>Screen kit</title>
	{#if night}<link rel="stylesheet" href={nightCss} />{/if}
</svelte:head>

<div class="kit" data-dc-theme={theme}>
	<main class="kit__screen">
		<header class="kit__head">
			<h1 class="kit__title">Screen kit</h1>
			<p class="kit__lead">
				The pieces of a game's interface from <code>@dimm-city/ui/game</code>: titled panels on a
				night void, their rows, facts and notices. Every piece, every state.
			</p>
			<nav aria-label="Looks">
				<p>
					<a class="kit__link" href={resolve('/game/kit')}>Night</a> ·
					<a class="kit__link" href="{resolve('/game/kit')}?theme=paper">Paper</a> ·
					<a class="kit__link" href="{resolve('/game/kit')}?theme=neon">Neon</a> ·
					<a class="kit__link" href="{resolve('/game/kit')}?night=off">Without night.css</a> ·
					<a class="kit__link" href={resolve('/game')}>Game components</a>
				</p>
			</nav>
		</header>

		<div class="kit__specimens" data-site-sections>
			<!-- One line a piece, in the order the pieces were added -->
			<PanelSpecimen />
			<FieldRowSpecimen />
			<PanelHeadSpecimen />
			<NameSpecimen />
			<ReadingSpecimen />
			<ChipSpecimen />
			<ReadoutSpecimen />
			<ListSpecimen />
			<NoticeSpecimen />
			<ActionBarSpecimen />
			<QuietLinkSpecimen />
			<IconButtonSpecimen />
			<RowGroupSpecimen />
			<FoldSpecimen />
			<PortraitSpecimen />
			<PipsSpecimen />
			<SlotSpecimen />
			<LinkTabsSpecimen />
			<PlateSpecimen />
			<DoorsSpecimen />
			<TableSpecimen />
			<PickOneSpecimen />
			<TabsFilterSpecimen />
			<FinishSpecimen />
		</div>
	</main>
</div>

<style>
	/* The void, with its still grid, behind the panels */
	.kit {
		position: relative;
		isolation: isolate;
		min-height: 100vh;
		background: var(--dcg-surface-void);
		color: var(--dc-text-body);
	}

	.kit::before {
		position: absolute;
		inset: 0;
		z-index: var(--dcg-z-behind);
		background-image: var(--dcg-void-grid);
		background-size: var(--dcg-void-grid-size) var(--dcg-void-grid-size);
		opacity: var(--dcg-void-grid-strength);
		content: '';
		pointer-events: none;
	}

	.kit__screen {
		max-width: var(--dc-frame-max);
		margin: 0 auto;
		padding: var(--dc-space-xl) var(--dc-frame-gutter) var(--dc-space-5xl);
	}

	/* The title's size reads the head's width */
	.kit__head {
		container-type: inline-size;
	}

	.kit__title {
		margin: 0;
		font: var(--dcg-type-screen-title);
		color: var(--dc-text-title);
	}

	.kit__lead {
		max-width: var(--dc-measure);
		font: var(--dc-type-lead);
	}

	.kit__link {
		color: var(--dc-link);
	}

	/* Panels side by side where they fit, each a column at least 20rem wide */
	.kit__specimens {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		align-items: start;
		gap: var(--dc-space-md);
		margin-top: var(--dc-space-xl);
	}

	/* The finish's specimen is a screen's width: its panels stand side by side; the head's is 35rem
	   whatever column the others take */
	.kit__specimens > :global(#finish),
	.kit__specimens > :global(#field-row),
	.kit__specimens > :global(#panel-head) {
		grid-column: 1 / -1;
	}
</style>
