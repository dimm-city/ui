<script lang="ts">
	import '#lib/game/theme.css';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Check, Info, X } from '#lib/icons/index.js';
	import IconButton from '#lib/game/IconButton.svelte';
	import Menu, { type MenuItem } from '#lib/game/Menu.svelte';

	// ?theme=paper|neon|print|system picks a look (read in the browser only: the address has no
	// query while the site is built)
	const query = $derived(
		typeof window !== 'undefined' ? page.url.searchParams : new URLSearchParams()
	);
	const theme = $derived(query.get('theme') ?? undefined);

	let chosen = $state('Nothing yet');

	const items: MenuItem[] = [
		{ label: 'Save scene', icon: check, onselect: () => (chosen = 'Save scene') },
		{ label: 'Load scene', onselect: () => (chosen = 'Load scene') },
		{ label: 'Clear the fog', disabled: true, onselect: () => (chosen = 'Clear the fog') },
		{ label: 'About the Portal', icon: info, href: '#about' }
	];
</script>

{#snippet check()}<Check />{/snippet}
{#snippet info()}<Info />{/snippet}

<div class="page" data-dc-theme={theme}>
	<main class="demo">
		<h1 class="demo__title">Menu</h1>
		<p class="demo__lead">
			<code>Menu</code> from <code>@dimm-city/ui/game</code>: a toolbar's secondary entries behind
			one button, after the WAI-ARIA menu button pattern.
		</p>
		<p>
			<a class="demo__link" href={resolve('/game')}>Game components</a>
		</p>

		<div class="demo__toolbar" role="toolbar" aria-label="Table tools" data-testid="toolbar">
			<Menu label="Start tools" items={items.slice(0, 2)} />
			<span class="demo__fill"></span>
			<IconButton label="Close the table"><X /></IconButton>
			<Menu label="More tools" {items} />
		</div>
		<p class="demo__note" data-testid="chosen">Chosen: {chosen}</p>
		<p id="about" class="demo__note">The Portal is a shared table in the browser.</p>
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

	.demo__toolbar {
		display: flex;
		align-items: center;
		gap: var(--dc-space-xs);
		padding: var(--dc-space-xs);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dc-border-strong);
	}

	.demo__fill {
		flex: 1;
	}

	.demo__note {
		font: var(--dc-type-small);
	}
</style>
