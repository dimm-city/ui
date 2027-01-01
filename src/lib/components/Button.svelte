<script lang="ts">
	/**
	 * Button: the Dimm City button, in three variants, shared by the site and the games (a copy of
	 * the website's primitive at dimm-city-web 53699dc). With an address it is a link, without one
	 * a button. Its look comes from the --dc-button-* tokens and from nowhere else: it takes no
	 * size, no colour, no class and no style. What it does comes in as an attachment, not an
	 * onclick prop: <Button {@attach (b) => on(b, 'click', act)}>, with `on` from svelte/events.
	 */
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { AriaAttributes } from 'svelte/elements';
	import '../core/focus.css';
	import { ChevronsLeft, ChevronsRight } from '../icons/index.js';
	import { duration } from '../motion.js';

	interface ButtonCommon extends AriaAttributes {
		/** At most one primary (yellow) per screen or per group: the action most people take next,
		 *  even when it is the only button. Secondary (magenta) is an alternative beside a primary,
		 *  or the repeated action of a set of equal items (cards, saves, pledge tiers), even when
		 *  the set shows one item. A destructive action is never primary (design.md §5.1).
		 *  Outline is the quiet action of a tool panel that lies over a canvas (dice, fog): a line and a
		 *  label in the link colour, no fill and no plate, so a row of them does not cover the work.
		 *  It is also a question's safe answer (ConfirmDialog's Cancel), so the confirming answer
		 *  carries the emphasis. */
		variant?: 'primary' | 'secondary' | 'outline';
		/** `danger`: the confirming answer that destroys something (Delete), in the danger colour:
		 *  `--dc-danger` for the fill, `--dc-text-on-danger` for the label, the plate 55% of it over
		 *  black, read where the button stands. A game may set `--dc-button-danger-fill` and
		 *  `--dc-button-danger-plate` above it. Never with a second primary beside it */
		tone?: 'danger';
		/** With an address the button is a link; without one it is a `button` */
		href?: string;
		/** For a `button`: whether it submits its form */
		type?: 'button' | 'submit';
		/** For a submit `button`: the name and value it sends with its form, so that a form with
		 *  several buttons says which was pressed. Never with `href` */
		name?: string;
		value?: string;
		/** Cannot be used. A disabled link has no address and takes no focus */
		disabled?: boolean;
		/** Opens a new tab, as a link or as the button of a form that does: its mark shows that,
		 *  and a screen reader says it. A link's other site still sees where the visitor came
		 *  from */
		external?: boolean;
		/** A link that saves its file: `true`, or the name to save it under */
		download?: boolean | string;
		/** Goes back, to the page before this one in a series: the mark stands before the
		 *  label and points back */
		back?: boolean;
		/** An action is running: the button keeps its width and its fill, hides its mark and
		 *  its hint, keeps its fill under the pointer, and is announced as busy (`aria-busy`). It stays focusable
		 *  and still passes clicks to the app, which decides what a press does then (skip the
		 *  wait, say). Give it a present-participle label ("Rolling…") */
		busy?: boolean;
		/** A keyboard hint, such as "Space": a key-cap after the mark, on the label's line,
		 *  shown only to a mouse or trackpad, from 30rem wide. Decorative: it is not part of the name */
		hint?: string;
		/** Opt in to a label crossfade. Give it the label's text (or any value that changes when
		 *  the label does): when it changes, the old label fades out over the new one in
		 *  `--dc-dur-state` and the button keeps its place. Nothing runs under reduced motion: the
		 *  label swaps at once. Give the button a fixed width (`--dc-button-min-width`) so it does
		 *  not change width with its label (design.md §5.1). The new label is the button's name; the
		 *  old one is hidden from the start. It announces nothing: a screen reader hears the new
		 *  name when the button takes focus. */
		crossfade?: string;
		/** The label */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
		[key: symbol]: Attachment<HTMLAnchorElement | HTMLButtonElement> | false | null | undefined;
	}

	/** A button that stands outside its form */
	interface ButtonInFormProps extends ButtonCommon {
		/** For a `button` that stands outside its form: the id of the form it belongs to. Never
		 *  with `href`: a link belongs to no form */
		form: string;
		href?: never;
	}

	/** A link, or a button in its own form */
	interface ButtonOwnProps extends ButtonCommon {
		form?: undefined;
	}

	export type ButtonProps = ButtonInFormProps | ButtonOwnProps;

	let {
		variant = 'primary',
		tone,
		href,
		type = 'button',
		form,
		name,
		value,
		disabled = false,
		external = false,
		download = false,
		back = false,
		busy = false,
		hint,
		crossfade,
		children,
		// What is left can only be data-*, aria-* and {@attach}: the type allows nothing else
		...passthrough
	}: ButtonProps = $props();

	/** A disabled link is an `<a>` without an address, which is not inert: a click listener
	 *  attached to it would still run. This one runs first (a capture listener on the target
	 *  runs before the others) and stops it. */
	function stopDisabledClick(event: MouseEvent) {
		event.preventDefault();
		event.stopImmediatePropagation();
	}

	/** The label swap. The outgoing label stays for the length of the fade, lifted out of the
	 *  line (Svelte marks it inert) and kept where it was; the face keeps its height, so a shorter
	 *  new label never cuts it off. The fade itself is CSS, on the motion tokens. */
	let faceEl = $state<HTMLElement>();
	let heldKey: string | undefined;
	let heldCentre: { x: number; y: number } | undefined;
	let swapped = $state(false);
	/** Fades running: the face's height is released when the last one ends */
	let fading = 0;

	/** A CSS time in milliseconds: `120ms`, or `.12s` as a minified build writes it */
	function timeMs(value: string): number {
		const v = value.trim();
		const n = parseFloat(v);
		return v.endsWith('ms') ? n : v.endsWith('s') ? n * 1000 : n;
	}

	/** The fade's length: `--dc-dur-state`, or none under reduced motion */
	function fadeMs(): number {
		if (typeof window === 'undefined') return 0;
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 0;
		const token = faceEl ? getComputedStyle(faceEl).getPropertyValue('--dc-dur-state') : '';
		return timeMs(token) || duration.state;
	}
	const centreOf = (el: Element) => {
		const r = el.getBoundingClientRect();
		return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 };
	};

	$effect.pre(() => {
		const next = crossfade;
		const changed = heldKey !== undefined && next !== undefined && next !== heldKey;
		heldKey = next;
		if (!changed) return;
		swapped = true;
		if (!faceEl) return;
		// Before the DOM changes: the old label leaves the name at once, so a screen reader
		// never reads both
		const live = faceEl.querySelector('.dc-button__swap:not([aria-hidden]) .dc-button__swapped');
		for (const old of faceEl.querySelectorAll('.dc-button__swap'))
			old.setAttribute('aria-hidden', 'true');
		if (!fadeMs()) return;
		fading++;
		faceEl.style.minHeight = `${faceEl.offsetHeight}px`;
		heldCentre = live ? centreOf(live) : undefined;
	});

	/** The outgoing label: a transition with no styles of its own, only the time to stay while
	 *  the CSS fades it */
	// eslint-disable-next-line @typescript-eslint/no-unused-vars -- a transition is called with its node
	const leave = (_node: Element) => ({ duration: fadeMs() });
	/** The outgoing label keeps its place: lifted out of the line, it would centre without the
	 *  mark and the key-cap and move sideways */
	function holdPlace(event: Event) {
		const label = event.currentTarget as HTMLElement;
		const text = label.querySelector('.dc-button__swapped');
		if (!heldCentre || !text) return;
		const now = centreOf(text);
		label.style.translate = `${heldCentre.x - now.x}px ${heldCentre.y - now.y}px`;
	}
	const releaseHeight = () => {
		if (--fading <= 0) {
			fading = 0;
			faceEl?.style.removeProperty('min-height');
		}
	};

	/** The mark's chevrons alone, at the mark's line weight: the icon's box cut to its ink, so the
	 *  mark stands on the label's line as a letter does, with a letter's space after it */
	const MARK_BOX = '4.5 5.5 16.5 13';

	const classes = $derived([
		'dc-button',
		variant === 'secondary' && 'dc-button--secondary',
		variant === 'outline' && 'dc-button--outline',
		tone === 'danger' && 'dc-button--danger',
		disabled && 'dc-button--disabled',
		external && 'dc-button--external',
		back && 'dc-button--back',
		busy && 'dc-button--busy'
	]);
