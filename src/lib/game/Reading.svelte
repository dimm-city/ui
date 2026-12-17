<!--
@component
Reading: long text inside a game's screen (a description, a journal entry). The body face at the
measure, its first block in the lead's face, headings in the panel title's face, links in the
link colour with their underline. It owns the look of every element of a long text, so the
caller styles none of them.

A wide table scrolls sideways in its own box, never the page, as the site's Prose does: put the
table in `<div data-dc-focus="scroll"><div data-dc-scroll role="region" aria-label="…">`, and
Reading draws the box, shows on each side that there is more, and makes the box a keyboard stop
while it has something to scroll. A code block is its own box, a stop on the same terms, and so is a
table written bare. The boxes are followed as the text changes.

A table whose cells carry `data-label` (the column's name) stacks in a narrow text, under 24rem
(a phone): each row is a block, each cell its label over its value, all on the text's edge, and
no sideways scroll. Without `data-label` the table scrolls, as above.

With `wide`, the book's cards that stand in the text itself (a direct child: `.dc-skill-card`,
`.dc-card`, `.dc-entry`, `.dc-npc-stat`, `.dc-faction`, the plugin's HTML or the pieces) take the
reading's whole width up to `--dcg-reading-card-max` (40rem), so two can stand side by side in a
grid of a site's on a wide screen; everything else in the text keeps the measure.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ReadingProps {
		/** The long text: paragraphs, lists, headings, tables */
		children: Snippet;
		/**
		 * The book's cards in the text take its whole width, up to `--dcg-reading-card-max`; the
		 * rest of the text keeps the measure
		 */
		wide?: boolean;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import type { Attachment } from 'svelte/attachments';

	let { children, wide = false, ...passthrough }: ReadingProps = $props();

	// The boxes that scroll: a table in its box, a code block, a table written bare
	const BOXES = '[data-dc-scroll], pre, :scope > table';

	const check = (box: Element) => {
		if (box.scrollWidth > box.clientWidth) box.setAttribute('tabindex', '0');
		else box.removeAttribute('tabindex');
	};

	// A box is a keyboard stop only while it has something to scroll. The text can change after
	// it is drawn (another entry, a page's next load): boxes are watched as they come and go
	const scrollStops: Attachment<HTMLElement> = (reading) => {
		let watched: Element[] = [];
		const boxes = new ResizeObserver((entries) => {
			for (const { target } of entries) check(target);
		});
		const follow = () => {
			const now = [...reading.querySelectorAll(BOXES)];
			for (const box of watched) if (!now.includes(box)) boxes.unobserve(box);
			for (const box of now) {
				if (watched.includes(box)) check(box);
				else boxes.observe(box);
			}
			watched = now;
		};
		const changes = new MutationObserver(follow);
		follow();
		changes.observe(reading, { childList: true, subtree: true });
		return () => {
			changes.disconnect();
			boxes.disconnect();
		};
	};
</script>

<div
	{...passthrough}
	class={['dcg-reading', wide && 'dcg-reading--wide']}
	data-dc="reading"
	{@attach scrollStops}
>
	{@render children()}
</div>

<style>
	.dcg-reading {
		max-inline-size: var(--dc-measure);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
		text-wrap: pretty;
		overflow-wrap: break-word;
	}

	/* Wide: the measure is each block's, and a book's card standing in the text has the whole
	   width, to a card's most */
	.dcg-reading--wide {
		max-inline-size: none;
	}

	.dcg-reading--wide > :global(*) {
		max-inline-size: var(--dc-measure);
	}

	.dcg-reading--wide
		> :global(:is(.dc-skill-card, .dc-card, .dc-entry, .dc-npc-stat, .dc-faction)) {
		max-inline-size: var(--dcg-reading-card-max);
	}

	/* The text's look of its elements, every rule at an element's weight (the text's own class in
	   :where): a piece that draws its own words with a class of its own (a book's sheet, game/book.css,
	   as a piece or as the plugin's HTML in the text) keeps its look in a Reading, as outside one */
	:where(.dcg-reading) :global(:where(h2, h3, h4, h5, h6, p, ul, ol, li, blockquote, pre, table)) {
		margin-block: 0;
	}

	.dcg-reading > :global(* + *) {
		margin-block-start: var(--dc-space-md);
	}

	:where(.dcg-reading) :global(:where(li, blockquote) > * + *),
	:where(.dcg-reading) :global(li > :where(ul, ol)) {
		margin-block-start: var(--dc-space-sm);
	}

	/* The text's opening, in the lead's face */
	.dcg-reading > :global(p:first-child) {
		color: var(--dc-text-strong);
		font: var(--dc-type-lead);
	}

	:where(.dcg-reading) :global(:is(h2, h3, h4, h5, h6)) {
		color: var(--dc-text-strong);
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
	}

	.dcg-reading > :global(* + :is(h2, h3, h4, h5, h6)) {
		margin-block-start: var(--dc-space-lg);
	}

	:where(.dcg-reading) :global(:where(ul, ol)) {
		padding-inline-start: var(--dc-space-lg);
	}

	:where(.dcg-reading) :global(blockquote) {
		margin-inline: 0;
		padding-inline-start: var(--dc-space-md);
		border-inline-start: var(--dcg-panel-border-width) solid var(--dcg-line);
	}

	:where(.dcg-reading) :global(a) {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	:where(.dcg-reading) :global(strong) {
		color: var(--dc-text-strong);
	}

	:where(.dcg-reading) :global(:not(pre) > code) {
		font: var(--dc-type-code);
	}

	/* A table and a code block scroll sideways in their own box, never the page. A light edge
	   shows on each side that still has more, drawn under the text and covered where the
	   content ends (the covers move with the content, the edges stay with the box) */
	.dcg-reading :global([data-dc-scroll]),
	.dcg-reading > :global(table),
	.dcg-reading :global(pre) {
		max-inline-size: 100%;
		overflow-x: auto;
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-line);
		background-color: var(--dcg-surface-well);
		background-image:
			linear-gradient(to right, var(--dcg-surface-well) 30%, transparent),
			linear-gradient(to left, var(--dcg-surface-well) 30%, transparent),
			linear-gradient(to right, var(--dc-border-strong), transparent),
			linear-gradient(to left, var(--dc-border-strong), transparent);
		background-position:
			left center,
			right center,
			left center,
			right center;
		background-size:
			var(--dcg-reading-scroll-cover) 100%,
			var(--dcg-reading-scroll-cover) 100%,
			var(--dcg-reading-scroll-edge) 100%,
			var(--dcg-reading-scroll-edge) 100%;
		background-repeat: no-repeat;
		background-attachment: local, local, scroll, scroll;
		box-sizing: border-box;
	}

	.dcg-reading > :global(table) {
		display: block;
	}

	/* A table's box: its rules and its words stand in from the box's edge, as a code block's do */
	.dcg-reading :global([data-dc-scroll]:has(> table)),
	.dcg-reading > :global(table) {
		padding-inline: var(--dc-space-md);
	}

	/* A table with a class of its own (a book's stat strip) draws its own frame: its box only
	   scrolls, and gives the table the text's whole width */
	.dcg-reading :global([data-dc-scroll]:has(> table[class])) {
		padding-inline: 0;
		border-width: 0;
		background: none;
	}

	.dcg-reading :global(pre) {
		padding: var(--dc-space-md);
		color: var(--dc-text-strong);
		font: var(--dc-type-code);
		white-space: pre;
		overflow-wrap: normal;
		tab-size: 2;
	}

	:where(.dcg-reading) :global(table) {
		border-collapse: collapse;
		font: var(--dc-type-body);
	}

	/* A table in its box is as wide as the box, so its rules run from edge to edge: only a table
	   whose words do not fit then scrolls */
	:where(.dcg-reading) :global(:where([data-dc-scroll]) > table) {
		inline-size: 100%;
	}

	:where(.dcg-reading) :global(:is(th, td)) {
		padding: var(--dc-space-sm);
		text-align: start;
		vertical-align: top;
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
	}

	/* The first and the last cell stand on the text's own edges (S2) */
	:where(.dcg-reading) :global(:is(th, td):where(:first-child)) {
		padding-inline-start: 0;
	}

	:where(.dcg-reading) :global(:is(th, td):where(:last-child)) {
		padding-inline-end: 0;
	}

	:where(.dcg-reading) :global(thead th) {
		color: var(--dc-text-muted);
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: var(--dc-type-label-case);
		vertical-align: bottom;
	}

	:where(.dcg-reading) :global(tbody th) {
		color: var(--dc-text-strong);
	}

	:where(.dcg-reading) :global(tbody > tr:where(:last-child) > *) {
		border-block-end: 0;
	}

	/* A table with its labels stacks in a narrow text: a row a block, a cell its label over its
	   value, the column heads left to the labels (still heard) */
	.dcg-reading {
		container: dcg-reading / inline-size;
	}

	@container dcg-reading (width < 24rem) {
		.dcg-reading :global(table:has([data-label])),
		.dcg-reading :global(table:has([data-label]) :is(tbody, tr, th, td)) {
			display: block;
			inline-size: auto;
		}

		.dcg-reading :global(table:has([data-label]) thead) {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}

		.dcg-reading :global(table:has([data-label]) :is(th, td)) {
			padding-inline: 0;
			border-block-end: 0;
		}

		.dcg-reading :global(table:has([data-label]) tr) {
			padding-block: var(--dc-space-sm);
			border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		}

		.dcg-reading :global(table:has([data-label]) tbody > tr:last-child) {
			border-block-end: 0;
		}

		.dcg-reading :global(table:has([data-label]) td[data-label]::before) {
			display: block;
			content: attr(data-label);
			color: var(--dc-text-muted);
			font: var(--dc-type-label);
			letter-spacing: var(--dcg-tracking-caps);
			text-transform: var(--dc-type-label-case);
		}
	}

	/* Forced colours: the system draws the box's line; the edges that say there is more go */
	@media (forced-colors: active) {
		.dcg-reading :global([data-dc-scroll]),
		.dcg-reading > :global(table),
		.dcg-reading :global(pre) {
			background-image: none;
		}
	}
</style>
