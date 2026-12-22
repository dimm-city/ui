<!--
@component
ToastRegion: shows a ToastQueue's toasts, several at once, stacked at the bottom (or top) centre.

- At most `max` are on screen, oldest first; the rest wait in order and come in as the shown ones
  leave.
- Each one's timer starts when it is shown (its tone's default, or the `timeout` it was pushed
  with; 0 keeps it). Every timer stops while the pointer is over a toast's button or focus is in
  a toast, and goes on from where it stopped.
- A toast lets presses through: its words and its box are no target, so a press there reaches the
  app under it (a board); only its buttons take presses.
- Every toast has a dismiss button, and one pushed with an `action` has the action's button
  before it: pressing it calls the action, then dismisses the toast. A toast never takes focus.
  When a button that has focus removes its toast, focus goes to the next toast's first button,
  or back to where it was before it came into the toasts.
- Two live regions stay mounted, and each announces a toast once, when it is shown: a status and
  a warning politely, an error at once (an alert). In the stack, errors come after the others.
- The stack is a manual popover in the top layer, so a toast shown while a Dialog is open is
  drawn above it, as Toast is. A toast that arrives while a Dialog fades out is shown once it
  has closed, so it is heard.
- Under reduced motion the toasts come and go without moving.
-->
<script lang="ts" module>
	import type { ToastQueue } from './toasts.svelte.js';

	export interface ToastRegionProps {
		/** The queue to show; the app pushes to it */
		toasts: ToastQueue;
		/** The most toasts on screen at once */
		max?: number;
		/** The screen edge the stack stands at, `--dcg-toast-inset` from it */
		placement?: 'bottom' | 'top';
		/** The dismiss buttons' accessible name */
		dismissLabel?: string;
		/** The word a screen reader hears before a warning */
		warningLabel?: string;
		/** The word a screen reader hears before an error */
		errorLabel?: string;
	}
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import { on } from 'svelte/events';
	import { SvelteSet } from 'svelte/reactivity';
	import type { Attachment } from 'svelte/attachments';
	import ToastCard from './ToastCard.svelte';
	import type { ToastItem } from './toasts.svelte.js';

	let {
		toasts,
		max = 3,
		placement = 'bottom',
		dismissLabel = 'Dismiss',
		warningLabel = 'Warning',
		errorLabel = 'Error'
	}: ToastRegionProps = $props();

	let stack: HTMLElement | undefined = $state();

	// The toasts let onto the screen. One that arrives while a Dialog fades out waits for it.
	const released = new SvelteSet<number>();
	const shown = $derived(toasts.items.slice(0, max).filter((item) => released.has(item.id)));
	const polite = $derived(shown.filter((item) => item.tone !== 'error'));
	const errors = $derived(shown.filter((item) => item.tone === 'error'));

	/** Raise the stack above any layer opened since (a Dialog), unless focus is in it */
	function raise() {
		if (!stack || typeof stack.showPopover !== 'function' || !stack.matches(':popover-open'))
			return;
		if (stack.contains(document.activeElement)) return;
		stack.hidePopover();
		stack.showPopover();
	}

	// While a modal Dialog is open, the page behind it is inert and a screen reader does not hear
	// its live regions; a toast that arrives while one is fading out waits until it has closed.
	// The check waits one microtask: a caller that closes its Dialog and pushes in one go runs
	// before the Dialog has marked itself as closing.
	$effect(() => {
		const waiting = toasts.items.slice(0, max).filter((item) => !released.has(item.id));
		if (!waiting.length) return;
		let current = true;
		let closing: Element | null = null;
		const release = () => {
			raise();
			for (const item of waiting) {
				released.add(item.id);
				start(item);
			}
		};
		queueMicrotask(() => {
			if (!current) return;
			closing = document.querySelector('dialog[data-dcg-closing]');
			if (closing) closing.addEventListener('close', release, { once: true });
			else release();
		});
		return () => {
			current = false;
			closing?.removeEventListener('close', release);
		};
	});

	// A toast that left the queue (its timer, its button, or the app) gives up its timer
	$effect(() => {
		const ids = new Set(toasts.items.map((item) => item.id));
		for (const id of released) {
			if (ids.has(id)) continue;
			released.delete(id);
			stop(id);
		}
	});

	// Timers: each runs from when its toast is shown, and all stop while one is hovered or focused
	type Timer = { remaining: number; started: number; handle?: ReturnType<typeof setTimeout> };
	// Bookkeeping only: nothing on screen reads the timers
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const timers = new Map<number, Timer>();
	let hovered = false;
	let focused = false;

	function run(id: number, timer: Timer) {
		timer.started = Date.now();
		timer.handle = setTimeout(() => {
			timers.delete(id);
			toasts.dismiss(id);
		}, timer.remaining);
	}

	function start(item: ToastItem) {
		if (item.timeout <= 0) return;
		const timer: Timer = { remaining: item.timeout, started: 0 };
		timers.set(item.id, timer);
		if (!hovered && !focused) run(item.id, timer);
	}

	function stop(id: number) {
		clearTimeout(timers.get(id)?.handle);
		timers.delete(id);
	}

	function hold() {
		const paused = hovered || focused;
		for (const [id, timer] of timers) {
			if (paused && timer.handle !== undefined) {
				clearTimeout(timer.handle);
				timer.handle = undefined;
				timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.started));
			} else if (!paused && timer.handle === undefined) {
				run(id, timer);
			}
		}
	}

	$effect(() => () => {
		for (const timer of timers.values()) clearTimeout(timer.handle);
	});

	/** Show the stack as a popover, in the top layer, once it is in the page; and follow the
	 * pointer: over a toast's button (the one part of a toast it can be over), or not (a toast
	 * removed under it sends no pointerout) */
	const toTopLayer: Attachment<HTMLElement> = (node) => {
		const offOver = on(document, 'pointerover', (event) => {
			const over = node.contains(event.target as Node);
			if (over !== hovered) {
				hovered = over;
				hold();
			}
		});
		const offOut = on(document, 'pointerout', (event) => {
			if (event.relatedTarget || !hovered) return;
			hovered = false;
			hold();
		});
		if (typeof node.showPopover === 'function') node.showPopover();
		return () => {
			offOver();
			offOut();
			if (typeof node.hidePopover === 'function' && node.matches(':popover-open'))
				node.hidePopover();
		};
	};

	// Where focus was before it came into the toasts, to send it back when the last one goes
	let returnTo: HTMLElement | null = null;

	function onfocusin(event: FocusEvent) {
		// From nowhere (a toast removed under the focus) keeps what was there before
		const from = event.relatedTarget as HTMLElement | null;
		if (from && !stack?.contains(from)) returnTo = from;
		if (!focused) {
			focused = true;
			hold();
		}
	}

	function onfocusout(event: FocusEvent) {
		const to = event.relatedTarget as Node | null;
		if (stack?.contains(to)) return;
		if (to) returnTo = null;
		focused = false;
		hold();
	}

	async function dismiss(id: number) {
		const hadFocus = !!stack?.contains(document.activeElement);
		const index = shown.findIndex((item) => item.id === id);
		toasts.dismiss(id);
		if (!hadFocus) return;
		await tick();
		const next = shown[index] ?? shown[index - 1];
		const button = next
			? stack?.querySelector<HTMLElement>(`[data-dcg-toast-id="${next.id}"] button`)
			: null;
		if (button) {
			button.focus();
			return;
		}
		focused = false;
		hold();
		if (returnTo?.isConnected) returnTo.focus();
		else (document.activeElement as HTMLElement | null)?.blur();
	}

	/** A toast's action: the app's answer, then the toast goes as its dismiss button sends it */
	const answer = ({ id, action }: ToastItem) =>
		action && {
			label: action.label,
			onaction: () => {
				action.onaction();
				dismiss(id);
			}
		};
