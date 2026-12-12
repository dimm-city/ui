<script lang="ts">
	import '#lib/core/core.css';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<svelte:head>
	<title>@dimm-city/ui demo</title>
</svelte:head>

{@render children()}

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

	:global(:focus-visible) {
		outline: 2px solid var(--dc-focus);
		outline-offset: 2px;
	}
</style>
