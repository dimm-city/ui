<script lang="ts">
	import type { Snippet } from 'svelte';
	import '../core/focus.css';
	import { ChevronsRight } from '../icons/index.js';

	/**
	 * Card: the site's one card. A raised block with an accent bar on its left edge, a title,
	 * and optionally a label, a picture, text and a row of buttons.
	 */
	export interface CardProps {
		/** The card's heading. With `href` it is the link's text. */
		title: string;
		/** The label above the title. Several parts (a post's date and its author) get a dot
		 *  between two that share a line. */
		eyebrow?: string | string[];
		/** A small line under the title: a slogan */
		tagline?: string;
		/** Makes the whole card one link. The buttons of a card with `actions` stay above it. */
		href?: string;
		/** The card's link opens in a new tab */
		external?: boolean;
		/** The words that close a linked card ("Read more"), with the arrow mark after them */
		cta?: string;
		/** The level of the title's heading, so that the page's outline stays in order */
		headingLevel?: 2 | 3 | 4;
		/** The address of the card inside the page, for a link to it */
		id?: string;
		/** The card's picture: a `Media`. Across the top of the card, and beside the text in a wide
		 *  card that has a row to itself (alone, or the first of an odd set in a `Grid`). */
		media?: Snippet;
		/** `small`: the picture small beside the title at every width (a portrait) */
		mediaSize?: 'full' | 'small';
		/** The row of buttons at the bottom of the card: a `ButtonRow` */
		actions?: Snippet;
		/** One line of a short list: the buttons stand close under the title, and beside it
		 *  where the card is wider than a phone's */
		row?: boolean;
		/** The card's text */
		children?: Snippet;
	}

	let {
		title,
		eyebrow,
		tagline,
		href,
		external = false,
		cta,
		headingLevel = 3,
		id,
		media,
		mediaSize = 'full',
		actions,
		row = false,
		children
	}: CardProps = $props();

	// The link is the title's, stretched over the card: the buttons are beside it in the page,
	// not inside it, as a link may not hold other controls
	let link = $derived(href);
	const thumb = $derived(mediaSize === 'small');
	// Between two parts of the label: a real space, for a reader and for a copy of the text.
	// The dot is drawn in it.
	const space = ' ';
</script>

<article
	class={['card', { linked: link }]}
	data-dc="card"
	data-dc-focus={link ? 'within' : undefined}
	{id}