</script>

{#snippet face()}
	<span class="dc-button__plate">
		<span class="dc-button__face" bind:this={faceEl}>
			<span class="dc-button__label">
				{#if back}<span class="dc-button__mark" aria-hidden="true">
						{#if !external}<ChevronsLeft viewBox={MARK_BOX} />{/if}
					</span>{/if}{#if crossfade === undefined}{@render children()}{:else}{#key crossfade}<span
							class="dc-button__swap"
							class:dc-button__swap--in={swapped}
							out:leave
							onoutrostart={holdPlace}
							onoutroend={releaseHeight}
						>
							<span class="dc-button__swapped">{@render children()}</span>
						</span>{/key}{/if}{#if external}<span class="dc-button__unseen">
						&nbsp;(opens in a new tab)
					</span>{/if}{#if !back}<span class="dc-button__mark" aria-hidden="true">
						{#if !external}<ChevronsRight viewBox={MARK_BOX} />{/if}
					</span>{/if}{#if hint}<span class="dc-button__hint" data-hint={hint} aria-hidden="true"
					></span>{/if}
			</span>
		</span>
	</span>
{/snippet}

{#if href === undefined}
	<button
		{...passthrough}
		class={classes}
		data-dc="button"
		data-dc-focus
		{type}
		{form}
		{name}
		{value}
		{disabled}
		aria-busy={busy || undefined}
	>
		{@render face()}
	</button>
{:else if disabled}
	<a
		{...passthrough}
		class={classes}
		data-dc="button"
		data-dc-focus
		role="link"
		aria-disabled="true"
		onclickcapture={stopDisabledClick}
	>
		{@render face()}
	</a>
{:else}
	<!-- The caller's href is used as given: library code cannot call resolve() from $app. -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		{...passthrough}
		class={classes}
		data-dc="button"
		data-dc-focus
		{href}
		aria-busy={busy || undefined}
		download={download === true ? '' : download || undefined}
		target={external ? '_blank' : undefined}
		rel={external ? 'noopener' : undefined}
	>
		{@render face()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{/if}

<style>
	/* The link or the button itself. The plate stands inside its box (the room on the right
	   and below), so a button draws nothing outside the space it takes: it cannot make a page
	   scroll sideways, two buttons keep their whole gap, and the focus ring goes round the
	   plate too. */
	/* The sizes below count padding and borders inside the box, as on the website, whose base
	   styles set this for every element. Set here too, so the button is the same in a project
	   that does not. */
	.dc-button,
	.dc-button__plate,
	.dc-button__face {
		box-sizing: border-box;
	}

	.dc-button {
		/* The face's cut and its plate together are one box cut this much at top-right and
		   bottom-left: the focus marks (focus.css) follow it */
		--dc-focus-host-cut: calc(var(--dc-button-corner-cut) + var(--dc-button-plate-offset));
		display: inline-flex;
		min-inline-size: var(--dc-button-min-width);
		max-width: 100%;
		margin: 0;
		padding: 0 var(--dc-button-plate-offset) var(--dc-button-plate-offset) 0;
		border: 0;
		border-radius: 0;
		background: none;
		color: var(--dc-button-text, var(--dc-text-on-accent));
		font: var(--dc-type-button);
		letter-spacing: var(--dc-button-tracking);
		text-transform: var(--dc-button-text-case);
		text-decoration: none;
		text-shadow: none;
		vertical-align: top;
		opacity: 1;
		cursor: pointer;
		user-select: none;
		appearance: none;
		transition: none;
		-webkit-tap-highlight-color: transparent;
	}

	/* The plate is the hard shadow of the cut face: a filter, because clip-path would cut a
	   box shadow off */
	.dc-button__plate {
		display: flex;
		flex: 1;
		min-width: 0;
		filter: drop-shadow(
			var(--dc-button-plate-offset) var(--dc-button-plate-offset) 0 var(--dc-button-plate)
		);
		transition:
			translate var(--dc-button-press-dur) ease-out,
			filter var(--dc-button-press-dur) ease-out;
	}

	/* The answer that destroys: the danger colour, read where the button stands */
	.dc-button--danger {
		--dc-button-fill: var(--dc-button-danger-fill, var(--dc-danger));
		--dc-button-text: var(--dc-text-on-danger);
		--dc-button-plate: var(
			--dc-button-danger-plate,
			color-mix(in srgb, var(--dc-danger) 55%, var(--dc-palette-grey-0))
		);
	}

	/* Where the face is not the danger colour, the words are read on what is there: on the
	   secondary face its own words' colour, and an outline (no face) in the danger colour on the
	   page, its line with it */
	.dc-button--secondary.dc-button--danger {
		--dc-button-text: var(--dc-button-alt-text, var(--dc-text-on-accent));
	}

	.dc-button--outline.dc-button--danger {
		--dc-button-text: var(--dc-danger);
	}

	.dc-button--secondary .dc-button__plate {
		filter: drop-shadow(
			var(--dc-button-plate-offset) var(--dc-button-plate-offset) 0 var(--dc-button-alt-plate)
		);
	}

	/* The face: the fill, the two cut corners and the stencil line along the bottom edge */
	.dc-button__face {
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: center;
		min-width: 0;
		/* One face height for every variant: a face with a thinner line under it is no shorter */
		min-height: max(var(--dc-button-height), var(--dc-button-face-height));
		padding-block: var(--dc-button-padding-block);
		padding-inline: var(--dc-button-padding-inline);
		border-style: solid;
		border-width: var(--dc-button-border-width);
		border-block-end: var(--dc-button-stencil);
		border-radius: var(--dc-button-radius);
		background: var(--dc-button-fill);
		clip-path: polygon(
			0 0,
			calc(100% - var(--dc-button-corner-cut)) 0,
			100% var(--dc-button-corner-cut),
			100% 100%,
			var(--dc-button-corner-cut) 100%,
			0 calc(100% - var(--dc-button-corner-cut))
		);
		transition: background-color var(--dc-dur-state) ease-out;
	}

	/* A look may draw the second action as a line round its words (the Console's night, the
	   finish's C1): a line round the face, a line in place of the stencil, and no cut. By default
	   none of the three, and the secondary is the magenta plate */
	.dc-button--secondary .dc-button__face {
		border-width: var(--dc-button-alt-line);
		border-color: currentColor;
		border-block-end: var(--dc-button-alt-stencil);
		background: var(--dc-button-alt-fill);
	}

	.dc-button--secondary {
		color: var(--dc-button-text, var(--dc-button-alt-text, var(--dc-text-on-accent)));
		--dc-button-corner-cut: var(--dc-button-alt-cut);
	}

	/* A label that does not fit wraps in lines of about the same length. A word breaks only
	   when it is longer than the button is wide. */
	.dc-button__label {
		min-width: 0;
		overflow-wrap: break-word;
		text-align: center;
		text-wrap: balance;
	}

	/* A label that crossfades: the new one is the label's own inline text; the old one (Svelte
	   marks it inert) lies over the whole face, centred where it was (its lines as they were, with the
	   face's side padding), and fades out as the new one fades in. The plate is the positioning
	   box: its filter makes it the containing block. Both fades use the motion tokens. */
	.dc-button__swap {
		display: inline;
	}

	.dc-button__swap--in {
		animation: dc-button-swap-in calc(var(--dc-dur-state) / 2) var(--dc-ease-enter)
			calc(var(--dc-dur-state) / 2) both;
	}

	.dc-button__swap:global([inert]) {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding-inline: var(--dc-button-padding-inline);
		text-align: center;
		text-wrap: balance;
		pointer-events: none;
		animation: dc-button-swap-out calc(var(--dc-dur-state) / 2) var(--dc-ease-exit) both;
	}

	@keyframes dc-button-swap-in {
		from {
			opacity: 0;
		}
	}

	@keyframes dc-button-swap-out {
		to {
			opacity: 0;
		}
	}

	/* The mark follows the last word of the label, on its line: there is no space between
	   them to break at, and a word joiner holds the icon to the word (a line may break beside
	   an image), so the mark never wraps to a line of its own */
	.dc-button__mark {
		position: relative;
		inset-block-start: var(--dc-button-mark-drop);
		margin-inline-start: var(--dc-button-mark-gap);
		font: var(--dc-type-button-mark);
		white-space: nowrap;
	}

	.dc-button__mark::before {
		content: '\2060';
	}

	/* The icon is as large as the label's capitals are high, in the label's weight; a place
	   with no room for it takes it away (--dc-button-mark-display: none) */
	.dc-button__mark > :global(svg) {
		display: var(--dc-button-mark-display);
		inline-size: var(--dc-button-mark-width);
		block-size: auto;
		aspect-ratio: 16.5 / 13;
		stroke-width: var(--dc-button-mark-stroke);
	}

	/* The mark says "this goes on": a link wears it. A place whose buttons act where they stand
	   (a tool: Save, Accept, Hide) takes it off them (--dc-button-act-mark: none), and the answer
	   that destroys never wears it: Delete is not a way on */
	button.dc-button:not(.dc-button--back, .dc-button--external) .dc-button__mark {
		display: var(--dc-button-act-mark);
	}

	.dc-button--danger:not(.dc-button--external) .dc-button__mark {
		display: none;
	}

	/* A button that goes back: the mark stands before the first word, on its line, and
	   points back */
	.dc-button--back .dc-button__mark {
		margin-inline: 0 var(--dc-button-mark-gap);
	}

	.dc-button--back .dc-button__mark::before {
		content: none;
	}

	.dc-button--back .dc-button__mark::after {
		content: '\2060';
	}

	.dc-button--external .dc-button__mark::after {
		display: inline-block;
		width: var(--dc-mark-out-size);
		height: var(--dc-mark-out-size);
		background-color: currentColor;
		clip-path: var(--dc-mark-out-shape);
		content: '';
	}

	/* The keyboard hint: a key-cap on the label's line after the mark, only for a mouse or
	   trackpad, from 30rem wide. Its text comes from CSS, so the button's name stays its label. */
	.dc-button__hint {
		display: none;
		margin-inline-start: var(--dc-button-mark-gap);
		padding: var(--dc-button-hint-padding);
		border: var(--dc-button-hint-border);
		border-radius: var(--dc-button-hint-radius);
		font: var(--dc-type-button-hint);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.dc-button__hint::before {
		content: attr(data-hint);
	}

	@media (hover: hover) and (pointer: fine) and (min-width: 30rem) {
		.dc-button__hint {
			display: inline-block;
		}
	}

	/* Read to a screen reader, not shown */
	.dc-button__unseen {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		white-space: nowrap;
		clip-path: inset(50%);
	}

	@media (hover: hover) {
		/* The hover fill and label are the look's (white and black in the dark looks, the ink and white on paper and print), whatever the variant set */
		.dc-button:not(.dc-button--disabled, .dc-button--busy):hover {
			color: var(--dc-button-text-hover);
		}

		.dc-button:hover .dc-button__face {
			background: var(--dc-button-fill-hover);
		}

		.dc-button--secondary:hover .dc-button__face {
			background: var(--dc-button-alt-fill-hover);
		}
	}

	/* Pressed: the face goes down on its plate */
	.dc-button:active .dc-button__plate {
		translate: calc(var(--dc-button-plate-offset) - var(--dc-button-plate-offset-pressed))
			calc(var(--dc-button-plate-offset) - var(--dc-button-plate-offset-pressed));
		filter: drop-shadow(
			var(--dc-button-plate-offset-pressed) var(--dc-button-plate-offset-pressed) 0
				var(--dc-button-plate)
		);
	}

	.dc-button--secondary:active .dc-button__plate {
		filter: drop-shadow(
			var(--dc-button-plate-offset-pressed) var(--dc-button-plate-offset-pressed) 0
				var(--dc-button-alt-plate)
		);
	}

	/* Cannot be used: grey, flat on the page, and nothing answers the pointer. These rules
	   come last so that they win over hover and press. */
	.dc-button--disabled {
		color: var(--dc-button-disabled-text);
		cursor: not-allowed;
	}

	.dc-button--disabled .dc-button__plate,
	.dc-button--disabled:active .dc-button__plate {
		translate: none;
		filter: none;
	}

	.dc-button--disabled .dc-button__face,
	.dc-button--disabled:hover .dc-button__face {
		background: var(--dc-button-disabled-fill);
	}

	/* Busy: the same fill and width, no mark or hint, no hover change; a press still shows, since the app decides what it does */
	.dc-button--busy {
		cursor: progress;
	}

	.dc-button--busy .dc-button__mark,
	.dc-button--busy .dc-button__hint {
		display: none;
	}

	.dc-button--busy:hover .dc-button__face {
		background: var(--dc-button-fill);
	}

	.dc-button--busy.dc-button--secondary:hover .dc-button__face {
		background: var(--dc-button-alt-fill);
	}

	/* Outline: the quiet action of a tool panel over a canvas. A line and a label in the link colour
	   (read here, so each look gives its own), no fill, no plate, no cut and no stencil line; the box
	   keeps no room for a plate. Hover is the shared rule (the look's hover fill and label). */
	.dc-button--outline {
		--dc-focus-host-cut: 0px;
		padding: 0;
		color: var(--dc-button-text, var(--dc-link));
	}

	.dc-button--outline .dc-button__plate,
	.dc-button--outline:active .dc-button__plate {
		translate: none;
		filter: none;
	}

	.dc-button--outline .dc-button__face {
		border: var(--dc-button-outline-border);
		background: transparent;
		clip-path: none;
	}

	.dc-button--outline:active .dc-button__face {
		background: color-mix(in srgb, currentColor 16%, transparent);
	}

	.dc-button--outline.dc-button--busy:hover .dc-button__face {
		background: transparent;
	}

	.dc-button--outline.dc-button--disabled {
		color: var(--dc-text-muted);
	}

	.dc-button--outline.dc-button--disabled .dc-button__face,
	.dc-button--outline.dc-button--disabled:hover .dc-button__face,
	.dc-button--outline.dc-button--disabled:active .dc-button__face {
		border-style: dashed;
		background: transparent;
	}

	@media (prefers-reduced-motion: reduce) {
		.dc-button__plate,
		.dc-button__face {
			transition: none;
		}

		.dc-button__swap--in,
		.dc-button__swap:global([inert]) {
			animation: none;
		}
	}

	/* The visitor's own colours (Windows high contrast) take the fill away: a line round the
	   face keeps the button's shape */
	@media (forced-colors: active) {
		.dc-button__face {
			border: var(--dc-button-forced-border);
		}

		/* A filter is not forced, so the plate would keep its palette colour (2.09:1 on black for
		   the magenta plate): it takes the system's button text colour. A disabled button stays
		   flat */
		.dc-button:not(.dc-button--disabled) .dc-button__plate {
			filter: drop-shadow(var(--dc-button-plate-offset) var(--dc-button-plate-offset) 0 ButtonText);
		}

		.dc-button:not(.dc-button--disabled):active .dc-button__plate {
			filter: drop-shadow(
				var(--dc-button-plate-offset-pressed) var(--dc-button-plate-offset-pressed) 0 ButtonText
			);
		}

		.dc-button--outline:not(.dc-button--disabled) .dc-button__plate,
		.dc-button--outline:not(.dc-button--disabled):active .dc-button__plate {
			filter: none;
		}
	}
</style>
