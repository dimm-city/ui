<script lang="ts">
	/*
	 * The site's chrome: a skip link, a slim top bar with the page's looks, a sidebar of the route
	 * list with the current page's sections under its name (a drawer on a phone), the page, and
	 * previous/next links. The list is nav.ts; nothing here names a page.
	 */
	import { on } from 'svelte/events';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Button, Field } from '#lib';
	import { onMount, tick, type Snippet } from 'svelte';
	import { nav, normalise, pages, type NavItem } from './nav';

	let { children }: { children: Snippet } = $props();

	/** The page's own look (its root element's data-dc-theme), so the chrome matches it */
	let look = $state<string>();
	let content = $state<HTMLElement>();
	const syncLook = async () => {
		await tick();
		look =
			content?.querySelector(':scope > [data-dc-theme]')?.getAttribute('data-dc-theme') ??
			undefined;
	};
	onMount(syncLook);

	/** The current page's sections, listed under its name: the pieces of a container it marks
	 *  (data-site-sections: each child with an id, or the one a child holds), or else its h2
	 *  headings */
	let sections = $state<{ id: string; title: string }[]>([]);
	const syncSections = async () => {
		await tick();
		const marked = content?.querySelector('[data-site-sections]');
		const found = marked
			? [...marked.querySelectorAll(':scope > [id], :scope > :not([id]) > [id]')].map((el) => ({
					id: el.id,
					title: el.id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())
				}))
			: [...(content?.querySelectorAll('h2') ?? [])].map((h) => ({
					id: h.id || h.closest('[id]')?.id || '',
					title: h.textContent?.trim() ?? ''
				}));
		sections = found.filter(
			(s, i) => s.id && s.id !== 'content' && found.findIndex((o) => o.id === s.id) === i
		);
	};

	/** The look the address asks for. Read after the page is in the browser: a built page has no
	 *  query */
	let asked = $state<string | null>(null);
	/** What else the address asks of the page: a change of look keeps it */
	let kept = $state('');
	/** A page's address. Paper, neon and print follow the reader from page to page */
	const to = (item: NavItem) =>
		resolve(item.href as '/') +
		(item.looks && (asked === 'paper' || asked === 'neon' || asked === 'print')
			? `?theme=${asked}`
			: '');
	/** The looks a page can be seen in, by the value `?theme=` takes; its own has none */
	const LOOKS = {
		core: [
			['Brand', 'brand'],
			['Paper', 'paper'],
			['Neon', 'neon'],
			['Print', 'print'],
			['System', '']
		],
		game: [
			['Night', ''],
			['Paper', 'paper'],
			['Neon', 'neon'],
			['Print', 'print']
		]
	} as const;

	const here = $derived(normalise(page.url.pathname));
	const isHere = (item: NavItem) => normalise(item.href) === here;
	const at = $derived(pages.findIndex(isHere));
	const previous = $derived(at > 0 ? pages[at - 1] : undefined);
	const next = $derived(at >= 0 && at < pages.length - 1 ? pages[at + 1] : undefined);
	const looks = $derived.by(() => {
		const current = pages[at];
		if (!current?.looks) return [];
		const kinds = LOOKS[current.looks];
		const chosen = kinds.some(([, theme]) => theme === asked) ? asked : '';
		return kinds.map(([name, theme]) => {
			const rest = [theme && `theme=${theme}`, kept].filter(Boolean).join('&');
			return {
				name,
				href: resolve(current.href as '/') + (rest ? `?${rest}` : ''),
				here: theme === chosen
			};
		});
	});

	let query = $state('');
	const needle = $derived(query.trim().toLowerCase());
	const shown = $derived(
		nav
			.map((group) => ({
				...group,
				items: group.items.filter(
					(item) =>
						!needle ||
						item.title.toLowerCase().includes(needle) ||
						group.title.toLowerCase().includes(needle)
				)
			}))
			.filter((group) => group.items.length)
	);
	const count = $derived(shown.reduce((sum, group) => sum + group.items.length, 0));

	let drawer = $state<HTMLDialogElement>();
	/** The drawer's copy of the list exists only while it is open, so the page holds one */
	let drawerOpen = $state(false);
	const open = (button: HTMLElement) =>
		on(button, 'click', async () => {
			drawerOpen = true;
			await tick();
			drawer?.showModal();
			drawer?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
		});
	const close = (button: HTMLElement) => on(button, 'click', () => drawer?.close());
	/** A press on the dimmed page, outside the panel, closes it */
	const dismiss = (dialog: HTMLElement) =>
		on(dialog, 'click', (event) => {
			if (event.target === dialog) drawer?.close();
		});
	/** Back to a wide window: the sidebar is there, so the drawer goes */
	const wide = () => {
		const media = window.matchMedia('(min-width: 52rem)');
		return on(media, 'change', () => media.matches && drawer?.close());
	};

	afterNavigate(() => {
		if (drawer?.open) drawer.close();
		asked = page.url.searchParams.get('theme');
		kept = [...page.url.searchParams]
			.filter(([name]) => name !== 'theme')
			.map((pair) => pair.map(encodeURIComponent).join('='))
			.join('&');
		syncLook();
		syncSections();
	});

	const bare = $derived(pages.find(isHere)?.bare ?? false);
