<!--
@component
One toast: what Toast and ToastRegion put in their live regions. Internal: not exported.

A status is a plain line. A warning and an error add a mark (a triangle, an octagon) in their
colour and a hidden word ("Warning:", "Error:"), so the tone shows by more than colour, in
forced colours too, and a screen reader hears it. A dismissable toast has a 44px dismiss button
at its end; a toast with an action has the action's outline Button before it. A toast stands
over the app: a press on its words or its box reaches what is under it, and only its buttons take
presses. Where the toasts' column is narrow for its text (large text on a phone), the mark
and the button share the first row and the text takes the whole width below them, so no word
breaks in the middle, and the action takes a row of its own under the text.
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
		/** A button that answers the toast: its label, and what pressing it does */
		action?: { label: string; onaction: () => void };
		/** Data for the host's focus handling */
		id?: number;
	}
</script>

<script lang="ts">
	import { OctagonAlert, TriangleAlert, X } from '../icons/index.js';
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import '../core/focus.css';
	import { on } from 'svelte/events';
	import { duration } from '../motion.js';
	import Button from '../components/Button.svelte';

	let {
		message,
		tone,
		dismissable,
		ondismiss,
		dismissLabel,
		toneLabel,
		action,
		id
	}: ToastCardProps = $props();

	const motion = () => ({
		y: 8,
		duration: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : duration.enter,
		easing: cubicOut
	});
</script>

<div
	class="dcg-toast dcg-toast--{tone}"
	class:dcg-toast--dismissable={dismissable}
	class:dcg-toast--action={action}
	data-dcg-toast-id={id}
	transition:fly={motion()}
>
	{#if tone !== 'status'}
		{@const Mark = tone === 'warning' ? TriangleAlert : OctagonAlert}
		<Mark class="dcg-toast__mark" />
	{/if}
	<span class="dcg-toast__text">
		{#if tone !== 'status'}<span class="dcg-toast__tone">{`${toneLabel}: `}</span>{/if}{message}
	</span>
	{#if action}
		<span class="dcg-toast__action">
			<Button variant="outline" {@attach (node) => on(node, 'click', action.onaction)}>
				{action.label}
			</Button>
		</span>
	{/if}
	{#if dismissable}
		<button
			type="button"
			class="dcg-toast__dismiss"
			data-dc-focus
			aria-label={dismissLabel}
			onclick={ondismiss}
		>
			<X />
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
	}

	/* The toast lets presses through to the app under it (a board, a map); its buttons take theirs */
	.dcg-toast__dismiss,
	.dcg-toast__action {
		pointer-events: auto;
	}

	/* The action stands under the text, so the text keeps its width */
	.dcg-toast--action {
		grid-template-areas:
			'mark text dismiss'
			'. action .';
	}

	.dcg-toast__action {
		grid-area: action;
		/* Room for the Button's focus marks inside the toast's border */
		padding-block: var(--dc-focus-room);
	}

	.dcg-toast > :global(.dcg-toast__mark) {
		grid-area: mark;
		width: 1.125rem;
		height: 1.125rem;
	}

	.dcg-toast--warning > :global(.dcg-toast__mark) {
		color: var(--dc-warning);
	}

	.dcg-toast--error > :global(.dcg-toast__mark) {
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
	.dcg-toast__dismiss > :global(svg) {
		width: 1.125rem;
		height: 1.125rem;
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

		/* The action: a row of its own under the text, as wide as the toast, its words closer
		   together so none breaks */
		.dcg-toast--action {
			grid-template-areas:
				'mark . dismiss'
				'text text text'
				'action action action';
		}

		.dcg-toast__action {
			--dc-button-min-width: 100%;
			--dc-button-padding-inline: var(--dc-space-sm);
			--dc-button-tracking: 0.04em;
		}

		/* A status toast has no mark, so its first row would hold the button alone: the message
		   starts beside the button, which stays at the top */
		.dcg-toast--status.dcg-toast--dismissable {
			grid-template-areas: 'text text dismiss';
			align-items: start;
		}

		.dcg-toast--status.dcg-toast--action {
			grid-template-areas:
				'text text dismiss'
				'action action action';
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
		.dcg-toast--warning > :global(.dcg-toast__mark),
		.dcg-toast--error > :global(.dcg-toast__mark) {
			color: inherit;
		}
	}
</style>
