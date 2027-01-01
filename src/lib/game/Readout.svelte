<!--
@component
Readout: facts as keys and their values (a definition list). A grey key in the label role, its
value in the value face right beside it (the keys' column is as wide as its longest key), a
dotted line between facts. A key is a readout, never a
control: a value that leads somewhere is a link a whole target high, and its fact is no taller
for it.

`items`: each a `term` and a `value`, the value a text, or a snippet for one the game draws (a
count with its pips). With `href`, a text value is a link. Under 16rem of its own width (large
text on a phone) each key goes over its value.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ReadoutItem {
		/** The key */
		term: string;
		/** Its value: a text, or a snippet the game draws */
		value: string | Snippet;
		/** Where a text value leads: the value is then a link */
		href?: string;
	}

	export interface ReadoutProps {
		/** The facts, in the order shown (a term given twice is drawn twice) */
		items: ReadoutItem[];
		/** Use the small text face for linked facts, including links supplied as snippets. */
		smallLinks?: boolean;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { items, smallLinks = false, ...passthrough }: ReadoutProps = $props();
</script>

<div {...passthrough} class="dcg-readout" data-dc="readout">
	<dl class={['dcg-readout__list', smallLinks && 'dcg-readout__list--small-links']}>
		{#each items as item, i (`${i} ${item.term}`)}
			<div class="dcg-readout__fact">
				<dt>{item.term}</dt>
				<dd>
					{#if typeof item.value === 'function'}
						{@render item.value()}
					{:else if item.href}
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={item.href} data-dc-focus>{item.value}</a>
					{:else}
						{item.value}
					{/if}
				</dd>
			</div>
		{/each}
	</dl>
</div>

<style>
	/* The layout follows the readout's own width */
	.dcg-readout {
		container-type: inline-size;
	}

	.dcg-readout__list {
		display: grid;
		/* The keys' column is as wide as its longest key (two fifths of the readout at most), so a
		   value stands right beside its key however wide the readout is */
		grid-template-columns: fit-content(40%) minmax(0, 1fr);
		margin: 0;
	}

	.dcg-readout__fact {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		column-gap: var(--dc-space-lg);
		align-items: baseline;
		box-sizing: border-box;
		padding-block: var(--dc-space-sm);
		border-block-end: var(--dc-hairline-width) dotted var(--dc-border-strong);
	}

	/* Facts are drawn one way: a rule under each but the last, and the list's ends are its
	   facts' words, not a padding of the first and the last (S6: the panel's inset is the only
	   space round them) */
	.dcg-readout__fact:first-child {
		padding-block-start: 0;
	}

	.dcg-readout__fact:last-child {
		padding-block-end: 0;
		border-block-end: 0;
	}

	dt {
		color: var(--dc-text-muted);
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: var(--dc-type-label-case);
		overflow-wrap: break-word;
	}

	dd {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dcg-type-value);
		overflow-wrap: break-word;
	}

	/* A value that is a link is a whole target high, and its fact is no taller for it: the target's
	   extra over the words (one line's, as a QuietLink's) is padding the margin takes back, whatever
	   the lines, so the words stand where plain words would. Its words stand in a track that may
	   shrink, so a word no line can hold breaks */
	dd > a {
		display: grid;
		grid-template-columns: minmax(0, max-content);
		align-items: center;
		inline-size: fit-content;
		max-inline-size: 100%;
		min-inline-size: var(--dc-target-min);
		padding-block: calc((var(--dc-target-min) - 1lh) / 2);
		margin-block: calc(-1 * (var(--dc-target-min) - 1lh) / 2);
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	/* Two linked facts one under the other: each value keeps its whole target to itself, so the
	   fact is as much taller as the two targets would have shared */
	.dcg-readout__fact:has(dd > a) + .dcg-readout__fact > dd:has(> a) {
		padding-block-start: calc(var(--dc-target-min) - 1lh - 2 * var(--dc-space-sm));
	}

	.dcg-readout__list--small-links dd > :global(a) {
		font: var(--dc-type-small);
	}

	/* Large text on a phone: the key goes over its value */
	@container (width < 16rem) {
		.dcg-readout__list {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
