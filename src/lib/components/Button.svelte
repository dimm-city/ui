<script lang="ts">
	/**
	 * Button: the Dimm City button, in two variants, shared by the site and the games (a copy of
	 * the website's primitive at dimm-city-web 53699dc). With an address it is a link, without one
	 * a button. Its look comes from the --dc-button-* tokens and from nowhere else: it takes no
	 * size, no colour, no class and no style. What it does comes in as an attachment, not an
	 * onclick prop: <Button {@attach (b) => on(b, 'click', act)}>, with `on` from svelte/events.
	 */
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { AriaAttributes } from 'svelte/elements';
	import '../core/focus.css';

	export interface ButtonProps extends AriaAttributes {
		/** At most one primary (yellow) per screen or per group: the action most people take next,
		 *  even when it is the only button. Secondary (magenta) is an alternative beside a primary,
		 *  or the repeated action of a set of equal items (cards, saves, pledge tiers), even when
		 *  the set shows one item. A destructive action is never primary (design.md §5.1). */
		variant?: 'primary' | 'secondary';
		/** With an address the button is a link; without one it is a `button` */
		href?: string;
		/** For a `button`: whether it submits its form */
		type?: 'button' | 'submit';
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
		/** The label */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
		[key: symbol]: Attachment<HTMLAnchorElement | HTMLButtonElement> | false | null | undefined;
	}

	let {
		variant = 'primary',
		href,
		type = 'button',
		disabled = false,
		external = false,
		download = false,
		back = false,
		busy = false,
		hint,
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

	const classes = $derived([
		'dc-button',
		variant === 'secondary' && 'dc-button--secondary',
		disabled && 'dc-button--disabled',
		external && 'dc-button--external',
		back && 'dc-button--back',
		busy && 'dc-button--busy'
	]);
</script>

{#snippet face()}
	<span class="dc-button__plate">
		<span class="dc-button__face">
			<span class="dc-button__label">
				{#if back}<span class="dc-button__mark" aria-hidden="true"
					></span>{/if}{@render children()}{#if external}<span class="dc-button__unseen">
						&nbsp;(opens in a new tab)
					</span>{/if}{#if !back}<span class="dc-button__mark" aria-hidden="true"
					></span>{/if}{#if hint}<span class="dc-button__hint" data-hint={hint} aria-hidden="true"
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
		min-height: var(--dc-button-height);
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

	.dc-button--secondary .dc-button__face {
		background: var(--dc-button-alt-fill);
	}

	.dc-button--secondary {
		color: var(--dc-button-text, var(--dc-button-alt-text, var(--dc-text-on-accent)));
	}

	/* A label that does not fit wraps in lines of about the same length. A word breaks only
	   when it is longer than the button is wide. */
	.dc-button__label {
		min-width: 0;
		overflow-wrap: break-word;
		text-align: center;
		text-wrap: balance;
	}

	/* The mark follows the last word of the label, on its line: there is no space between
	   them to break at, so the mark never wraps to a line of its own */
	.dc-button__mark {
		position: relative;
		inset-block-start: var(--dc-button-mark-drop);
		margin-inline-start: var(--dc-button-mark-gap);
		font: var(--dc-type-button-mark);
	}

	.dc-button__mark::after {
		content: var(--dc-button-mark);
	}

	/* A button that goes back: the mark stands before the first word, on its line, and
	   points back */
	.dc-button--back .dc-button__mark {
		margin-inline: 0 var(--dc-button-mark-gap);
	}

	.dc-button--back .dc-button__mark::after {
		content: var(--dc-button-mark-back);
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
		border-radius: 4px;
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
		/* The hover fill is white in every look, so the label goes dark whatever the variant set (a danger label is white on paper) */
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

	@media (prefers-reduced-motion: reduce) {
		.dc-button__plate,
		.dc-button__face {
			transition: none;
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
	}
</style>
