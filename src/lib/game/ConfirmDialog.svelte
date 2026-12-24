<!--
@component
ConfirmDialog: a yes-or-no question on the compact Dialog, with the same entrance, frame, close
button and focus handling. From the Solo RPG's ConfirmModal.

Cancel is the quiet outline Button, with the back mark (it returns to where the visitor was), and
takes the focus when the question opens (the safe answer, as the WAI-ARIA dialog pattern asks); the
confirming answer carries the emphasis: the primary Button, in the danger colour when it destroys
something. A question with two ways to say yes ("Save and end", "End without saving") gives the
other one as `alternateLabel` and `onalternate` (both or neither): a secondary Button between Cancel and the
confirming answer. Escape, the close button and the scrim cancel.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	interface ConfirmDialogCommon {
		/** Whether it is open. Bindable */
		open?: boolean;
		/** The question's heading */
		title: string;
		/** The question; line breaks are kept. Optional when `children` carry the subject */
		message?: string;
		/** The confirming answer */
		confirmLabel?: string;
		/** The safe answer; empty leaves only the confirming one */
		cancelLabel?: string;
		/** Whether confirming destroys something: the answer is then in the danger colour */
		destructive?: boolean;
		/** Called on the confirming answer */
		onconfirm: () => void;
		/** Called on Cancel, the close button, Escape or the scrim */
		oncancel: () => void;
		/** The close button's accessible name */
		closeButtonLabel?: string;
		/** Shown above the message: what the answer acts on (a card, a save) */
		children?: Snippet;
	}

	/** No second way to say yes */
	interface ConfirmDialogSingle extends ConfirmDialogCommon {
		alternateLabel?: never;
		onalternate?: never;
	}

	/** A second way to say yes: its label and what it does, both or neither */
	interface ConfirmDialogDouble extends ConfirmDialogCommon {
		/** Drawn between Cancel and the confirming answer */
		alternateLabel: string;
		/** Called on the second way to say yes */
		onalternate: () => void;
	}

	export type ConfirmDialogProps = ConfirmDialogSingle | ConfirmDialogDouble;
</script>

<script lang="ts">
	import { on } from 'svelte/events';
	import Button from '../components/Button.svelte';
	import Dialog from './Dialog.svelte';

	let {
		open = $bindable(false),
		title,
		message = '',
		confirmLabel = 'Confirm',
		cancelLabel = 'Cancel',
		destructive = true,
		onconfirm,
		alternateLabel,
		onalternate,
		oncancel,
		closeButtonLabel = 'Close',
		children
	}: ConfirmDialogProps = $props();

	const uid = $props.id();
	const messageId = `dcg-confirm-${uid}`;
	const cancel = (node: HTMLElement) => on(node, 'click', () => oncancel());
	const confirm = (node: HTMLElement) => on(node, 'click', () => onconfirm());
	const alternate = (node: HTMLElement) => on(node, 'click', () => onalternate?.());
</script>

<Dialog
	bind:open
	{title}
	onclose={oncancel}
	size="compact"
	{closeButtonLabel}
	describedby={message ? messageId : undefined}
>
	{@render children?.()}
	{#if message}
		<p class="dcg-confirm__message" id={messageId}>{message}</p>
	{/if}

	{#snippet footer()}
		{#if cancelLabel}
			<Button variant="outline" back data-dcg-autofocus="" {@attach cancel}>{cancelLabel}</Button>
		{/if}
		{#if alternateLabel && onalternate}
			<Button variant="secondary" {@attach alternate}>{alternateLabel}</Button>
		{/if}
		{#if destructive}
			<!-- The danger look is the Button's; the game's two hooks reach it here, and where a game
			     sets neither the Button reads the danger colour where it stands -->
			<Button
				tone="danger"
				--dc-button-danger-fill="var(--dcg-button-danger-fill)"
				--dc-button-danger-plate="var(--dcg-button-danger-plate)"
				{@attach confirm}
			>
				{confirmLabel}
			</Button>
		{:else}
			<Button {@attach confirm}>{confirmLabel}</Button>
		{/if}
	{/snippet}
</Dialog>

<style>
	.dcg-confirm__message {
		margin: 0;
		white-space: pre-line;
		font: var(--dc-type-body);
		color: var(--dc-text-body);
	}

	/* Under the caller's content (children) */
	.dcg-confirm__message:not(:first-child) {
		margin-top: var(--dc-space-md);
	}
</style>
