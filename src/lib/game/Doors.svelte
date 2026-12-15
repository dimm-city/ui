<!--
@component
Doors: a section's destinations as a grid of links (a codex's kinds, the tools of those who keep
the game), each a `Door`, as many to a line as fit, each at least `--dcg-door-min` wide. With a
`label`, the doors are a group under a heading of that name (`level`, 3 by default), and the
list is named by it. With `columns="one"` they stand one to a line at any width, with no door taking
two places.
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
		/** `auto` (default): as many to a line as fit; `one`: one door to a line at any width */
		columns?: 'auto' | 'one';
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { children, label, level = 3, columns = 'auto', ...passthrough }: DoorsProps = $props();

	const id = $props.id();
</script>

{#if label}
	<div {...passthrough} class="dcg-doorgroup" data-dc="doors">
		<svelte:element this={`h${level}`} class="dcg-doorgroup__name" id="{id}-name">
			{label}
		</svelte:element>
		<ul class="dcg-doors" aria-labelledby="{id}-name" data-dc-set data-columns={columns}>
			{@render children()}
		</ul>
	</div>
{:else}
	<ul {...passthrough} class="dcg-doors" data-dc="doors" data-dc-set data-columns={columns}>
		{@render children()}
	</ul>
{/if}

<style>
	.dcg-doors {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--dcg-door-min)), 1fr));
		gap: var(--dc-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
		container: dcg-doors / inline-size;
	}

	.dcg-doors[data-columns='one'] {
		grid-template-columns: minmax(0, 1fr);
	}

	/* No door alone on a last row (the finish, S9): where the doors that fit a line would leave
	   one over, the first door takes two places, and the last line has two. The widths are the
	   columns' at --dcg-door-min (14rem) and the gap (0.5rem): two from 28.5rem, three from 43rem,
	   four from 57.5rem, five from 72rem, six from 86.5rem */
	@container dcg-doors (28.5rem <= width < 43rem) {
		.dcg-doors[data-columns='auto'] > :global(:first-child:nth-last-child(2n + 3)) {
			grid-column: span 2;
		}
	}

	@container dcg-doors (43rem <= width < 57.5rem) {
		.dcg-doors[data-columns='auto'] > :global(:first-child:nth-last-child(3n + 4)) {
			grid-column: span 2;
		}
	}

	@container dcg-doors (57.5rem <= width < 72rem) {
		.dcg-doors[data-columns='auto'] > :global(:first-child:nth-last-child(4n + 5)) {
			grid-column: span 2;
		}
	}

	@container dcg-doors (72rem <= width < 86.5rem) {
		.dcg-doors[data-columns='auto'] > :global(:first-child:nth-last-child(5n + 6)) {
			grid-column: span 2;
		}
	}

	@container dcg-doors (86.5rem <= width < 101rem) {
		.dcg-doors[data-columns='auto'] > :global(:first-child:nth-last-child(6n + 7)) {
			grid-column: span 2;
		}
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
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
	}
</style>
