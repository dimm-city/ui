<script lang="ts">
	/*
	 * The book's pieces on /game/book: the components ported from the Dimm City books' print
	 * look (gp-dimm-city), one specimen each (<Name>Specimen.svelte beside this page, each its own
	 * anchor). The page finds the specimens itself, so a piece is added by adding its file. A
	 * look comes from the address (?theme=paper, neon, print or system); without one it is night.
	 */
	import '#lib/game/theme.css';
	import '#lib/game/fonts.css';
	import '#lib/game/specialties.css';
	// night.css is a link of the page's head, as on the kit page, so it leaves with the page
	import nightCss from '#lib/game/night.css?url';
	import type { Component } from 'svelte';
	import { page } from '$app/state';

	const found = import.meta.glob<{ default: Component }>('./*Specimen.svelte', { eager: true });
	const pieces = Object.entries(found)
		.map(([file, module]) => ({
			name: file.replace(/^\.\/|Specimen\.svelte$/g, ''),
			Specimen: module.default
		}))
		.sort((a, b) => a.name.localeCompare(b.name));

	// The look is read in the browser only: the address has no query while the site is built
	const theme = $derived(
		typeof window !== 'undefined' ? (page.url.searchParams.get('theme') ?? undefined) : undefined
	);
</script>

<svelte:head>
	<title>Book pieces</title>
	<link rel="stylesheet" href={nightCss} />
</svelte:head>

<div class="book" data-dc-theme={theme}>
	<main class="book__screen">
		<header class="book__head">
			<h1 class="book__title">Book pieces</h1>
			<p class="book__lead">
				The pieces of the Dimm City books from <code>@dimm-city/ui/game</code>: a specialty's skills
				and chains, callouts, stat blocks and entries, in each look.
			</p>
		</header>
		<div class="book__specimens" data-site-sections>
			{#each pieces as { name, Specimen } (name)}
				<section class="book__piece">
					<h2 class="book__name">{name}</h2>
					<Specimen />
				</section>
			{/each}
		</div>
	</main>
</div>

<style>
	.book {
		min-height: 100vh;
		background: var(--dcg-surface-void);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}

	/* One column that may shrink: a long word in a piece breaks there, it does not widen the page */
	.book__screen {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-xl);
		max-width: 52rem;
		margin: 0 auto;
		padding: var(--dc-space-xl) var(--dc-space-md);
	}

	.book__title {
		margin: 0;
		color: var(--dc-text-title);
		font: var(--dc-type-title);
		letter-spacing: var(--dc-type-heading-tracking);
		text-transform: var(--dc-type-heading-case);
	}

	.book__lead {
		max-width: var(--dc-measure);
		margin: var(--dc-space-sm) 0 0;
	}

	.book__specimens {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-2xl);
	}

	.book__piece {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-md);
	}

	.book__name {
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}
</style>
