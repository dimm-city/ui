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
	:global(body) {
		margin: 0;
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}
</style>
