<script lang="ts">
	/*
	 * The book's HTML: what the Gutterpress plugin (gp-dimm-city) writes for each of the book's
	 * content components, from the fixtures in test/plugin-html (scripts/plugin-html.mjs), drawn by
	 * game/book.css alone, as a site that renders a book's Markdown has it. The screen kit's Book
	 * group (/game/kit?group=book) draws the same things with the pieces. ?theme= picks a look, and
	 * ?night=off leaves night.css out, as on the kit.
	 */
	import '#lib/game/theme.css';
	import '#lib/game/specialties.css';
	import '#lib/game/fonts.css';
	import '#lib/game/book.css';
	import nightCss from '#lib/game/night.css?url';
	import Panel from '#lib/game/Panel.svelte';
	import Reading from '#lib/game/Reading.svelte';
	import { scrollTables } from '#lib/game/scroll-tables.ts';
	import { beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	// The fixtures, by name: the plugin's own HTML, never written by hand
	const fixtures = Object.entries(
		import.meta.glob<string>('/test/plugin-html/*.html', {
			query: '?raw',
			import: 'default',
			eager: true
		})
	).map(([path, html]) => [path.replace(/^.*\/|\.html$/g, ''), html] as const);

	// The same HTML in a panel's Reading, its tables in their scroll boxes, as a site's screen has
	// a record's text (the Console's Links and gear): the book keeps its look there
	const inReading = fixtures.filter(([name]) => ['reading', 'gear', 'lightbox'].includes(name));

	// A wide Reading: its cards take the panel's width (to --dcg-reading-card-max), its text the measure
	const inWide = fixtures.filter(([name]) => ['gear', 'skill'].includes(name));

	// night.css changes the core's surfaces and stays once loaded: this page is left by a full load
	beforeNavigate(({ to, willUnload, cancel }) => {
		if (willUnload || !to || to.url.pathname === location.pathname) return;
		cancel();
		location.assign(to.url.href);
	});

	const query = $derived(
		typeof window !== 'undefined' ? page.url.searchParams : new URLSearchParams()
	);
	const theme = $derived(query.get('theme') ?? undefined);
	const night = $derived(query.get('night') !== 'off');
</script>

<svelte:head>
	<title>The book's HTML</title>
	{#if night}<link rel="stylesheet" href={nightCss} />{/if}
</svelte:head>

<div class="book" data-dc-theme={theme}>
	<main class="book__screen">
		<h1 class="book__title">The book's HTML</h1>
		<p class="book__lead">
			What the Gutterpress plugin writes for the book's content, drawn by
			<code>game/book.css</code> alone. The pieces draw the same on the
			<a class="book__link" href="{resolve('/game/kit')}?group=book">screen kit</a>.
		</p>
		{#each fixtures as [name, html] (name)}
			<section class="book__fixture" aria-labelledby="fixture-{name}">
				<h2 class="book__name" id="fixture-{name}">{name}</h2>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- the plugin's HTML of our own fixtures -->
				<div class="book__html">{@html html}</div>
			</section>
		{/each}
		<section class="book__fixture" aria-labelledby="in-reading">
			<h2 class="book__name" id="in-reading">In a Reading</h2>
			<div class="book__panels" id="reading">
				{#each inReading as [name, html] (name)}
					<Panel title={name} level={3}>
						<Reading>
							<!-- eslint-disable-next-line svelte/no-at-html-tags -- the plugin's HTML of our own fixtures -->
							{@html scrollTables(html)}
						</Reading>
					</Panel>
				{/each}
			</div>
		</section>
		<section class="book__fixture" aria-labelledby="in-wide">
			<h2 class="book__name" id="in-wide">In a wide Reading</h2>
			<div id="wide">
				<Panel title="Cards wider than the measure" level={3}>
					<Reading wide>
						{#each inWide as [name, html] (name)}
							<!-- eslint-disable-next-line svelte/no-at-html-tags -- the plugin's HTML of our own fixtures -->
							{@html scrollTables(html)}
						{/each}
					</Reading>
				</Panel>
			</div>
		</section>
	</main>
</div>

<style>
	.book {
		min-height: 100vh;
		background: var(--dcg-surface-void);
		color: var(--dc-text-body);
	}

	.book__screen {
		max-width: var(--dc-frame-max);
		margin: 0 auto;
		padding: var(--dc-space-xl) var(--dc-frame-gutter) var(--dc-space-5xl);
	}

	.book__title {
		margin: 0;
		color: var(--dc-text-title);
		font: var(--dcg-type-screen-title);
	}

	.book__lead {
		max-width: var(--dc-measure);
		font: var(--dc-type-lead);
	}

	.book__link {
		color: var(--dc-link);
	}

	.book__fixture {
		display: grid;
		gap: var(--dc-space-md);
		margin-block-start: var(--dc-space-2xl);
	}

	.book__name {
		margin: 0;
		color: var(--dc-text-title);
		font: var(--dc-type-heading);
		letter-spacing: var(--dc-type-heading-tracking);
		text-transform: var(--dc-type-heading-case);
	}

	.book__panels {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 36rem), 1fr));
		align-items: start;
		gap: var(--dc-space-lg);
	}

	/* The fixture's blocks stand one under another, as a description's do */
	.book__html {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
		align-items: start;
		gap: var(--dc-space-lg);
	}
</style>