</script>

<div
	class="dcg-toasts dcg-toasts--{placement}"
	popover="manual"
	bind:this={stack}
	{onfocusin}
	{onfocusout}
	{@attach toTopLayer}
>
	<div class="dcg-toasts__list" role="status" aria-live="polite" aria-atomic="false">
		{#each polite as item (item.id)}
			<ToastCard
				id={item.id}
				message={item.message}
				tone={item.tone}
				dismissable
				action={answer(item)}
				ondismiss={() => dismiss(item.id)}
				{dismissLabel}
				toneLabel={warningLabel}
			/>
		{/each}
	</div>
	<div
		class="dcg-toasts__list"
		class:dcg-toasts__list--after={polite.length > 0 && errors.length > 0}
		role="alert"
		aria-atomic="false"
	>
		{#each errors as item (item.id)}
			<ToastCard
				id={item.id}
				message={item.message}
				tone="error"
				dismissable
				action={answer(item)}
				ondismiss={() => dismiss(item.id)}
				{dismissLabel}
				toneLabel={errorLabel}
			/>
		{/each}
	</div>
</div>

<style>
	/* The browser's popover box taken away: the stack is only a place for the toasts, centred
	   across the screen (the container the toasts' own layout reads). Its padding is the room
	   their shadows take; a stack taller than the screen (large text on a small phone) scrolls
	   instead of running off it */
	.dcg-toasts {
		position: fixed;
		inset: auto 0;
		box-sizing: border-box;
		width: auto;
		max-height: 100dvh;
		margin: 0;
		padding: var(--dc-space-md);
		overflow-y: auto;
		overscroll-behavior: contain;
		background: transparent;
		border: 0;
		color: inherit;
		z-index: var(--dcg-z-toast);
		container: dcg-toasts / inline-size;
		pointer-events: none;
	}

	.dcg-toasts--bottom {
		bottom: 0;
		padding-bottom: calc(var(--dcg-toast-inset) + env(safe-area-inset-bottom, 0px));
	}

	.dcg-toasts--top {
		top: 0;
		padding-top: calc(var(--dcg-toast-inset) + env(safe-area-inset-top, 0px));
	}

	.dcg-toasts__list {
		display: grid;
		justify-items: center;
		gap: var(--dc-space-sm);
	}

	/* A long line wraps at about 60 characters, not across a wide screen */
	.dcg-toasts__list > :global(.dcg-toast) {
		max-width: min(100%, 30rem);
	}

	.dcg-toasts__list--after {
		margin-top: var(--dc-space-sm);
	}
</style>