</script>

{#snippet list(ids: string)}
	<div class="site-filter">
		<Field
			label="Filter pages"
			type="search"
			bind:value={query}
			id="{ids}-filter"
			autocomplete="off"
		/>
	</div>
	<div class="site-scroll" data-dc-focus-room>
		<nav aria-label="Site pages">
			{#each shown as group (group.title)}
				<h2 class="site-group">{group.title}</h2>
				<ul class="site-list">
					{#each group.items as item (item.href)}
						<li class="site-item" class:site-item--here={isHere(item)}>
							<!-- `to` and the looks resolve the address themselves -->
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a class="site-link" href={to(item)} aria-current={isHere(item) ? 'page' : undefined}>
								{item.title}
							</a>
							{#if isHere(item) && sections.length > 1 && !needle}
								<ul class="site-sections" aria-label="On this page">
									{#each sections as section (section.id)}
										<li>
											<a
												class="site-section"
												href="#{encodeURIComponent(section.id)}"
												{@attach close}
											>
												{section.title}
											</a>
										</li>
									{/each}
								</ul>
							{/if}
						</li>
					{/each}
				</ul>
			{/each}
		</nav>
		<p class="site-none" role="status">{count ? '' : 'No page matches.'}</p>
	</div>
{/snippet}

{#if bare}
	{@render children()}
{:else}
	<div class="site" data-dc-theme={look}>
		<a class="site-skip" href="#content">Skip to the content</a>

		<header class="site-bar" data-dc-focus-bar>
			<div class="site-bar__row">
				<span class="site-menu">
					<Button variant="secondary" aria-haspopup="dialog" {@attach open}>Menu</Button>
				</span>
				<a class="site-name" href={resolve('/')}>@dimm-city/ui</a>
				{#if looks.length}
					<nav class="site-looks" aria-label="Look">
						<span class="site-looks__label" aria-hidden="true">Look</span>
						{#each looks as option (option.name)}
							<!-- `to` and the looks resolve the address themselves -->
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<a
								class="site-looks__link"
								href={option.href}
								aria-current={option.here ? 'true' : undefined}
							>
								{option.name}
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{/each}
					</nav>
				{/if}
			</div>
		</header>

		<div class="site-body">
			<aside class="site-side" aria-label="Site">
				{@render list('side')}
			</aside>

			<div class="site-main" id="content" tabindex="-1" bind:this={content}>
				{@render children()}

				{#if previous || next}
					<nav class="site-pager" aria-label="Previous and next page">
						{#if previous}
							<!-- `to` and the looks resolve the address themselves -->
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a class="site-pager__link" rel="prev" href={to(previous)}>
								<span class="site-pager__label">Previous</span>
								{previous.title}
							</a>
						{/if}
						{#if next}
							<!-- `to` and the looks resolve the address themselves -->
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a class="site-pager__link site-pager__link--next" rel="next" href={to(next)}>
								<span class="site-pager__label">Next</span>
								{next.title}
							</a>
						{/if}
					</nav>
				{/if}
			</div>
		</div>

		<dialog
			class="site-drawer"
			bind:this={drawer}
			aria-label="Pages"
			onclose={() => (drawerOpen = false)}
			{@attach dismiss}
			{@attach wide}
		>
			{#if drawerOpen}
				<div class="site-drawer__head">
					<Button variant="secondary" {@attach close}>Close</Button>
				</div>
				{@render list('drawer')}
			{/if}
		</dialog>
	</div>
{/if}

<style>
	.site {
		--site-bar: 4.5rem;
		--site-side: 17rem;
		--site-narrow: 52rem;
		color: var(--dc-text-body);
		background: var(--dc-surface-page);
	}

	.site-skip {
		position: absolute;
		inset-block-start: var(--dc-space-sm);
		inset-inline-start: var(--dc-space-sm);
		z-index: 10;
		padding: var(--dc-space-sm) var(--dc-space-md);
		background: var(--dc-surface-raised);
		color: var(--dc-link);
		transform: translateY(-200%);
	}

	.site-skip:focus {
		transform: none;
	}

	.site-bar {
		z-index: 5;
		background: var(--dc-surface-page);
		border-block-end: var(--dc-hairline-width) solid var(--dc-rule-accent);
	}

	.site-bar__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-sm) var(--dc-space-lg);
		min-block-size: var(--site-bar);
		padding-inline: var(--dc-frame-gutter);
	}

	.site-name {
		color: var(--dc-text-body);
		font-family: var(--dc-font-logo);
		font-size: var(--dc-size-4);
		min-inline-size: 0;
		line-height: 1.1;
		overflow-wrap: anywhere;
		text-decoration: none;
	}

	.site-body {
		display: grid;
		grid-template-columns: var(--site-side) minmax(0, 1fr);
	}

	.site-side {
		position: sticky;
		inset-block-start: var(--site-bar);
		display: flex;
		flex-direction: column;
		block-size: calc(100dvh - var(--site-bar));
		border-inline-end: var(--dc-hairline-width) solid var(--dc-rule-accent);
	}

	.site-main {
		min-inline-size: 0;
	}

	.site-main:focus {
		outline: none;
	}

	.site-filter {
		padding: var(--dc-space-md) var(--dc-space-md) var(--dc-space-sm);
	}

	.site-scroll {
		flex: 1;
		overflow-y: auto;
		padding-inline: var(--dc-space-md);
		overscroll-behavior: contain;
	}

	.site-group {
		margin: var(--dc-space-lg) 0 var(--dc-space-xs);
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.site-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* The current page also carries a bar and a bold label, so it shows without colour */
	.site-item {
		padding-inline-start: 3px;
	}

	.site-item--here {
		padding-inline-start: 0;
		border-inline-start: 3px solid var(--dc-rule-accent);
	}

	.site-link {
		display: block;
		padding: var(--dc-space-sm) var(--dc-space-md);
		color: var(--dc-link);
		text-decoration: none;
	}

	.site-link:hover {
		color: var(--dc-link-hover);
	}

	.site-link[aria-current='page'] {
		color: var(--dc-text-body);
		font-weight: 700;
	}

	/* The current page's sections, under its name and inside its bar */
	.site-sections {
		margin: 0 0 var(--dc-space-sm);
		padding: 0 0 0 var(--dc-space-md);
		list-style: none;
	}

	.site-section {
		display: block;
		padding: var(--dc-space-xs) var(--dc-space-md);
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
		text-decoration: none;
	}

	.site-section:hover {
		color: var(--dc-link-hover);
	}

	/* The looks the page can be seen in, at the end of the bar */
	.site-looks {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--dc-space-sm);
		align-items: center;
		margin-inline-start: auto;
	}

	.site-looks__label {
		margin-inline-end: var(--dc-space-xs);
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.site-looks__link {
		display: inline-flex;
		align-items: center;
		min-block-size: var(--dc-target-min);
		padding-inline: var(--dc-space-xs);
		color: var(--dc-link);
		font: var(--dc-type-small);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	.site-looks__link:hover {
		color: var(--dc-link-hover);
	}

	.site-looks__link[aria-current] {
		color: var(--dc-text-body);
		font-weight: 700;
		text-decoration: none;
	}

	.site-none {
		margin: var(--dc-space-md) 0;
	}

	.site-pager {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-lg);
		justify-content: space-between;
		margin: 0 var(--dc-frame-gutter);
		padding-block: var(--dc-space-lg) var(--dc-space-xl);
		border-block-start: var(--dc-hairline-width) solid var(--dc-rule-accent);
	}

	.site-pager__link {
		display: block;
		color: var(--dc-link);
		text-decoration: none;
	}

	.site-pager__link--next {
		margin-inline-start: auto;
		text-align: end;
	}

	.site-pager__label {
		display: block;
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.site-drawer {
		inset-block: 0;
		inset-inline: 0 auto;
		margin: 0;
		padding: 0;
		inline-size: min(20rem, 88vw);
		max-inline-size: none;
		block-size: 100dvh;
		max-block-size: none;
		border: 0;
		border-inline-end: var(--dc-hairline-width) solid var(--dc-rule-accent);
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
		overflow: visible;
	}

	.site-drawer[open] {
		display: flex;
		flex-direction: column;
	}

	.site-drawer::backdrop {
		background: var(--dc-scrim);
	}

	.site-drawer__head {
		padding: var(--dc-space-md);
	}

	.site-menu {
		display: none;
	}

	/* A phone: the sidebar is the drawer, opened from the bar */
	@media (max-width: 51.99rem) {
		.site-body {
			grid-template-columns: minmax(0, 1fr);
		}

		.site-side {
			display: none;
		}

		.site-menu {
			display: inline-block;
		}

		/* The name wraps under the Menu button: each stands clear of the bar's edges and of the
		   other (the button's plate is its own 5px) */
		.site-bar__row {
			row-gap: var(--dc-space-md);
			padding-block: var(--dc-space-sm);
		}

		.site-looks {
			flex-basis: 100%;
			margin-inline-start: 0;
		}
	}

	/* Wide: the bar stays at the top and the sidebar sits under it. On a phone the bar scrolls
	   away, so large text does not leave it filling the screen */
	@media (min-width: 52rem) {
		.site-bar {
			position: sticky;
			inset-block-start: 0;
			box-sizing: border-box;
			block-size: var(--site-bar);
		}

		.site-drawer {
			display: none !important;
		}

		/* A section opened from the list stands clear of the bar */
		.site-main :global([id]) {
			scroll-margin-block-start: calc(var(--site-bar) + var(--dc-space-md));
		}
	}
</style>
