<!--
@component
Toast: one short line over the page, at the bottom centre. From the Solo RPG's home Toast. For
several at once, use ToastRegion with a ToastQueue.

Both live regions stay mounted, so a screen reader hears each new message:
- a status ("Save deleted") is polite; the caller clears it after a few seconds;
- a warning ("Connection lost. Reconnecting…") is polite too, has the warning mark and can be
  dismissed;
- an error is an alert, has the error mark, can be dismissed, and the caller keeps it at least
  10 seconds.

An empty `message` hides it. The caller owns the timer. A press on its words reaches what is
under it; only its dismiss button takes presses.

Both regions are manual popovers, shown when it mounts, so they sit in the top layer: a toast
shown while a Dialog is open is drawn above it. Each new message raises them above anything
opened since. While a modal Dialog is open the page behind it is inert, the toast included: it
is drawn, but a screen reader does not hear it and its dismiss button cannot be reached until
the Dialog closes. A message that arrives while a Dialog is fading out waits until it has
closed, so it is heard.
-->
<script lang="ts" module>
	import type { ToastTone } from './ToastCard.svelte';
	export type { ToastTone };

	export interface ToastProps {
		/** The line to show; empty hides the toast */
		message?: string;
		/** A warning is announced politely and has a dismiss button; an error is announced at once
		 * and has one too */
		tone?: ToastTone;
		/** Called by the dismiss button of a warning or an error */
		ondismiss?: () => void;
		/** The dismiss button's accessible name */
		dismissLabel?: string;
		/** The word a screen reader hears before a warning */
		warningLabel?: string;
		/** The word a screen reader hears before an error */
		errorLabel?: string;
	}
</script>

<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import ToastCard from './ToastCard.svelte';

	let {
		message = '',
		tone = 'status',
		ondismiss = () => {},
		dismissLabel = 'Dismiss',
		warningLabel = 'Warning',
		errorLabel = 'Error'
	}: ToastProps = $props();

	// What is on screen: the props, except while a Dialog is fading out (below)
	let shown = $state({ message: '', tone: 'status' as ToastTone });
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
	function put(next: { message: string; tone: ToastTone }) {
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
		<ToastCard
			message={shown.message}
			tone={shown.tone}
			dismissable={shown.tone === 'warning'}
			{ondismiss}
			{dismissLabel}
			toneLabel={warningLabel}
		/>
	{/if}
</div>

<div class="dcg-toast-region" role="alert" popover="manual" {@attach track} {@attach toTopLayer}>
	{#if shown.message && isError}
		<ToastCard
			message={shown.message}
			tone="error"
			dismissable
			{ondismiss}
			{dismissLabel}
			toneLabel={errorLabel}
		/>
	{/if}
</div>

<style>
	/* The browser's popover box taken away: the region is only a place for the toast, centred in
	   a column as wide as the screen allows (the container the toast's own layout reads) */
	.dcg-toast-region {
		position: fixed;
		inset: auto auto auto 50%;
		margin: 0;
		padding: 0;
		overflow: visible;
		background: transparent;
		border: 0;
		color: inherit;
		bottom: calc(var(--dcg-toast-inset) + env(safe-area-inset-bottom, 0px));
		z-index: var(--dcg-z-toast);
		transform: translateX(-50%);
		display: grid;
		justify-items: center;
		width: calc(100vw - 2 * var(--dc-space-md));
		container: dcg-toasts / inline-size;
		pointer-events: none;
	}
</style>
