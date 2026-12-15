<!--
@component
Door: one destination of a `Doors` grid, a link that is a box: its `title` in the value face, a
`meta` of counts under it ("42 rows", "3 drafts": each a line of its own, so every door of a
grid reads the same), a sentence it `says`, and a chevron at its end. Its children are the
game's glyph, at its start. A screen reader hears the title, then each line apart.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface DoorProps {
		/** Where it leads */
		href: string;
		/** Its name */
		title: string;
		/** A count, or counts each on a line: "42 rows", ["42 rows", "3 drafts"] */
		meta?: string | string[];
		/** One sentence under its name */
		says?: string;
		/** The game's glyph, at its start */
		children?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { href, title, meta, says, children, ...passthrough }: DoorProps = $props();

	const lines = $derived(meta === undefined ? [] : Array.isArray(meta) ? meta : [meta]);
</script>

<li class="dcg-doors__item">
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a {...passthrough} class="dcg-door" {href} data-dc="door" data-dc-focus>
		{#if children}<span class="dcg-door__glyph" aria-hidden="true" data-dc-lead>
				{@render children()}
			</span>{/if}
		<span class="dcg-door__text">
			<!-- Each part ends with its stop, unseen, so a screen reader hears them apart -->
			<span class="dcg-door__title" data-dc-title>
				{title}{#if lines.length || says}<span class="dcg-door__unseen">
						{lines.length ? ':' : '.'}
					</span>{/if}
			</span>
			{#if lines.length}
				<span class="dcg-door__meta">
					{#each lines as words, at (at)}
						<span>
							{words}{#if at < lines.length - 1 || says}<span class="dcg-door__unseen">
									{at < lines.length - 1 ? ',' : '.'}
								</span>{/if}
						</span>
					{/each}
				</span>
			{/if}
			{#if says}<span class="dcg-door__says">{says}</span>{/if}
		</span>
		<i class="dcg-mark" data-dc-mark="chevron" aria-hidden="true"></i>
	</a>
</li>

<style>
	.dcg-doors__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container-type: inline-size;
	}

	/* One row: the glyph, the words, the chevron. The words take what is left, and break a word
	   only where it cannot fit the row; the chevron and the glyph never take a line of their own */
	.dcg-door {
		--dc-focus-host-edge: var(--dc-hairline-width);
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		/* The glyph and the chevron beside the name's first line, the line of them in the middle of
		   a door taller than its words (L16) */
		align-items: start;
		align-content: center;
		gap: var(--dc-space-sm);
		min-block-size: var(--dc-target-min);
		padding: var(--dc-space-xs) var(--dcg-row-padding-inline);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dc-border-strong);
		box-sizing: border-box;
		background: var(--dcg-surface-panel-raised);
		color: var(--dc-text-strong);
		font: var(--dcg-type-value);
		text-decoration: none;
		overflow-wrap: break-word;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	.dcg-door__glyph {
		display: grid;
		flex: none;
		align-items: center;
		min-block-size: var(--dcg-title-line);
		margin-block-start: var(--dc-space-xs);
		color: var(--dc-text-muted);
	}

	.dcg-door:not(:has(> .dcg-door__glyph)) {
		grid-template-columns: minmax(0, 1fr) auto;
	}

	/* The name over its lines, each a line of its own */
	.dcg-door__text {
		display: flex;
		flex-direction: column;
		/* A title and its meta: the rhythm's smallest step (S5) */
		gap: var(--dcg-gap-meta);
		padding-block: var(--dc-space-xs);
	}

	.dcg-door__meta {
		display: flex;
		flex-direction: column;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		font-variant-numeric: tabular-nums;
	}

	/* A sentence under the name, in the reading face */
	.dcg-door__says {
		color: var(--dc-text-body);
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	.dcg-mark {
		flex: none;
		inline-size: var(--dcg-mark-size);
		block-size: var(--dcg-mark-size);
		/* In the middle of the name's first line, which starts under the words' padding */
		margin-block-start: calc(
			var(--dc-space-xs) + (var(--dcg-title-line) - var(--dcg-mark-size)) / 2
		);
		background: currentColor;
		clip-path: var(--dcg-mark-chevron);
		color: var(--dc-text-muted);
	}

	.dcg-door__unseen {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* A narrow door with a glyph (about ten letters of room beside it: a phone with large text)
	   gives the glyph's room, and some of its padding and gap, to its words */
	@container (inline-size < 9.75em) {
		.dcg-door:has(> .dcg-door__glyph) {
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: var(--dc-space-xs);
			padding-inline: var(--dc-space-sm);
		}

		.dcg-door__glyph {
			display: none;
		}
	}

	@media (hover: hover) {
		.dcg-door:hover {
			background: color-mix(
				in srgb,
				var(--dc-link) var(--dcg-hover-tint),
				var(--dcg-surface-panel-raised)
			);
		}
	}

	.dcg-door:active {
		background: color-mix(
			in srgb,
			var(--dc-link) var(--dcg-press-tint),
			var(--dcg-surface-panel-raised)
		);
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-door {
			transition: none;
		}
	}

	@media (forced-colors: active) {
		.dcg-mark {
			forced-color-adjust: none;
			background: var(--dc-control-forced-line);
		}
	}
</style>
