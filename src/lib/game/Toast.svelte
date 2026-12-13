<!--
@component
Toast: one short line over the page, at the bottom centre. From the Solo RPG's home Toast.

Both live regions stay mounted, so a screen reader hears each new message:
- a status ("Save deleted") is polite; the caller clears it after a few seconds;
- an error is an alert, can be dismissed, and the caller keeps it at least 10 seconds.

An empty `message` hides it. The caller owns the timer.

Both regions are manual popovers, shown when it mounts, so they sit in the top layer: a toast
shown while a Dialog is open is drawn above it. Each new message raises them above anything
opened since. While a modal Dialog is open the page behind it is inert, the toast included: it
is drawn, but a screen reader does not hear it and its dismiss button cannot be reached until
the Dialog closes. A message that arrives while a Dialog is fading out waits until it has
closed, so it is heard.
-->
<script lang="ts" module>
	export interface ToastProps {
		/** The line to show; empty hides the toast */
		message?: string;
		/** An error is announced at once and has a dismiss button */
		tone?: 'status' | 'error';
		/** Called by the error's dismiss button */
		ondismiss?: () => void;
		/** The dismiss button's accessible name */
		dismissLabel?: string;
	}
</script>

<script lang="ts">
	import { fly } from 'svelte/transition';
	import '../core/focus.css';
	import { cubicOut } from 'svelte/easing';
	import type { Attachment } from 'svelte/attachments';
	import { duration } from '../motion.js';

	let {
		message = '',
		tone = 'status',
		ondismiss = () => {},
		dismissLabel = 'Dismiss'
	}: ToastProps = $props();

	// What is on screen: the props, except while a Dialog is fading out (below)
	let shown = $state({ message: '', tone: 'status' as 'status' | 'error' });
	const isError = $derived(shown.tone === 'error');

	/** Show the region as a popover, in the top layer, once it is in the page */
	const toTopLayer: Attachment<HTMLElement> = (node) => {
		if (typeof node.showPopover !== 'function') return;
		node.showPopover();
		return () => {
			if (node.matches(':popover-open')) node.hidePopover();
		};
	};

	let regions: HTMLElement[] = [];
	const track: Attachment<HTMLElement> = (node) => {
		regions.push(node);
		return () => (regions = regions.filter((r) => r !== node));
	};

	/** Raise both regions above any layer opened since (a Dialog), then put the message in */
	function put(next: { message: string; tone: 'status' | 'error' }) {
		if (next.message) {
			for (const region of regions) {
				if (typeof region.showPopover !== 'function' || !region.matches(':popover-open')) continue;
				region.hidePopover();
				region.showPopover();
			}
		}
		shown = next;
	}

	// While a modal Dialog is open, the page behind it is inert and a screen reader does not
	// hear its live regions. A message that arrives while one is fading out (a confirmation's
	// "Save deleted") waits until it has closed, so it is heard.
	// The check waits one microtask: a caller that closes its Dialog and sets the message in one
	// go updates this component before the Dialog has marked itself as closing.
	$effect.pre(() => {
		const next = { message, tone };
		let current = true;
		let closing: Element | null = null;
		const onclose = () => put(next);
		queueMicrotask(() => {
			if (!current) return;
			closing = document.querySelector('dialog[data-dcg-closing]');
			if (closing) closing.addEventListener('close', onclose, { once: true });
			else put(next);
		});
		return () => {
			current = false;
			closing?.removeEventListener('close', onclose);
		};
	});

	const motion = () => ({
		y: 8,
		duration: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : duration.enter,
		easing: cubicOut
	});
</script>

<div
	class="dcg-toast-region"
	role="status"
	aria-live="polite"
	popover="manual"
	{@attach track}
	{@attach toTopLayer}
>
	{#if shown.message && !isError}
		<div class="dcg-toast" transition:fly={motion()}>{shown.message}</div>
	{/if}
</div>

<div class="dcg-toast-region" role="alert" popover="manual" {@attach track} {@attach toTopLayer}>
	{#if shown.message && isError}
		<div class="dcg-toast dcg-toast--error" transition:fly={motion()}>
			<span class="dcg-toast__text">{shown.message}</span>
			<button
				type="button"
				class="dcg-toast__dismiss"
				data-dc-focus
				aria-label={dismissLabel}
				onclick={ondismiss}
			>
				<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
					<path d="M18 6 6 18M6 6l12 12" />
				</svg>
			</button>
		</div>
	{/if}
</div>

<style>
	/* The browser's popover box taken away: the region is only a place for the toast */
	.dcg-toast-region {
		position: fixed;
		inset: auto auto auto 50%;
		margin: 0;
		padding: 0;
		overflow: visible;
		background: transparent;
		border: 0;
		color: inherit;
		bottom: calc(var(--dc-space-xl) + env(safe-area-inset-bottom, 0px));
		z-index: var(--dcg-z-toast);
		transform: translateX(-50%);
		width: max-content;
		max-width: calc(100vw - 2 * var(--dc-space-md));
		pointer-events: none;
	}

	.dcg-toast {
		padding: var(--dcg-toast-padding-block) var(--dc-space-lg);
		background: var(--dcg-toast-surface);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-toast-border);
		border-radius: 4px;
		box-shadow: var(--dcg-toast-shadow);
		font: var(--dc-type-small);
		color: var(--dc-text-body);
		text-align: center;
		text-wrap: pretty;
	}

	/* An error: the danger edge, the text left-aligned beside its dismiss button */
	.dcg-toast--error {
		display: flex;
		align-items: center;
		gap: var(--dc-space-sm);
		padding-right: var(--dc-space-xs);
		border-color: var(--dc-danger);
		text-align: left;
		pointer-events: auto;
	}

	.dcg-toast__text {
		flex: 1 1 auto;
		min-width: 0;
	}

	.dcg-toast__dismiss {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--dc-target-min);
		height: var(--dc-target-min);
		/* Room for the focus marks (focus.css) inside the toast's border */
		margin-inline-end: var(--dc-focus-room);
		padding: 0;
		background: none;
		border: none;
		border-radius: 4px;
		color: var(--dc-text-body);
		cursor: pointer;
	}

	/* The cross grows with the text, as its 2.75rem target does (18px at the default size) */
	.dcg-toast__dismiss svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}

	.dcg-toast__dismiss:hover {
		color: var(--dc-text-strong);
	}
</style>
