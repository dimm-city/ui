<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * Tag: a few words that name a topic. With `href` it is a link to that topic and is drawn
	 * as a chip, 44px high for a finger though the chip stays small. Without, it is a label and
	 * looks like one: the label type in the muted colour (only links are cyan), no box, and a
	 * dot between it and the tag after it. A row of tags
	 * is the caller's: for links, a flex row that wraps, with `--dc-space-sm` between the tags;
	 * for labels, a plain line of text (no flex), which the dots need.
	 */
	export interface TagProps {
		/** Where the tag leads. Without it the tag is a label. */
		href?: string;
		/** The tag's words */
		children: Snippet;
	}

	let { href, children }: TagProps = $props();
</script>

{#if href}
	<a class="link" {href} data-dc="tag" data-dc-focus>
		<span class="tag chip">{@render children()}</span>
	</a>
{:else}
	<span class="tag label" data-dc="tag"><span class="words">{@render children()}</span></span>
{/if}

<style>
	.tag {
		font: var(--dc-type-tag);
		letter-spacing: var(--dc-tag-tracking);
		text-transform: var(--dc-tag-case);
		white-space: nowrap;
	}

	/* The label type, as over a heading, in the muted colour: on a card the cyan is the link's */
	.label {
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-text-muted);
	}

	/* A label's words stay together, and break only where the label is wider than its row */
	.words {
		display: inline-block;
		max-width: 100%;
		white-space: normal;
		overflow-wrap: break-word;
	}

	/* A row of labels: a dot between two that share a line. The dot is drawn in a space after
	   the label, as wide as the gap, and a space where a line ends takes no room: where the
	   row wraps, no line ends with a dot and none starts with one. */
	.label:has(+ :global([data-dc='tag']))::after {
		background: var(--dc-tag-dot);
		white-space: normal;
		word-spacing: var(--dc-space-md);
		content: ' ';
	}

	/* A chip's words wrap where the row is narrower than they are */
	.chip {
		display: inline-block;
		white-space: normal;
		padding: var(--dc-tag-padding);
		border: var(--dc-tag-border);
		color: var(--dc-tag-text);
	}

	.link {
		display: inline-flex;
		align-items: center;
		min-height: var(--dc-target-min);
		text-decoration: none;
	}

	.link:hover > .chip {
		border-color: var(--dc-link-hover);
		color: var(--dc-link-hover);
	}

	.link:focus-visible {
		outline: 2px solid var(--dc-focus);
		outline-offset: 2px;
	}
</style>
