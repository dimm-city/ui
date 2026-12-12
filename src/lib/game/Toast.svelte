<!--
@component
Toast: one short line over the page, at the bottom centre. From the Solo RPG's home Toast.

Both live regions stay mounted, so a screen reader hears each new message:
- a status ("Save deleted") is polite; the caller clears it after a few seconds;
- an error is an alert, can be dismissed, and the caller keeps it at least 10 seconds.

An empty `message` hides it. The caller owns the timer.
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
	import { cubicOut } from 'svelte/easing';
	import { duration } from '../motion.js';

	let {
		message = '',
		tone = 'status',
		ondismiss = () => {},
		dismissLabel = 'Dismiss'
	}: ToastProps = $props();

	const isError = $derived(tone === 'error');

	const motion = () => ({
		y: 8,
		duration: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : duration.enter,
		easing: cubicOut
	});
</script>

<div class="dcg-toast-region" role="status" aria-live="polite">
	{#if message && !isError}
		<div class="dcg-toast" transition:fly={motion()}>{message}</div>
	{/if}
</div>

<div class="dcg-toast-region" role="alert">
	{#if message && isError}
		<div class="dcg-toast dcg-toast--error" transition:fly={motion()}>
			<span class="dcg-toast__text">{message}</span>
			<button
				type="button"
				class="dcg-toast__dismiss"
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
	.dcg-toast-region {
		position: fixed;
		left: 50%;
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
		border-width: 1px;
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
		padding: 0;
		background: none;
		border: none;
		border-radius: 4px;
		color: var(--dc-text-body);
		cursor: pointer;
	}

	.dcg-toast__dismiss svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}

	.dcg-toast__dismiss:hover {
		color: var(--dc-text-strong);
	}

	.dcg-toast__dismiss:focus-visible {
		outline: 3px solid var(--dc-focus);
		outline-offset: -3px;
	}
</style>
