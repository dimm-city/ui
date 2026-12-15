<!--
@component
GameCard: one game, or one finished run of a game, as a framed card. Moved from the Solo RPG's home
card (HomeGameCard) and its Story Library card (browse/GameCard) as they stood before its PR #76.

Two variants, chosen by `variant`:

- `poster` (the default): a game on a home screen. Art on top (a 16:9 band, full bleed under the
  clipped frame), the title in the display face, a description, a small meta line with an optional
  badge, and the actions pinned to the bottom. The game supplies the art as a snippet and the
  actions as snippets, so any game's buttons sit in it. An optional round remove button stands in
  the top-right corner.
- `entry`: one item of a list (a finished run in a library). The whole card is one button
  (`onopen`): a title, a status line with a small icon, a detail line and a "Read story" prompt.
  An overflow menu (`menu`) holds the actions that must stay away from that tap, such as Delete.

A `poster` is an `<article>`, an `entry` an `<li>`: put entries in a `<ul>`.

Lining cards up: a poster spans five rows of the grid it stands in (art, title, description, meta,
actions) with subgrid, so in a row of cards every description and every button sits on the same
line, whatever the title length. Put posters in a CSS grid (`display: grid`, any columns); outside
a grid they stack their parts. An entry needs no grid.

Actions: `actions` holds the card's main action (a library `Button`); `secondary` holds a row below
it (a second `Button` and, if wanted, a small text button given the class `dcg-game-card__link`).
Both get the card's heading id, to pass as each button's `aria-describedby`, so a screen reader
reads which game a "Play" belongs to. Give the primary `--dc-button-height="60px"` to match a row
of cards. Below 15rem (200% text on a phone) the buttons in `actions` take less side padding.

Focus is the library's corner target marks (design §3.4): on an entry the marks stand round the
whole card; a poster's own buttons carry them. Forced colours hide the art and draw the card's edge
as a 1px line all round.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface GameCardMenuItem {
		/** The item's text ("Delete story…") */
		label: string;
		onselect: () => void;
		/** In the danger colour, for an action that deletes or loses something */
		danger?: boolean;
	}

	export interface GameCardProps {
		/** `poster`: a game with art and actions; `entry`: a list item that opens as one button */
		variant?: 'poster' | 'entry';
		title: string;
		/** The card's place in its list: a poster takes its frame colours by it (five looks, in
		 *  turn), an entry staggers its entrance by it */
		index?: number;
		/** Poster: the title's heading level */
		headingLevel?: 2 | 3 | 4 | 5 | 6;
		/** Poster: the art (decorative: it is hidden from a screen reader and in forced colours) */
		art?: Snippet;
		/** Poster: the line under the title */
		description?: string;
		/** Poster: the small mono line ("About 30 min") */
		meta?: string;
		/** Poster: a chip after the meta ("Custom", or a repository) */
		badge?: string;
		/** Poster: the chip's text as written (a repository's own spelling), on one line with an
		 *  ellipsis, instead of in capitals */
		badgeVerbatim?: boolean;
		/** Poster: the chip's tooltip */
		badgeTitle?: string;
		/** Poster: the main action row; receives the heading's id */
		actions?: Snippet<[string]>;
		/** Poster: a row under it; receives the heading's id */
		secondary?: Snippet<[string]>;
		/** Poster: shows a round remove button in the top-right corner */
		onremove?: () => void;
		/** Poster: the remove button's name */
		removeLabel?: string;
		/** Entry: opens the item */
		onopen?: () => void;
		/** Entry: how it ended ("Escaped") */
		status?: string;
		/** Entry: the status in the danger colour, or `accent` for a good ending (the accent
		 *  colour, with a tinted card) */
		tone?: 'danger' | 'accent';
		/** Entry: a small icon before the status (an `<svg>` drawn with strokes) */
		icon?: Snippet;
		/** Entry: the line under the status ("5 rounds · Oct 3") */
		detail?: string;
		/** Entry: the prompt at the foot ("Read story"), decorative: the card is already a button */
		actionLabel?: string;
		/** Entry: the overflow menu's items; no menu without them */
		menu?: GameCardMenuItem[];
		/** Entry: the overflow button's name; by default "More options for {title}" */
		menuLabel?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import { on } from 'svelte/events';

	let {
		variant = 'poster',
		title,
		index = 0,
		headingLevel = 3,
		art,
		description,
		meta,
		badge,
		badgeVerbatim = false,
		badgeTitle,
		actions,
		secondary,
		onremove,
		removeLabel = 'Remove game',
		onopen,
		status,
		tone = 'danger',
		icon,
		detail,
		actionLabel = 'Open',
		menu,
		menuLabel,
		...passthrough
	}: GameCardProps = $props();

	// Corner cuts and frame colours, as the Solo RPG rotates them (one look per card, five in turn)
	const AUG_PATTERNS = [
		'tl-clip tr-clip-x br-clip-x border',
		'tl-clip-y tr-clip br-clip-x border',
		'tl-clip-y tr-clip-x br-clip border',
		'tl-clip tr-clip-y br-clip-x bl-clip border',
		'tl-clip-x tr-clip br-clip-y bl-clip border'
	];

	const uid = $props.id();
	const titleId = `dcg-game-card-title-${uid}`;
	const menuId = `dcg-game-card-menu-${uid}`;
	const look = $derived(((index % 5) + 5) % 5);
	const heading = $derived(`h${headingLevel}`);

	let menuOpen = $state(false);
	let menuButton = $state<HTMLButtonElement>();
	let menuElement = $state<HTMLDivElement>();

	function openMenu(focusFirst = false) {
		menuOpen = true;
		if (focusFirst) {
			requestAnimationFrame(() =>
				menuElement?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
			);
		}
	}

	function closeMenu({ returnFocus = false } = {}) {
		menuOpen = false;
		if (returnFocus) menuButton?.focus();
	}

	function toggleMenu(event: MouseEvent) {
		// A keyboard press (detail 0) moves focus into the menu, as menu buttons do
		if (menuOpen) closeMenu();
		else openMenu(event.detail === 0);
	}

	function handleMenuKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			closeMenu({ returnFocus: true });
		} else if (event.key === 'Tab') {
			closeMenu();
		}
	}

	function choose(item: GameCardMenuItem) {
		closeMenu();
		item.onselect();
	}

	// A press outside the open menu closes it
	$effect(() => {
		if (!menuOpen) return;
		return on(window, 'pointerdown', (event) => {
			const target = event.target as Node;
			if (menuElement?.contains(target) || menuButton?.contains(target)) return;
			closeMenu();
		});
	});
