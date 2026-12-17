<script lang="ts">
	/*
	 * Pagination on one page: in the middle of a list, at each end, with its words changed, and
	 * in a 300px column. The first specimen is live: its page is in this page's address
	 * (?page=3), as an app's list would have it. The page's look comes from the address too:
	 * ?theme=paper, neon, print or system (the default), or brand.
	 */
	import { page } from '$app/state';
	import { Pagination } from '#lib';

	const here = '/reference/pagination';
	const themes = ['paper', 'neon', 'print', 'system'] as const;
	const asked = (name: string) =>
		typeof window !== 'undefined' ? page.url.searchParams.get(name) : null;
	const theme = $derived.by(() => {
		const name = asked('theme');
		if (name === 'brand') return undefined;
		return themes.find((t) => t === name) ?? 'system';
	});

	const pages = 7;
	const current = $derived(Number(asked('page')) || 1);
	/** The address of a page of the list: this page's own, with the look it has kept */
	const live = (to: number) => {
		const look = asked('theme');
		return `${here}?page=${to}${look ? `&theme=${look}` : ''}`;
	};
	const fixed = (to: number) => `${here}?page=${to}`;
</script>

<svelte:head>
	<title>Pagination: the pages of a long list</title>
</svelte:head>

<main class="ref" data-dc-theme={theme}>
	<div class="ref-frame">
		<header>
			<p class="ref-label" data-dc="label">Reference</p>
			<h1>Pages of a list</h1>
			<p class="ref-lead">
				Pagination: the way from one page of a long list to the next, as links. The page is in the
				address. Look: {theme ?? 'brand'}.
			</p>
		</header>

		<section class="ref-section" id="live" aria-labelledby="live-heading">
			<h2 id="live-heading">Live: page {current} of {pages}</h2>
			<Pagination page={current} {pages} href={live} data-testid="live" />
		</section>

		<section class="ref-section" id="ends" aria-labelledby="ends-heading">
			<h2 id="ends-heading">The first and the last page</h2>
			<Pagination page={1} pages={3} href={fixed} label="Pages, at the start" data-testid="first" />
			<Pagination page={3} pages={3} href={fixed} label="Pages, at the end" data-testid="last" />
		</section>

		<section class="ref-section" id="words" aria-labelledby="words-heading">
			<h2 id="words-heading">Its own words</h2>
			<Pagination
				page={2}
				pages={12}
				href={fixed}
				label="Pages of people"
				previous="Earlier names"
				next="Later names"
				status={(at, of) => `People, page ${at} of ${of}`}
				data-testid="words"
			/>
		</section>

		<section class="ref-section" id="narrow" aria-labelledby="narrow-heading">
			<h2 id="narrow-heading">In a 300px column</h2>
			<div class="ref-narrow">
				<Pagination page={4} pages={9} href={fixed} label="Pages, narrow" data-testid="narrow" />
			</div>
		</section>

		<section class="ref-section" id="compact" aria-labelledby="compact-heading">
			<h2 id="compact-heading">Compact: a list in a panel</h2>
			<Pagination
				compact
				page={current}
				{pages}
				href={live}
				label="Pages, compact"
				data-testid="compact"
			/>
			<Pagination
				compact
				page={1}
				pages={3}
				href={fixed}
				label="Pages, compact, at the start"
				data-testid="compact-first"
			/>
			<Pagination
				compact
				page={3}
				pages={3}
				href={fixed}
				label="Pages, compact, at the end"
				data-testid="compact-last"
			/>
		</section>

		<section class="ref-section" id="one" aria-labelledby="one-heading">
			<h2 id="one-heading">A list of one page</h2>
			<p class="ref-lead">Nothing is drawn under this line.</p>
			<Pagination page={1} pages={1} href={fixed} data-testid="one" />
		</section>
	</div>
</main>

<style>
	.ref {
		min-height: 100vh;
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}

	.ref-frame {
		max-width: var(--dc-frame-max);
		margin-inline: auto;
		padding: var(--dc-space-2xl) var(--dc-frame-gutter) var(--dc-space-4xl);
	}

	h1,
	h2 {
		margin: 0;
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
		text-wrap: balance;
	}

	h1 {
		margin-block-start: var(--dc-space-md);
		color: var(--dc-text-title);
		font: var(--dc-type-title);
	}

	h2 {
		color: var(--dc-text-heading);
		font: var(--dc-type-heading);
	}

	.ref-label {
		margin: 0;
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.ref-lead {
		max-width: var(--dc-measure);
		margin: var(--dc-space-md) 0 0;
		font: var(--dc-type-lead);
	}

	.ref-section {
		margin-block-start: var(--dc-space-2xl);
	}

	.ref-narrow {
		width: 300px;
		max-width: 100%;
	}
</style>
