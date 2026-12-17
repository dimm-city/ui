<script lang="ts">
	/*
	 * Screen kit: every piece of the game's screen kit in every state, one specimen a piece (a
	 * <Name>Specimen.svelte beside this page, each its own anchor). The library's form of the
	 * Console's kit sheet: the brand's night with game/night.css, as a dark-only interface has
	 * it, or a look from the address (?theme=paper, neon, print or system) for the library's checks, or
	 * without night.css (?night=off), as an app that does not import it has the kit. The pieces
	 * stand in groups by what they are for, each under the name it is imported by; ?group= shows
	 * one group alone. The last group, Book (?group=book), is the book's pieces: the components
	 * ported from the Dimm City books' print look, with game/specialties.css imported for the
	 * specialties their specimens set with data-dc-specialty.
	 */
	import '#lib/game/theme.css';
	import '#lib/game/specialties.css';
	import '#lib/game/fonts.css';
	// night.css is a link of the page's head, so ?night=off can leave it out
	import nightCss from '#lib/game/night.css?url';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { tick, type Component } from 'svelte';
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
	import SpreadSpecimen from './SpreadSpecimen.svelte';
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
	import SheetSpecimen from './SheetSpecimen.svelte';
	import SkillSpecimen from './SkillSpecimen.svelte';
	import ApChipSpecimen from './ApChipSpecimen.svelte';
	import RollTheDieSpecimen from './RollTheDieSpecimen.svelte';
	import SkillChainSpecimen from './SkillChainSpecimen.svelte';
	import SpecialtyIntroSpecimen from './SpecialtyIntroSpecimen.svelte';
	import SpecialtyCardSpecimen from './SpecialtyCardSpecimen.svelte';
	import ClassTagSpecimen from './ClassTagSpecimen.svelte';
	import OutcomesSpecimen from './OutcomesSpecimen.svelte';
	import RollTableSpecimen from './RollTableSpecimen.svelte';
	import CalloutSpecimen from './CalloutSpecimen.svelte';
	import DefinitionSpecimen from './DefinitionSpecimen.svelte';
	import StepsSpecimen from './StepsSpecimen.svelte';
	import StatBlockSpecimen from './StatBlockSpecimen.svelte';
	import StatStripSpecimen from './StatStripSpecimen.svelte';
	import EntrySpecimen from './EntrySpecimen.svelte';
	import FactionCardSpecimen from './FactionCardSpecimen.svelte';
	import ChoiceCardSpecimen from './ChoiceCardSpecimen.svelte';
	import SectionSpecimen from './SectionSpecimen.svelte';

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

	/** The pieces by what they are for, like heights side by side: a piece's name as it is
	 *  imported, its specimen, and whether the specimen takes the screen's width */
	const groups: { id: string; title: string; pieces: [string, Component, boolean?][] }[] = [
		{
			id: 'panels',
			title: 'Panels',
			pieces: [
				['Panel', PanelSpecimen],
				['Plate', PlateSpecimen],
				['RowGroup', RowGroupSpecimen],
				['Fold', FoldSpecimen],
				['Panel, its head', PanelHeadSpecimen, true],
				['Spread', SpreadSpecimen, true]
			]
		},
		{
			id: 'text',
			title: 'Text and facts',
			pieces: [
				['Name', NameSpecimen],
				['Reading', ReadingSpecimen],
				['Readout', ReadoutSpecimen],
				['Portrait', PortraitSpecimen]
			]
		},
		{
			id: 'status',
			title: 'Status',
			pieces: [
				['Chip', ChipSpecimen],
				['Notice', NoticeSpecimen],
				['Pips', PipsSpecimen]
			]
		},
		{
			id: 'lists',
			title: 'Lists and tables',
			pieces: [
				['List, ListRow', ListSpecimen],
				['LinkTabs, Table, Pagination', TabsFilterSpecimen],
				['Table', TableSpecimen, true]
			]
		},
		{
			id: 'ways',
			title: 'Ways through',
			pieces: [
				['Doors, Door', DoorsSpecimen],
				['LinkTabs', LinkTabsSpecimen]
			]
		},
		{
			id: 'actions',
			title: 'Actions and fields',
			pieces: [
				['ActionBar', ActionBarSpecimen],
				['IconButton', IconButtonSpecimen],
				['QuietLink', QuietLinkSpecimen],
				['PickOne, Field', PickOneSpecimen],
				['Slot', SlotSpecimen],
				['FieldRow', FieldRowSpecimen, true]
			]
		},
		{ id: 'screen', title: 'A whole screen', pieces: [['The finish', FinishSpecimen, true]] },
		{
			id: 'book',
			title: 'Book',
			pieces: [
				['Sheet', SheetSpecimen, true],
				['Skill, Ability, RollTheDie', SkillSpecimen, true],
				['ApChip', ApChipSpecimen],
				['RollTheDie', RollTheDieSpecimen],
				['SkillChain', SkillChainSpecimen, true],
				['SpecialtyIntro', SpecialtyIntroSpecimen, true],
				['SpecialtyCard', SpecialtyCardSpecimen, true],
				['ClassTag', ClassTagSpecimen],
				['Outcomes', OutcomesSpecimen],
				['RollTable', RollTableSpecimen],
				['Callout', CalloutSpecimen, true],
				['Definition', DefinitionSpecimen, true],
				['Steps', StepsSpecimen],
				['StatBlock', StatBlockSpecimen, true],
				['StatStrip, GlanceTile', StatStripSpecimen, true],
				['Entry, EntryField', EntrySpecimen, true],
				['FactionCard', FactionCardSpecimen, true],
				['ChoiceCard', ChoiceCardSpecimen, true],
				['Section', SectionSpecimen, true]
			]
		}
	];

	// The group is read once the page is in the browser, as the built page holds every piece; a
	// piece the address names is then brought back into view
	let group = $state<string | null>(null);
	afterNavigate(async () => {
		group = page.url.searchParams.get('group');
		await tick();
		if (group) document.getElementById(location.hash.slice(1))?.scrollIntoView();
	});
	const shown = $derived(
		groups.some((g) => g.id === group) ? groups.filter((g) => g.id === group) : groups
	);
	const only = (id?: string) => {
		const asked = [...query].filter(([name]) => name !== 'group');
		if (id) asked.push(['group', id]);
		return resolve('/game/kit') + (asked.length ? `?${new URLSearchParams(asked)}` : '');
	};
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
			<p>
				<a class="kit__link" href="{resolve('/game/kit')}?night=off">Without night.css</a> ·
				<a class="kit__link" href={resolve('/game')}>Game components</a>
			</p>
			<nav class="kit__groups" aria-label="Groups">
				<!-- eslint-disable svelte/no-navigation-without-resolve -- only() resolves the address -->
				<a class="kit__link" href={only()} aria-current={shown.length > 1 ? 'true' : undefined}>
					All
				</a>
				{#each groups as g (g.id)}
					<a
						class="kit__link"
						href={only(g.id)}
						aria-current={shown.length === 1 && shown[0] === g ? 'true' : undefined}
					>
						{g.title}
					</a>
				{/each}
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</nav>
		</header>

		<div class="kit__specimens" data-site-sections>
			{#each shown as g (g.id)}
				<h2 class="kit__group">{g.title}</h2>
				{#each g.pieces as [name, Specimen, wide] (name)}
					<div class="kit__piece" class:kit__piece--wide={wide}>
						<p class="kit__name">{name}</p>
						<Specimen />
					</div>
				{/each}
			{/each}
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

	.kit__groups {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-xs) var(--dc-space-md);
		margin-top: var(--dc-space-lg);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.kit__groups > .kit__link {
		padding-block: var(--dc-space-xs);
		text-decoration: none;
	}

	.kit__groups > [aria-current] {
		color: var(--dc-text-title);
		box-shadow: inset 0 calc(-2 * var(--dc-hairline-width)) currentcolor;
	}

	/* Panels side by side where they fit, each a column at least 20rem wide */
	.kit__specimens {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		align-items: start;
		gap: var(--dc-space-md);
	}

	.kit__group {
		grid-column: 1 / -1;
		margin-block: var(--dc-space-2xl) 0;
		font: var(--dc-type-heading);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
		color: var(--dc-text-title);
	}

	/* A piece's name, as it is imported */
	.kit__name {
		margin-block: 0 var(--dc-space-xs);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		color: var(--dc-text-label);
	}

	/* The finish's specimen is a screen's width: its panels stand side by side; the head's is 35rem
	   whatever column the others take */
	.kit__piece--wide {
		grid-column: 1 / -1;
	}
</style>
