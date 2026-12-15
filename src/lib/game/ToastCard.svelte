<!--
@component
One toast: what Toast and ToastRegion put in their live regions. Internal: not exported.

A status is a plain line. A warning and an error add a mark (a triangle, an octagon) in their
colour and a hidden word ("Warning:", "Error:"), so the tone shows by more than colour, in
forced colours too, and a screen reader hears it. A dismissable toast has a 44px dismiss button
at its end. Where the toasts' column is narrow for its text (large text on a phone), the mark
and the button share the first row and the text takes the whole width below them, so no word
breaks in the middle.
-->
<script lang="ts" module>
	export type ToastTone = 'status' | 'warning' | 'error';

	export interface ToastCardProps {
		message: string;
		tone: ToastTone;
		/** Draws the dismiss button */
		dismissable: boolean;
		ondismiss?: () => void;
		dismissLabel: string;
		/** The hidden word before a warning's or an error's text */
		toneLabel: string;
		/** Data for the host's focus handling */
		id?: number;
	}
</script>

<script lang="ts">
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import '../core/focus.css';
	import { duration } from '../motion.js';

	let { message, tone, dismissable, ondismiss, dismissLabel, toneLabel, id }: ToastCardProps =
		$props();

	const motion = () => ({
		y: 8,
		duration: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : duration.enter,
		easing: cubicOut
	});
</script>

<div
	class="dcg-toast dcg-toast--{tone}"
	class:dcg-toast--dismissable={dismissable}
	data-dcg-toast-id={id}
	transition:fly={motion()}
>
	{#if tone !== 'status'}
		<svg class="dcg-toast__mark" viewBox="0 0 24 24" aria-hidden="true">
			{#if tone === 'warning'}
				<path d="M12 3 22.5 20.5h-21Z M12 9.5v5 M12 17.5h.01" />
			{:else}
				<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8Z M12 7v6.5 M12 16.5h.01" />
			{/if}
		</svg>
	{/if}
	<span class="dcg-toast__text">
		{#if tone !== 'status'}<span class="dcg-toast__tone">{`${toneLabel}: `}</span>{/if}{message}
	</span>
	{#if dismissable}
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
	{/if}
</div>

<style>
	.dcg-toast {
		padding: var(--dcg-toast-padding-block) var(--dc-space-lg);
		background: var(--dcg-toast-surface);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-toast-border);
		border-radius: var(--dcg-radius);
		box-shadow: var(--dcg-toast-shadow);
		font: var(--dc-type-small);
		color: var(--dc-text-body);
		text-align: center;
		text-wrap: pretty;
	}

	/* Inside a theme the toast's surface and edge come from game/theme.css (--dcg-toast-surface,
	   --dcg-toast-border), read where the theme stands */

	.dcg-toast--warning {
		border-color: var(--dc-warning);
	}

	.dcg-toast--error {
		border-color: var(--dc-danger);
	}

	/* A toast with a mark or a dismiss button: the mark, the text left-aligned, the button */
	.dcg-toast--warning,
	.dcg-toast--error,
	.dcg-toast--dismissable {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: 'mark text dismiss';
		align-items: center;
		column-gap: var(--dc-space-sm);
		text-align: left;
	}

	.dcg-toast--dismissable {
		padding-right: var(--dc-space-xs);
		pointer-events: auto;
	}

	.dcg-toast__mark {
		grid-area: mark;
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dcg-toast--warning .dcg-toast__mark {
		color: var(--dc-warning);
	}

	.dcg-toast--error .dcg-toast__mark {
		color: var(--dc-danger);
	}

	.dcg-toast__text {
		grid-area: text;
		min-width: 0;
		/* Only a string with no break in it (a link a player copies) breaks between letters */
		overflow-wrap: break-word;
	}

	/* The tone's word: heard, not seen (the mark shows it) */
	.dcg-toast__tone {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.dcg-toast__dismiss {
		grid-area: dismiss;
		display: grid;
		place-items: center;
		width: var(--dc-target-min);
		height: var(--dc-target-min);
		/* Room for the focus marks (focus.css) inside the toast's border */
		margin-inline-end: var(--dc-focus-room);
		padding: 0;
		background: none;
		border: none;
		border-radius: var(--dcg-radius);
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

	/* A narrow column for the text size (large text on a phone): the mark and the button share the
	   first row, and the text takes the toast's whole width below them. Never at the default size
	   on a 320px screen */
	@container dcg-toasts (width < 15rem) {
		.dcg-toast--warning,
		.dcg-toast--error,
		.dcg-toast--dismissable {
			grid-template-columns: auto minmax(0, 1fr) auto;
			grid-template-areas:
				'mark . dismiss'
				'text text text';
			padding-left: var(--dc-space-sm);
		}

		.dcg-toast__text {
			padding-right: var(--dc-space-xs);
		}

		/* A status toast has no mark, so its first row would hold the button alone: the message
		   starts beside the button, which stays at the top */
		.dcg-toast--status.dcg-toast--dismissable {
			grid-template-areas: 'text text dismiss';
			align-items: start;
		}

		.dcg-toast--status .dcg-toast__text {
			/* level with the cross, which is centred in its target */
			padding-block: calc((var(--dc-target-min) - 1lh) / 2);
		}
	}

	/* Forced colours: the fill and the shadow are gone, so the toast draws its own edge; the mark's
	   shape still tells the tone */
	@media (forced-colors: active) {
		.dcg-toast {
			border: var(--dcg-toast-forced-border);
		}

		/* An SVG keeps its own colour there: the mark takes the system text colour */
		.dcg-toast--warning .dcg-toast__mark,
		.dcg-toast--error .dcg-toast__mark {
			color: inherit;
		}
	}
</style>
