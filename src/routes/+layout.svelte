<script lang="ts">
	import '#lib/core/core.css';
	import '#lib/core/focus.css';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { normalise, pages } from './nav';
	import SiteShell from './SiteShell.svelte';

	let { children }: { children: Snippet } = $props();

	/** The tab's title: the page's name in the menu. A page with a title of its own keeps it */
	const title = $derived(pages.find((item) => item.href === normalise(page.url.pathname))?.title);
</script>

<svelte:head>
	<title>{title ? `${title} | ` : ''}@dimm-city/ui</title>
</svelte:head>

<SiteShell>{@render children()}</SiteShell>

<style>
	/* The demo page's own base, the same as the website's base.css (dimm-city-web 53699dc), so
	   the reference pages here and there can be compared pixel for pixel. The library ships no
	   element rules: a consumer writes its own. */
	:global(*, *::before, *::after) {
		box-sizing: border-box;
	}

	:global(html) {
		-webkit-text-size-adjust: 100%;
		text-size-adjust: 100%;
		scrollbar-gutter: stable;
	}

	:global(body) {
		margin: 0;
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
		-webkit-font-smoothing: antialiased;
	}
</style>
