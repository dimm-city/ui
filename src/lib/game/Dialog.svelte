<!--
@component
Dialog: a native `<dialog>` opened with `showModal()`, so the browser gives it the top layer, an
inert page behind it, and Escape. From the Solo RPG's ContentModal.

A sticky header (the title and a 44px close button), a body that scrolls, and a sticky footer: a
Done button, or the `footer` snippet in its place. `size="compact"` is a small centred panel
everywhere (a question); the default is a panel up to 720px wide, and the whole screen on a
phone.

It opens when `open` becomes true. The close button, Done, Escape and a click on the scrim close
it: it fades out, then calls the dialog's `close()`, sets `open` to false and calls `onclose`.
Setting `open` to false closes it the same way, without `onclose`. Focus goes to the control
inside it that carries `data-dcg-autofocus` (ConfirmDialog's Cancel, the safe answer), or else
to the dialog itself, so its title is read first. Tab stays inside it, and focus returns to what
had it before.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface DialogProps {
		/** Whether it is open. Bindable */
		open?: boolean;
		/** The heading, which also names the dialog */
		title: string;
		/** Called when the visitor closes it (close button, Done, Escape, the scrim) */
		onclose?: () => void;
		/** The body */
		children: Snippet;
		/** Replaces the Done button, e.g. a question's two answers */
		footer?: Snippet;
		/** The Done button's label */
		closeLabel?: string;
		/** The close button's accessible name: "Close". The title is not added to it, so it never
		 *  repeats an answer's name ("Close Leave Session") for voice control */
		closeButtonLabel?: string;
		/** 'compact' is a small centred panel on every screen */
		size?: 'default' | 'compact';
		/** The id of the element inside that describes the dialog (a question's words), so a screen
		 *  reader says them with the title when focus comes in */
		describedby?: string;
	}
</script>

<script lang="ts">
	import { ChevronDown, X } from '../icons/index.js';
	import { on } from 'svelte/events';
	import '../core/focus.css';
	import Button from '../components/Button.svelte';
	import { easing } from '../motion.js';
	import { ms } from '../internal/motion.js';
	import { scrollEdges, type ScrollEdges } from '../internal/scroll-edges.js';

	let {
		open = $bindable(false),
		title,
		onclose,
		children,
		footer,
		closeLabel = 'Done',
		closeButtonLabel = 'Close',
		size = 'default',
		describedby
	}: DialogProps = $props();

	const uid = $props.id();
	const titleId = `dcg-dialog-${uid}`;
	/** It rises into place as it opens, and sinks a little as it closes */
	const RISE = 'translateY(16px)';
	const SINK = 'translateY(8px)';
	type Frames = Record<string, string | number>[];

	let dialog: HTMLDialogElement | undefined = $state();
	let closing = false;
	let edges: ScrollEdges = $state({ above: false, below: false });
	/** A compact panel scrolls as one (large text on a phone): whether more of it lies below */
	let panelBelow = $state(false);

	/** Play one keyframe set on the dialog and its scrim, and wait for both */
	function play(frames: Frames, backdrop: Frames, time: number, ease: string) {
		if (!dialog || time === 0 || typeof dialog.animate !== 'function') return Promise.resolve();
		const options = { duration: time, easing: ease, fill: 'forwards' as const };
		const animations = [dialog.animate(frames, options)];
		try {
			animations.push(dialog.animate(backdrop, { ...options, pseudoElement: '::backdrop' }));
		} catch {
			// A browser that cannot animate ::backdrop shows the scrim at once
		}
		return Promise.all(animations.map((a) => a.finished)).then(
			() => animations,
			() => animations
		);
	}

	function show() {
		if (!dialog || dialog.open) return;
		closing = false;
		dialog.showModal();
		// The control its caller marked (a question's safe answer) takes focus; else the dialog
		// itself, as the Solo RPG's did: the title is read first
		const first = dialog.querySelector<HTMLElement>('[data-dcg-autofocus]');
		(first ?? dialog).focus({ preventScroll: true });
		play(
			[
				{ opacity: 0, transform: RISE },
				{ opacity: 1, transform: 'none' }
			],
			[{ opacity: 0 }, { opacity: 1 }],
			ms('overlay'),
			easing.enter
		).then((animations) => animations?.forEach((a) => a.cancel()));
	}

	/** Fade out, then close the native dialog; `user` when the visitor asked for it */
	async function hide(user: boolean) {
		if (!dialog?.open || closing) return;
		closing = true;
		// A Toast waits for this dialog to close before it shows a new message (Toast.svelte)
		dialog.dataset.dcgClosing = '';
		const animations = await play(
			[
				{ opacity: 1, transform: 'none' },
				{ opacity: 0, transform: SINK }
			],
			[{ opacity: 1 }, { opacity: 0 }],
			ms('enter'),
			easing.exit
		);
		// The component may have been removed during the fade (its parent re-rendered after the
		// answer): the bound element is then gone, and there is nothing left to close
		if (dialog?.open) dialog.close();
		if (dialog) delete dialog.dataset.dcgClosing;
		animations?.forEach((a) => a.cancel());
		closing = false;
		open = false;
		if (user) onclose?.();
	}

	$effect(() => {
		if (open) show();
		else hide(false);
	});

	/** Escape: the browser's cancel event, held until the fade-out ends */
	function oncancel(event: Event) {
		event.preventDefault();
		hide(true);
	}

	/** A click on the scrim lands on the dialog element itself, outside its panel */
	function onclick(event: MouseEvent) {
		if (event.target === dialog) hide(true);
	}

	const FOCUSABLE =
		'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

	/** Tab and Shift+Tab go round the dialog, never out to the browser */
	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Tab' || !dialog) return;
		const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
			(el) => el.getClientRects().length > 0
		);
		if (items.length === 0) {
			event.preventDefault();
			return;
		}
		const first = items[0];
		const last = items[items.length - 1];
		const active = document.activeElement;
		if (event.shiftKey && (active === first || active === dialog)) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && active === last) {
			event.preventDefault();
			first.focus();
		}
	}

	const done = (node: HTMLElement) => on(node, 'click', () => hide(true));
