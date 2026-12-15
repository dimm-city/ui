<!--
@component
Doors: a section's destinations as a grid of links (a codex's kinds, the tools of those who keep
the game), each a `Door`, as many to a line as fit, each at least `--dcg-door-min` wide. With a
`label`, the doors are a group under a heading of that name (`level`, 3 by default), and the
list is named by it.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface DoorsProps {
		/** The doors: Doors */
		children: Snippet;
		/** The group's name, a heading over the doors */
		label?: string;
		/** The heading's level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { children, label, level = 3, ...passthrough }: DoorsProps = $props();

	const id = $props.id();
</script>

{#if label}
	<div {...passthrough} class="dcg-doorgroup" data-dc="doors">
		<svelte:element this={`h${level}`} class="dcg-doorgroup__name" id="{id}-name">
			{label}
		</svelte:element>
		<ul class="dcg-doors" aria-labelledby="{id}-name">{@render children()}</ul>
	</div>
{:else}
	<ul {...passthrough} class="dcg-doors" data-dc="doors">{@render children()}</ul>
{/if}

<style>
	.dcg-doors {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--dcg-door-min)), 1fr));
		gap: var(--dc-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* A group of doors: its name, then its doors */
	.dcg-doorgroup {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
	}

	.dcg-doorgroup__name {
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-type-mono-small-tracking);
		text-transform: uppercase;
	}
</style>
