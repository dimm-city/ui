<!--
One component's entry on the animations page: its name, each thing of it that moves (what sets it
off, what moves, the token and the time it takes), and beside them a live specimen with the
controls that set it off. `id` is the entry's anchor: a specimen's links lead to it, so a press
on one leaves the page where it is.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface Motion {
		/** What sets it off: "Hover", "The count changes" */
		when: string;
		/** What moves, in a sentence */
		moves: string;
		/** The token that times it; none where the component writes the time itself */
		token?: string;
		/** The time it takes: "120ms" */
		time: string;
	}
</script>

<script lang="ts">
	let {
		id,
		name,
		motions,
		children
	}: {
		id: string;
		/** The component, as it is imported */
		name: string;
		motions: Motion[];
		/** The specimen, and the controls that set it off */
		children: Snippet;
	} = $props();
</script>

<article class="entry" {id} aria-labelledby="{id}-name" data-testid="entry">
	<div class="entry__grid">
		<div class="entry__facts">
			<h3 id="{id}-name">{name}</h3>
			<dl>
				{#each motions as motion (motion.when)}
					<div class="entry__motion">
						<dt>{motion.when}</dt>
						<dd>{motion.moves}</dd>
						<dd class="entry__takes">
							{#if motion.token}<code>{motion.token}</code>{/if}
							{motion.time}
						</dd>
					</div>
				{/each}
			</dl>
		</div>
		<div class="entry__specimen">
			{@render children()}
		</div>
	</div>
</article>

<style>
	.entry {
		padding-block: var(--dc-space-xl);
		border-block-start: var(--dc-hairline-width) solid var(--dc-border);
		container-type: inline-size;
	}

	.entry__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-lg);
	}

	/* The facts beside the specimen where both fit */
	@container (width >= 46rem) {
		.entry__grid {
			grid-template-columns: minmax(0, 20rem) minmax(0, 1fr);
			gap: var(--dc-space-2xl);
		}
	}

	/* The name as it is imported, in its own capitals: the heading face would set it all in
	   capitals */
	h3 {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dc-type-lead);
		overflow-wrap: break-word;
	}

	dl {
		display: grid;
		gap: var(--dc-space-md);
		margin: var(--dc-space-md) 0 0;
	}

	dt {
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	dd {
		margin: var(--dc-space-xs) 0 0;
		font: var(--dc-type-small);
	}

	.entry__takes {
		color: var(--dc-text-muted);
	}

	code {
		color: var(--dc-text-strong);
		font: var(--dc-type-code);
		overflow-wrap: anywhere;
	}

	/* The specimen, then its controls: each as wide as the column, no wider than a form. The
	   gap is the space above a row of buttons */
	.entry__specimen {
		--dc-gap-actions: 0px;
		display: grid;
		align-content: start;
		gap: var(--dc-space-lg);
		min-inline-size: 0;
		max-inline-size: 40rem;
	}

	/* A specimen never makes its column wider than the entry (large text on a phone): it wraps,
	   as it would in a page's own column */
	.entry__specimen > :global(*) {
		min-inline-size: 0;
	}
</style>