>
	<div class={['layout', { pictured: media && !thumb, row }]}>
		{#if media && !thumb}
			<div class="media">{@render media()}</div>
		{/if}
		<div class="body">
			<div class={['head', { 'head--thumb': media && thumb }]}>
				{#if media && thumb}
					<div class="thumb">{@render media()}</div>
				{/if}
				<div class="heading">
					{#if eyebrow}
						<p class="eyebrow" data-dc="label">
							{#each [eyebrow].flat() as part, index (part)}{#if index}<span class="between">
										{space}
									</span>{/if}{part}{/each}
						</p>
					{/if}
					<svelte:element this={`h${headingLevel}`} class="title">
						{#if link}
							<!-- The caller's href is used as given: library code cannot call resolve() from $app. -->
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<a
								class="link"
								href={link}
								target={external ? '_blank' : undefined}
								rel={external ? 'noopener' : undefined}
							>
								{title}{#if external}<span class="unseen">&nbsp;(opens in a new tab)</span>{/if}
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{:else}
							{title}
						{/if}
					</svelte:element>
					{#if tagline}
						<p class="tagline">{tagline}</p>
					{/if}
				</div>
			</div>
			{#if children}
				<div class="text">{@render children()}</div>
			{/if}
			{#if cta && link}
				<!-- The card is the link and the title its name: these words only show where it goes -->
				<p class="cta" aria-hidden="true">
					{cta}<span class={['cta__mark', { 'cta__mark--out': external }]}>
						{#if !external}<ChevronsRight viewBox="4.5 5.5 16.5 13" />{/if}
					</span>
				</p>
			{/if}
			{#if actions}
				<div class="actions">{@render actions()}</div>
			{/if}
		</div>
	</div>
</article>

<style>
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		/* Keeps the picture inside the card's corners when the direction rounds them, and leaves
		   room outside for the focus marks */
		overflow: clip;
		overflow-clip-margin: border-box var(--dc-focus-room);
		background: var(--dc-card-fill);
		border: var(--dc-card-border);
		border-inline-start: var(--dc-card-edge);
		border-radius: var(--dc-card-radius);
		box-shadow: var(--dc-card-glow);
		/* The card's layout follows its own width. `dc-lead` is the name of a card that has a row
		   to itself: a Grid takes it from the cards that share a row. */
		container: dc-lead / inline-size;
	}

	/* On a raised band the card is the darker surface, so it still stands out */
	:global([data-dc='section'][data-tone='raised']) .card {
		background: var(--dc-card-fill-on-raised);
	}

	.layout {
		display: flex;
		flex: 1;
		flex-direction: column;
	}

	/* With the picture on top, an upright one (a book's cover) keeps a cover's size, at the
	   text's left edge: across the card it would be taller than a screen */
	.pictured > .media:has(:global([data-ratio='3/4'])) {
		width: min(var(--dc-card-cover), 100% - 2 * var(--dc-card-padding));
		margin-block-start: var(--dc-card-padding);
		margin-inline-start: var(--dc-card-padding);
	}

	/* A wide card with a row to itself: the picture beside the text, not across the frame. The
	   width is the one a Grid gives the first card of an odd set where it turns to two columns
	   (40rem), less the card's own edge: the two change together, at one width. A card that
	   shares its row keeps the picture on top however wide the screen makes it. */
	@container dc-lead (width >= 39.75rem) {
		.pictured {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: start;
		}

		/* An upright picture (a book's cover) takes a third: half the card would make it huge */
		.pictured:has(:global([data-ratio='3/4'])) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		}

		.pictured > .media:has(:global([data-ratio='3/4'])) {
			width: auto;
			margin: 0;
		}

		.pictured > .body {
			align-self: stretch;
		}

		/* Where the text is the taller of the two, a picture that is wider than high fills the
		   card's height. An upright one (a book's cover) keeps its shape: filling would cut its
		   sides. */
		.pictured
			> .media:has(:global(:is([data-ratio='16/9'], [data-ratio='16/10'], [data-ratio='4/3']))) {
			align-self: stretch;
		}

		.pictured > .media :global(:is([data-ratio='16/9'], [data-ratio='16/10'], [data-ratio='4/3'])),
		.pictured
			> .media
			:global(:is([data-ratio='16/9'], [data-ratio='16/10'], [data-ratio='4/3']) a),
		.pictured
			> .media
			:global(:is([data-ratio='16/9'], [data-ratio='16/10'], [data-ratio='4/3']) img) {
			height: 100%;
		}
	}

	/* A small picture stands beside the label and the title, and over them where the card has
	   no room for both (a phone with the text set large) */
	.head--thumb {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-md);
		align-items: center;
	}

	.thumb {
		flex: none;
		width: var(--dc-card-thumb);
	}

	.heading {
		flex: 1 1 var(--dc-card-thumb);
		min-width: 0;
	}

	/* Read to a screen reader, not shown */
	.unseen {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		white-space: nowrap;
		clip-path: inset(50%);
	}

	/* A card under another block stands apart from it. In a grid the grid's gap does that. */
	.card:not(:first-child) {
		margin-top: var(--dc-gap-card);
	}

	:global([data-dc='grid']) .card:not(:first-child) {
		margin-top: 0;
	}

	/* The body fills the card, so that in a row of cards the buttons line up at the bottom */
	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: var(--dc-card-padding);
	}

	.eyebrow {
		margin: 0 0 var(--dc-space-md);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		text-wrap: balance;
		/* Words kept together (a date) break where they are wider than the card */
		overflow-wrap: break-word;
		color: var(--dc-text-label);
	}

	/* Between two parts of the label: a dot, drawn in the space between them. A space where a
	   line ends takes no room, so where the label wraps no line ends or starts with a dot. */
	.between {
		background: var(--dc-tag-dot);
		word-spacing: var(--dc-space-md);
	}

	.title {
		margin: 0;
		font: var(--dc-type-subheading);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
		text-shadow: none;
		text-wrap: balance;
		/* A word breaks only when it is longer than the card is wide, and never with a hyphen */
		overflow-wrap: break-word;
		hyphens: manual;
		color: var(--dc-text-heading);
	}

	.tagline {
		margin: var(--dc-space-xs) 0 0;
		font: var(--dc-type-body);
		text-wrap: balance;
		color: var(--dc-text-muted);
	}

	.text,
	.text > :global(p) {
		max-width: var(--dc-measure);
		font: var(--dc-type-body);
		/* Where the browser can, no last line of one word */
		text-wrap: pretty;
		color: var(--dc-text-body);
	}

	/* A card with buttons and no picture says one thing and points to it (the block that closes
	   a page): its text runs to the card's edge, or to the buttons beside it, and is not held at
	   the measure of running text */
	.layout:not(.pictured) > .body:has(> .actions) > .text,
	.layout:not(.pictured) > .body:has(> .actions) > .text > :global(p) {
		max-width: none;
	}

	/* A Facts list is the card's table: its lines run the card's width, as the card's own
	   edges do, while the paragraphs and lists beside it keep the measure */
	.text:has(> :global([data-dc='facts'])) {
		max-width: none;
	}

	/* `:where`, so that the space between two blocks, below, is not undone for a paragraph */
	.text > :global(:where(p)) {
		margin: 0;
	}

	/* Each block of the text after the first stands clear of the one above: a paragraph, a
	   Prose, a Facts list */
	.text,
	.text > :global(* + *) {
		margin-top: var(--dc-space-md);
	}

	/* A wide card with buttons and no picture (the block that closes a page): the buttons
	   stand beside the text, level with its middle, not under it at the left of an empty card */
	@container (width >= 60rem) {
		.layout:not(.pictured) > .body:has(> .actions) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: var(--dc-space-2xl);
			align-content: start;
		}

		.layout:not(.pictured) > .body:has(> .actions) > :not(.actions) {
			grid-column: 1;
		}

		.layout:not(.pictured) > .body:has(> .actions) > .actions {
			grid-row: 1 / span 3;
			grid-column: 2;
			align-self: center;
			margin-top: 0;
		}
	}

	/* Above the card's link, so that the buttons take their own clicks */
	.actions {
		position: relative;
		margin-top: auto;
		padding-top: var(--dc-gap-actions);
	}

	/* One line of a short list: closer to its edges than a card is, the buttons close under
	   the title, and beside it, level with its middle, wherever the card has the room for a
	   title and a button on one line (wider than a phone's) */
	.row > .body {
		padding-block: var(--dc-space-md);
	}

	.row > .body > .actions {
		padding-top: var(--dc-space-md);
	}

	@container (width >= 26rem) {
		.row:not(.pictured) > .body:has(> .actions) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: var(--dc-space-lg);
			align-items: center;
		}

		.row:not(.pictured) > .body:has(> .actions) > :not(.actions) {
			grid-column: 1;
		}

		/* In the title's own row, so that the two are level whichever is the taller */
		.row:not(.pictured) > .body:has(> .actions) > .actions {
			grid-row: 1;
			grid-column: 2;
			margin-top: 0;
			padding-top: 0;
		}
	}

	/* Three buttons or more stand one to a line in a card (ButtonRow): each fills the line, so
	   their right edges agree with each other and with the next card's one button */
	@container (width < 60rem) {
		.actions :global([data-dc='button-row']:has(> :nth-child(3)) > *) {
			flex: 1 1 100%;
		}
	}

	/* The closing words stand at the foot of the card, level across a row of cards */
	.cta {
		margin: auto 0 0;
		padding-top: var(--dc-space-lg);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dc-link);
	}

	/* A no-break space joins the mark to the last word, and the mark does not wrap from it: the
	   buttons' mark (the chevrons alone, the icon's box cut to its ink), in these words' size */
	.cta__mark {
		white-space: nowrap;
	}

	.cta__mark::before {
		content: '\00a0';
	}

	.cta__mark > :global(svg) {
		inline-size: var(--dc-button-mark-width);
		block-size: auto;
		aspect-ratio: 16.5 / 13;
		stroke-width: var(--dc-button-mark-stroke);
	}

	/* The card opens a new tab: the mark of that, as on a button and a link */

	.cta__mark--out::after {
		display: inline-block;
		width: var(--dc-mark-out-size);
		height: var(--dc-mark-out-size);
		background-color: currentColor;
		clip-path: var(--dc-mark-out-shape);
		content: '';
	}

	/* The whole card is the link: the title's link reaches to the card's edges, so the card is
	   one target and one tab stop */
	.link,
	.link:hover {
		color: inherit;
		text-decoration: none;
		text-shadow: none;
	}

	.link::before {
		position: absolute;
		inset: 0;
		content: '';
	}

	/* Under the pointer and with the focus, the bar and the title take one colour that neither
	   has at rest: the accent, or on paper (where both are the accent already) the link's */
	.linked:hover,
	.linked:focus-within {
		border-inline-start-color: var(--dc-card-hover);
	}

	.linked:hover .title,
	.linked:focus-within .title {
		color: var(--dc-card-hover);
	}

	/* The marks stand off the bar, not on it: focus.css measures from inside the border */
	.linked:has(:focus-visible)::after {
		inset-inline-start: calc(-1 * (var(--dc-focus-room) + var(--dc-card-edge-width)));
	}

	/* The focus marks go round the whole card (focus.css, data-dc-focus="within"). A browser
	   that cannot draw outside the card's clip, or cannot tell from the card that its link has
	   the focus (Safari has no overflow-clip-margin), marks the title link instead, with the
	   standalone link's brackets: never an outline. In forced colours the card's marks are
	   redrawn in Highlight (focus.css) */
	@supports not ((overflow-clip-margin: 1px) and selector(:has(*))) {
		.link:focus-visible {
			outline: none;
			border-image: var(--dc-focus-link-marks) 50% / var(--dc-focus-mark) / var(--dc-focus-room)
				var(--dc-focus-link-gap) stretch;
			-webkit-box-decoration-break: clone;
			box-decoration-break: clone;
		}

		.card {
			overflow: hidden;
		}
	}

	@media (forced-colors: active) {
		/* The fill is taken away, and the card's only border is its left edge: a line all round
		   keeps its shape. Drawn as an inset outline, so nothing moves and the focus marks keep
		   their place */
		.card {
			outline: var(--dc-hairline-width) solid CanvasText;
			outline-offset: calc(-1 * var(--dc-hairline-width));
		}

		@supports not ((overflow-clip-margin: 1px) and selector(:has(*))) {
			.link:focus-visible {
				border-image-source: none;
				outline: var(--dc-focus-width) solid transparent;
				outline-offset: var(--dc-focus-offset);
			}
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.linked,
		.linked .title {
			transition:
				color var(--dc-dur-state) ease-out,
				border-color var(--dc-dur-state) ease-out;
		}
	}
</style>