</script>

{#if variant === 'entry'}
	<li
		{...passthrough}
		class="dcg-game-card dcg-game-card--entry"
		class:dcg-game-card--accent={tone === 'accent'}
		data-dc-focus="within"
		style:--_delay="{index * 50}ms"
	>
		<div class="dcg-game-card__frame" data-augmented-ui="tl-clip br-clip border">
			<button type="button" class="dcg-game-card__open" onclick={() => onopen?.()}>
				<span class="dcg-game-card__entry-title">{title}</span>
				<span class="dcg-game-card__status">
					{#if icon}<span class="dcg-game-card__icon" aria-hidden="true">
							{@render icon()}
						</span>{/if}
					{status}
				</span>
				{#if detail}<span class="dcg-game-card__detail">{detail}</span>{/if}
				<span class="dcg-game-card__prompt" aria-hidden="true">
					{actionLabel}
					<svg viewBox="0 0 20 20"><path d="M8 4l6 6-6 6" /></svg>
				</span>
			</button>
		</div>

		{#if menu?.length}
			<div class="dcg-game-card__menu">
				<button
					bind:this={menuButton}
					type="button"
					class="dcg-game-card__menu-button"
					data-dc-focus
					aria-label={menuLabel ?? `More options for ${title}`}
					aria-haspopup="menu"
					aria-expanded={menuOpen}
					aria-controls={menuOpen ? menuId : undefined}
					onclick={toggleMenu}
					onkeydown={handleMenuKeydown}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<circle cx="5" cy="12" r="1.6" />
						<circle cx="12" cy="12" r="1.6" />
						<circle cx="19" cy="12" r="1.6" />
					</svg>
				</button>

				{#if menuOpen}
					<div
						bind:this={menuElement}
						id={menuId}
						class="dcg-game-card__menu-list"
						role="menu"
						tabindex="-1"
						aria-label={menuLabel ?? `Options for ${title}`}
						onkeydown={handleMenuKeydown}
					>
						{#each menu as item (item.label)}
							<button
								type="button"
								class="dcg-game-card__menu-item"
								class:dcg-game-card__menu-item--danger={item.danger}
								role="menuitem"
								data-dc-focus
								onclick={() => choose(item)}
							>
								{item.label}
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</li>
{:else}
	<article {...passthrough} class="dcg-game-card dcg-game-card--poster">
		<div
			class="dcg-game-card__frame dcg-game-card__frame--{look + 1}"
			data-augmented-ui={AUG_PATTERNS[look]}
		>
			{#if art}
				<div class="dcg-game-card__art" aria-hidden="true">{@render art()}</div>
			{/if}

			<div class="dcg-game-card__body">
				<svelte:element this={heading} class="dcg-game-card__title" id={titleId}>
					{title}
				</svelte:element>
				<!-- Always rendered: each part of the card is a row shared with the cards beside it -->
				<p class="dcg-game-card__description">{description ?? ''}</p>
				<p class="dcg-game-card__meta">
					<span>{meta ?? ''}</span>
					{#if badge}
						<span
							class="dcg-game-card__badge"
							class:dcg-game-card__badge--verbatim={badgeVerbatim}
							title={badgeTitle}
						>
							{badge}
						</span>
					{/if}
				</p>

				<div class="dcg-game-card__actions">
					{@render actions?.(titleId)}
					{#if secondary}
						<div class="dcg-game-card__secondary">{@render secondary(titleId)}</div>
					{/if}
				</div>
			</div>
		</div>

		{#if onremove}
			<button
				type="button"
				class="dcg-game-card__remove"
				data-dc-focus
				onclick={() => onremove?.()}
				title={removeLabel}
				aria-label={removeLabel}
			>
				<svg
					width="16"
					height="16"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					aria-hidden="true"
				>
					<line x1="18" y1="6" x2="6" y2="18"></line>
					<line x1="6" y1="6" x2="18" y2="18"></line>
				</svg>
			</button>
		{/if}
	</article>
{/if}

<style>
	/* ---- Shared ------------------------------------------------------------------------ */
	.dcg-game-card {
		position: relative;
		min-width: 0;
	}

	.dcg-game-card__frame {
		--aug-border-all: var(--dcg-gamecard-border-width);
		--aug-tl: var(--dcg-gamecard-corner);
		--aug-tr: var(--dcg-gamecard-corner);
		--aug-br: var(--dcg-gamecard-corner);
		--aug-bl: var(--dcg-gamecard-corner);

		backdrop-filter: blur(var(--dcg-gamecard-blur));
		-webkit-backdrop-filter: blur(var(--dcg-gamecard-blur));
		border: none;
	}

	/* Forced colours drop augmented-ui's frame and the fill: the card draws its own edge, a 1px
	   line all round (an inset outline, so nothing moves; the chamfers go too, so the line is
	   whole), and the art is not drawn */
	@media (forced-colors: active) {
		.dcg-game-card .dcg-game-card__frame {
			clip-path: none;
			outline: var(--dcg-gamecard-forced-border);
			outline-offset: calc(-1 * var(--dc-hairline-width));
		}

		.dcg-game-card__art {
			display: none;
		}
	}

	@keyframes dcg-game-card-in {
		from {
			opacity: 0;
			transform: translateY(var(--_rise, 8px));
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/* ---- Poster ------------------------------------------------------------------------ */
	/* Cards line up with subgrid: each spans five rows of the page grid (art, title, description,
	   meta, actions), so a row is as tall as its tallest card and every description and button
	   sits on the same line. Without subgrid the cards stack their parts. */
	.dcg-game-card--poster {
		display: grid;
		grid-row: span 5;
		grid-template-rows: subgrid;
		row-gap: 0;
	}

	.dcg-game-card--poster .dcg-game-card__frame {
		grid-row: 1 / -1;
		display: grid;
		grid-template-rows: subgrid;
		row-gap: 0;
		min-width: 0;
		background: var(--dcg-gamecard-surface);
		animation: dcg-game-card-in var(--dcg-gamecard-dur-enter) ease-out both;
	}

	.dcg-game-card__frame--1 {
		--aug-border-bg: var(--dcg-gamecard-frame-1);
	}
	.dcg-game-card__frame--2 {
		--aug-border-bg: var(--dcg-gamecard-frame-2);
	}
	.dcg-game-card__frame--3 {
		--aug-border-bg: var(--dcg-gamecard-frame-3);
	}
	.dcg-game-card__frame--4 {
		--aug-border-bg: var(--dcg-gamecard-frame-4);
	}
	.dcg-game-card__frame--5 {
		--aug-border-bg: var(--dcg-gamecard-frame-5);
	}

	/* 16:9 art band, full bleed under the clipped frame */
	.dcg-game-card__art {
		grid-row: 1;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-bottom: var(--dc-hairline-width) solid var(--dcg-gamecard-art-line);
		background: var(--dcg-gamecard-art-surface);
	}

	/* One column as wide as the card, never wider: at 200% text a long word or the badge would
	   otherwise widen it past the frame and push the action out of the card */
	.dcg-game-card__body {
		grid-row: 2 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: subgrid;
		row-gap: var(--dc-space-sm);
		padding: var(--dc-space-lg);
	}

	/* Display face at 28px, in the accent colour; no glow */
	.dcg-game-card__title {
		margin: 0;
		font: var(--dcg-type-gamecard-title);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: uppercase;
		text-wrap: balance;
		/* A word wider than the card breaks rather than being cut at the frame (320px, 200% text) */
		overflow-wrap: break-word;
		color: var(--dc-accent);
		text-shadow: none;
	}

	.dcg-game-card__description {
		margin: 0;
		font: var(--dcg-type-gamecard-description);
		text-wrap: balance;
		color: var(--dcg-gamecard-text);
	}

	.dcg-game-card__meta {
		display: flex;
		align-items: center;
		gap: var(--dc-space-sm);
		margin: 0;
		font: var(--dcg-type-gamecard-meta);
		letter-spacing: var(--dcg-gamecard-meta-tracking);
		text-transform: uppercase;
		color: var(--dcg-gamecard-meta);
	}

	.dcg-game-card__badge {
		padding: var(--dcg-gamecard-badge-padding);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dc-accent-alt);
		border-radius: var(--dcg-gamecard-badge-radius);
		font: var(--dcg-type-gamecard-badge);
		letter-spacing: var(--dcg-gamecard-caps-tracking);
		color: var(--dcg-gamecard-badge);
	}

	/* A repository's own spelling, and no break inside the name */
	.dcg-game-card__badge--verbatim {
		min-width: 0;
		letter-spacing: var(--dcg-gamecard-title-tracking);
		text-transform: none;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* Actions start at the top of their shared row, so every card's main button sits on the same
	   line */
	.dcg-game-card__actions {
		align-self: start;
		container-type: inline-size;
		padding-top: var(--dc-space-md);
		display: flex;
		flex-direction: column;
		gap: var(--dc-space-sm);
	}

	/* Large text (15rem is 480px at 200%, never reached at the default size): the buttons take
	   less side padding, so a label keeps whole words and its mark */
	@container (width < 15rem) {
		.dcg-game-card__actions > :global(*) {
			--dc-button-padding-inline: var(--dc-space-xs);
			--dc-button-mark-gap: 0.25em;
			--dc-button-tracking: 0.06em;
		}
	}

	.dcg-game-card__secondary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--dc-space-md);
	}

	/* A game with nothing to put there (no save, say) passes an empty row: it takes no space */
	.dcg-game-card__secondary:not(:has(*)) {
		display: none;
	}

	/* A button here keeps the width of its label (up to the row's), so with large text it wraps
	   its label and a text button goes to the next line */
	.dcg-game-card__secondary > :global(:not(.dcg-game-card__link)) {
		flex: none;
		max-width: 100%;
	}

	/* A small danger text button, for the row under the main action (Delete save). Given to the
	   game's own <button data-dc-focus>. */
	.dcg-game-card__actions :global(.dcg-game-card__link) {
		min-height: 44px;
		padding: 0 var(--dc-space-xs);
		background: none;
		border: none;
		font: var(--dcg-type-gamecard-link);
		color: var(--dc-danger);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	/* 6px further in than the card's spacing, so its focus marks stand clear of the frame's cut
	   corner (14px chamfer, 2px border) */
	.dcg-game-card__remove {
		position: absolute;
		top: calc(var(--dc-space-sm) + 6px);
		right: calc(var(--dc-space-sm) + 6px);
		z-index: var(--dcg-z-gamecard);
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		padding: 0;
		background: var(--dcg-gamecard-remove-surface);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: color-mix(in srgb, var(--dc-danger) 70%, transparent);
		border-radius: 50%;
		color: var(--dc-danger);
		cursor: pointer;
		transition: background-color var(--dcg-gamecard-dur-hover) ease-out;
	}

	.dcg-game-card__remove:hover {
		background: color-mix(in srgb, var(--dc-danger) 20%, transparent);
	}

	/* Short desktop windows (1280x720): a wider, shorter band, so the action sits clear of the fold */
	@media (min-width: 601px) and (max-height: 820px) {
		.dcg-game-card__art {
			aspect-ratio: 21 / 9;
		}
	}

	@media (max-width: 600px) {
		.dcg-game-card__art {
			aspect-ratio: 2 / 1;
		}

		.dcg-game-card__body {
			padding: var(--dc-space-md) var(--dc-space-md) var(--dc-space-lg);
		}
	}

	/* Large text on a phone (15em is 480px at 200%): a narrower inset, still wide enough for the
	   buttons' focus marks to stand clear of the frame, and a smaller title with no tracking, so a
	   word like DISTRICT fits whole */
	@media (max-width: 15em) {
		.dcg-game-card__body {
			padding-inline: var(--dcg-gamecard-body-inset-narrow);
		}

		.dcg-game-card__title {
			font: var(--dcg-type-gamecard-title-small);
			letter-spacing: 0;
		}

		/* The badge goes under the meta line when both do not fit (320px) */
		.dcg-game-card__meta {
			flex-wrap: wrap;
		}
	}

	/* ---- Entry ------------------------------------------------------------------------- */
	.dcg-game-card--entry {
		display: flex;
		margin: 0;
	}

	.dcg-game-card--entry .dcg-game-card__frame {
		--aug-border-all: var(--dc-hairline-width);
		--aug-border-bg: var(--dcg-gamecard-entry-frame);
		--_rise: 20px;

		flex: 1;
		display: flex;
		min-width: 0;
		background: var(--dcg-gamecard-entry-surface);
		animation: dcg-game-card-in var(--dcg-gamecard-dur-entry) var(--dcg-gamecard-ease-entry)
			var(--_delay, 0ms) both;
		transition: background-color var(--dcg-gamecard-dur-hover) ease-out;
	}

	.dcg-game-card--accent .dcg-game-card__frame {
		--aug-border-bg: var(--dcg-gamecard-entry-frame-accent);

		background: var(--dcg-gamecard-entry-surface-accent);
	}

	.dcg-game-card--entry .dcg-game-card__frame:hover {
		background-color: var(--dcg-gamecard-entry-hover);
	}

	.dcg-game-card__open {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--dcg-gamecard-entry-gap);
		min-width: 0;
		padding: var(--dcg-gamecard-entry-padding);
		background: none;
		border: 0;
		color: inherit;
		text-align: left;
		cursor: pointer;
	}

	/* The card's marks, drawn round the card by its host, are the focus: no outline here */
	.dcg-game-card__open:focus-visible {
		outline: none;
	}

	/* The display face is for titles of 28px and up; an entry's title is body type */
	.dcg-game-card__entry-title {
		font: var(--dcg-type-gamecard-entry-title);
		letter-spacing: var(--dcg-gamecard-title-tracking);
		color: var(--dc-text-strong);
		overflow-wrap: anywhere;
		/* Only the title shares a row with the overflow button (top 8px, 44px tall, 8px from the
		   right): it keeps clear of it */
		align-self: stretch;
		padding-right: var(--dcg-gamecard-entry-title-inset);
	}

	.dcg-game-card__status {
		display: inline-flex;
		align-items: center;
		gap: var(--dcg-gamecard-entry-gap);
		font: var(--dcg-type-gamecard-status);
		color: var(--dc-danger);
	}

	.dcg-game-card--accent .dcg-game-card__status {
		color: var(--dc-accent);
	}

	.dcg-game-card__icon {
		display: inline-flex;
	}

	.dcg-game-card__icon :global(svg) {
		flex-shrink: 0;
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dcg-game-card__detail {
		font: var(--dcg-type-gamecard-detail);
		color: var(--dcg-gamecard-entry-meta);
		font-variant-numeric: tabular-nums;
	}

	.dcg-game-card__prompt {
		display: inline-flex;
		align-items: center;
		gap: var(--dcg-gamecard-prompt-gap);
		margin-top: var(--dcg-gamecard-entry-gap);
		font: var(--dcg-type-gamecard-prompt);
		letter-spacing: var(--dcg-gamecard-caps-tracking);
		text-transform: uppercase;
		color: var(--dc-link);
	}

	.dcg-game-card__prompt svg {
		width: 16px;
		height: 16px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: transform var(--dcg-gamecard-dur-hover) ease-out;
	}

	.dcg-game-card__open:hover .dcg-game-card__prompt svg {
		transform: translateX(3px);
	}

	.dcg-game-card__menu {
		position: absolute;
		top: var(--dcg-gamecard-menu-offset);
		right: var(--dcg-gamecard-menu-offset);
	}

	.dcg-game-card__menu-button {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		min-height: 44px;
		padding: 0;
		background: transparent;
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: transparent;
		border-radius: var(--dcg-radius);
		color: var(--dcg-gamecard-text);
		cursor: pointer;
	}

	.dcg-game-card__menu-button svg {
		flex-shrink: 0;
		width: 22px;
		height: 22px;
		fill: currentColor;
	}

	.dcg-game-card__menu-button:hover,
	.dcg-game-card__menu-button[aria-expanded='true'] {
		border-color: var(--dcg-gamecard-menu-hover-line);
		background: var(--dcg-gamecard-menu-hover-surface);
	}

	/* Opens inside the card's own box */
	.dcg-game-card__menu-list {
		position: absolute;
		top: var(--dcg-gamecard-menu-drop);
		right: 0;
		z-index: var(--dcg-z-gamecard);
		min-width: 180px;
		padding: var(--dcg-gamecard-menu-padding);
		background: var(--dcg-dialog-surface);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-gamecard-menu-line);
		border-radius: var(--dcg-radius);
		box-shadow: var(--dcg-gamecard-menu-shadow);
	}

	.dcg-game-card__menu-item {
		display: block;
		width: 100%;
		min-height: 44px;
		padding: var(--dcg-gamecard-menu-item-padding);
		background: none;
		border: 0;
		border-radius: var(--dcg-radius-tight);
		color: var(--dc-text-strong);
		font: var(--dcg-type-gamecard-menu-item);
		text-align: left;
		cursor: pointer;
	}

	.dcg-game-card__menu-item--danger {
		color: var(--dc-danger);
	}

	.dcg-game-card__menu-item:hover {
		background: color-mix(in srgb, var(--dc-danger) 16%, transparent);
	}

	@media (max-width: 640px) {
		.dcg-game-card__open {
			padding: var(--dcg-gamecard-entry-padding-narrow);
		}

		.dcg-game-card__entry-title {
			min-height: 28px;
			font: var(--dcg-type-gamecard-entry-title-small);
		}
	}

	@media (forced-colors: active) {
		.dcg-game-card__menu-list {
			border-color: var(--dc-control-forced-line);
		}
	}

	/* Forced colours, last so it wins over the variants' own frames: augmented-ui draws its border
	   on the frame's own layers, which would paint over the outline's edges and corners */
	@media (forced-colors: active) {
		.dcg-game-card .dcg-game-card__frame {
			--aug-border-all: 0px;
		}

		.dcg-game-card .dcg-game-card__frame::before,
		.dcg-game-card .dcg-game-card__frame::after {
			display: none;
		}
	}

	/* Reduced motion: every change is instant (last, so it wins over the variants' own rules) */
	@media (prefers-reduced-motion: reduce) {
		.dcg-game-card .dcg-game-card__frame {
			animation: none;
			transition: none;
		}

		.dcg-game-card__remove,
		.dcg-game-card__prompt svg {
			transition: none;
		}

		.dcg-game-card__open:hover .dcg-game-card__prompt svg {
			transform: none;
		}
	}
</style>