</script>

<!-- The scrim is the dialog's own ::backdrop; a click there is a pointer-only way out, as
     keyboard users have Escape and the close button -->
<dialog
	bind:this={dialog}
	class="dcg-dialog"
	class:dcg-dialog--compact={size === 'compact'}
	aria-labelledby={titleId}
	aria-describedby={describedby}
	tabindex="-1"
	{oncancel}
	{onclick}
	{onkeydown}
>
	{#if open}
		<div class="dcg-dialog__frame" data-augmented-ui="tl-clip tr-clip br-clip bl-clip border">
			<div
				class="dcg-dialog__panel"
				{@attach size === 'compact' &&
					scrollEdges((next) => {
						if (next.below !== panelBelow) panelBelow = next.below;
					})}
			>
				<header class="dcg-dialog__header">
					<h2 class="dcg-dialog__title" id={titleId}>{title}</h2>
					<button
						type="button"
						class="dcg-dialog__close"
						data-dc-focus
						aria-label={closeButtonLabel}
						onclick={() => hide(true)}
					>
						<X size={22} />
					</button>
				</header>

				<div class="dcg-dialog__body-frame">
					<div
						class="dcg-dialog__body"
						class:dcg-dialog__body--more-below={edges.below}
						class:dcg-dialog__body--more-above={edges.above}
						{@attach scrollEdges((next) => {
							if (next.above !== edges.above || next.below !== edges.below) edges = next;
						})}
					>
						<div class="dcg-dialog__content">
							{@render children()}
						</div>
					</div>
					<span
						class="dcg-dialog__more"
						class:dcg-dialog__more--shown={edges.below}
						aria-hidden="true"
					>
						<ChevronDown size={16} />
					</span>
				</div>

				<footer class="dcg-dialog__footer">
					{#if footer}
						{@render footer()}
					{:else}
						<Button {@attach done}>{closeLabel}</Button>
					{/if}
				</footer>
			</div>
			{#if size === 'compact'}
				<span
					class="dcg-dialog__more dcg-dialog__more--panel"
					class:dcg-dialog__more--shown={panelBelow}
					aria-hidden="true"
				>
					<ChevronDown size={16} />
				</span>
			{/if}
		</div>
	{/if}
</dialog>

<style>
	/* The native dialog, with the browser's own box taken away: the frame inside draws it */
	.dcg-dialog {
		box-sizing: border-box;
		width: min(720px, 92vw);
		max-width: none;
		max-height: 88dvh;
		margin: auto;
		padding: 0;
		overflow: visible;
		background: transparent;
		border: 0;
		color: var(--dc-text-body);
		outline: none;
	}

	.dcg-dialog::backdrop {
		background: var(--dcg-scrim);
	}

	.dcg-dialog--compact {
		width: min(480px, calc(100vw - 2 * var(--dc-space-md)));
	}

	/* augmented-ui's clipped corners and gradient border */
	.dcg-dialog__frame {
		--aug-border-all: var(--dcg-dialog-border-width);
		--aug-border-bg: var(--dcg-frame-border);
		--aug-tl: var(--dcg-dialog-corner);
		--aug-tr: var(--dcg-dialog-corner);
		--aug-br: var(--dcg-dialog-corner);
		--aug-bl: var(--dcg-dialog-corner);

		position: relative;
		display: flex;
		max-height: inherit;
	}

	.dcg-dialog__panel {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-height: inherit;
		overflow: hidden;
		container-type: inline-size;
		background: var(--dcg-dialog-surface);
		box-shadow: var(--dcg-dialog-shadow);
	}

	.dcg-dialog__header,
	.dcg-dialog__footer {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: var(--dc-space-md);
		padding: var(--dc-space-md) var(--dc-space-lg);
		background: var(--dcg-dialog-surface-raised);
	}

	.dcg-dialog__header {
		justify-content: space-between;
		border-bottom: var(--dcg-dialog-divider-width) solid var(--dcg-dialog-divider);
	}

	.dcg-dialog__footer {
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--dc-space-sm) var(--dc-button-row-gap);
		border-top: var(--dcg-dialog-divider-width) solid var(--dcg-dialog-divider);
	}

	.dcg-dialog__title {
		margin: 0;
		font: var(--dcg-type-dialog-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
		color: var(--dc-text-strong);
		/* A game's own heading glow (h2 { text-shadow }) stays off the title */
		text-shadow: none;
	}

	.dcg-dialog__close {
		flex-shrink: 0;
		display: grid;
		place-items: center;
		width: var(--dc-target-min);
		height: var(--dc-target-min);
		margin-right: calc(-1 * var(--dc-space-sm));
		padding: 0;
		background: none;
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: transparent;
		border-radius: var(--dcg-radius);
		color: var(--dc-text-strong);
		cursor: pointer;
		opacity: 0.8;
		transition:
			opacity var(--dc-dur-state) ease-out,
			border-color var(--dc-dur-state) ease-out;
	}

	.dcg-dialog__close:hover {
		opacity: 1;
		border-color: var(--dcg-dialog-close-hover-border);
	}

	.dcg-dialog__close:focus-visible {
		opacity: 1;
	}

	/* The body scrolls, in a frame that holds its "more below" mark */
	.dcg-dialog__body-frame {
		position: relative;
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	.dcg-dialog__body {
		flex: 1;
		min-height: 0;
		overflow: hidden auto;
		overscroll-behavior: contain;
	}

	/* Content past an edge fades out there (a mask reads only alpha, so any opaque colour
	   will do: currentColor): 40px at the bottom, with the mark, and 24px at the
	   top once the body is scrolled */
	.dcg-dialog__body--more-below {
		mask-image: linear-gradient(to bottom, currentColor calc(100% - 40px), transparent 100%);
	}

	.dcg-dialog__body--more-above {
		mask-image: linear-gradient(to bottom, transparent 0, currentColor 24px);
	}

	.dcg-dialog__body--more-above.dcg-dialog__body--more-below {
		mask-image: linear-gradient(
			to bottom,
			transparent 0,
			currentColor 24px,
			currentColor calc(100% - 40px),
			transparent 100%
		);
	}

	.dcg-dialog__more {
		position: absolute;
		right: var(--dc-space-sm);
		bottom: var(--dc-space-xs);
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		color: var(--dc-link);
		opacity: 0;
		transition: opacity var(--dc-dur-enter) ease-out;
		pointer-events: none;
	}

	.dcg-dialog__more--shown {
		opacity: 1;
	}

	/* The head's inset at both sides: the title and the text start on one line (S2) */
	.dcg-dialog__content {
		padding: var(--dc-space-lg) var(--dc-space-lg) var(--dc-space-xl);
		font: var(--dc-type-body);
	}

	/* A question is a few lines: the whole compact panel scrolls as one, so a tall footer (large
	   text) never leaves the message a sliver of its own */
	.dcg-dialog--compact .dcg-dialog__panel {
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	.dcg-dialog--compact .dcg-dialog__body-frame {
		flex: none;
	}

	.dcg-dialog--compact .dcg-dialog__body {
		overflow: visible;
		mask-image: none;
	}

	.dcg-dialog--compact .dcg-dialog__body-frame .dcg-dialog__more {
		display: none;
	}

	/* The compact panel's own mark, when the whole panel scrolls (the answers are below the fold):
	   on the frame, clear of its cut corner, on a disc of the surface so it reads over the text */
	.dcg-dialog__more--panel {
		right: calc(var(--dcg-dialog-corner) + var(--dc-space-xs));
		bottom: calc(var(--dcg-dialog-border-width) + var(--dc-space-xs));
		border-radius: 50%;
		background: var(--dcg-dialog-surface);
	}

	/* A narrow compact dialog (a phone, or large text): the answers fill their rows, as a
	   ButtonRow does on a phone (29rem: a 30rem panel is still wide, and forced colours' edge
	   must not stack its answers) */
	@container (width < 29rem) {
		.dcg-dialog--compact .dcg-dialog__footer {
			--dc-button-min-width: 100%;
		}
	}

	/* Forced colours drop augmented-ui's frame: the panel draws its own edge */
	@media (forced-colors: active) {
		.dcg-dialog__panel {
			border: var(--dcg-dialog-forced-border);
		}
	}

	/* A phone: the default dialog takes the whole screen, without its frame */
	@media (max-width: 640px) {
		.dcg-dialog:not(.dcg-dialog--compact) {
			width: 100%;
			height: 100dvh;
			max-height: none;
		}

		.dcg-dialog:not(.dcg-dialog--compact) .dcg-dialog__frame {
			--aug-border-all: 0px;
			--aug-tl: 0px;
			--aug-tr: 0px;
			--aug-br: 0px;
			--aug-bl: 0px;

			height: 100%;
		}

		.dcg-dialog:not(.dcg-dialog--compact) .dcg-dialog__panel {
			height: 100%;
		}

		.dcg-dialog:not(.dcg-dialog--compact) .dcg-dialog__header {
			min-height: 64px;
			padding: calc(var(--dc-space-sm) + env(safe-area-inset-top, 0px))
				calc(var(--dc-space-md) + env(safe-area-inset-right, 0px)) var(--dc-space-sm)
				calc(var(--dc-space-lg) + env(safe-area-inset-left, 0px));
		}

		.dcg-dialog:not(.dcg-dialog--compact) .dcg-dialog__content {
			padding: var(--dc-space-lg) calc(var(--dc-space-lg) + env(safe-area-inset-right, 0px))
				var(--dc-space-lg) calc(var(--dc-space-lg) + env(safe-area-inset-left, 0px));
		}

		.dcg-dialog:not(.dcg-dialog--compact) .dcg-dialog__footer {
			padding: var(--dc-space-md) calc(var(--dc-space-lg) + env(safe-area-inset-right, 0px))
				calc(var(--dc-space-md) + env(safe-area-inset-bottom, 0px))
				calc(var(--dc-space-lg) + env(safe-area-inset-left, 0px));
		}
	}

	/* Large text only (never at the default size: the narrowest dialog is 18rem): less side
	   padding, a closer mark and tighter tracking, so a word fits beside the mark instead of
	   breaking or leaving the mark on a line of its own. After the phone rules, which it
	   narrows. */
	@container (width < 18rem) {
		.dcg-dialog .dcg-dialog__panel > .dcg-dialog__footer {
			padding-inline: var(--dc-space-sm);
			--dc-button-padding-inline: var(--dc-space-sm);
			--dc-button-mark-gap: 0.25em;
			--dc-button-tracking: 0.04em;
		}

		/* When the title's longest word and the close button do not fit side by side, the
		   button goes above the title, at the right, instead of past the panel's edge, where it
		   was clipped and Tab scrolled the panel sideways to it */
		.dcg-dialog .dcg-dialog__panel > .dcg-dialog__header {
			flex-wrap: wrap-reverse;
			column-gap: var(--dc-space-sm);
			padding-inline: var(--dc-space-md);
		}

		/* The title asks for no width of its own beyond its longest word, so the close button
		   takes a row of its own only when that word and the button do not fit side by side */
		.dcg-dialog .dcg-dialog__header .dcg-dialog__title {
			flex: 1 1 0;
			min-width: min-content;
		}

		.dcg-dialog .dcg-dialog__header .dcg-dialog__close {
			margin-inline-start: auto;
		}

		.dcg-dialog .dcg-dialog__body .dcg-dialog__content {
			padding-inline: var(--dc-space-md);
		}
	}

	/* A short window: the dialog takes the height less 8px, and its header and footer slim down */
	@media (max-height: 500px) {
		.dcg-dialog,
		.dcg-dialog:not(.dcg-dialog--compact) {
			max-height: calc(100dvh - 2 * var(--dc-space-sm));
		}

		.dcg-dialog__header,
		.dcg-dialog__footer {
			min-height: 0;
			padding: var(--dc-space-sm) var(--dc-space-lg);
		}

		.dcg-dialog__content {
			padding-top: var(--dc-space-md);
			padding-bottom: var(--dc-space-md);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-dialog__close,
		.dcg-dialog__more {
			transition: none;
		}
	}
</style>
