<!--
@component
Overlay: a full-screen layer over a dark scrim, for a game's big panels (a card, a journal, an
ending). From the Solo RPG's OverlayModal.

Not a native modal dialog: it stays in the page's stacking order, so a game can open one layer
under another on purpose (game over at 4900 under a card at 5000). The layer moves to `<body>`,
so no transformed ancestor can shrink it. It is a dialog to assistive technology; focus moves
in (to a `[data-autofocus]` element if there is one), Tab stays inside, and focus returns when
it closes, unless the next layer already has it.

The panel is the caller's: Overlay only centres it. An ending (`tone` 'victory' or 'loss')
tints the scrim and shows it at once, so one ending layer cuts to the next without black.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface OverlayProps {
		/** Whether it shows */
		open?: boolean;
		/** Its place in the page's stacking order */
		zIndex?: number;
		/** Its accessible name */
		label?: string;
		/** An ending tints the scrim */
		tone?: 'default' | 'victory' | 'loss';
		/** The panel */
		children: Snippet;
	}
</script>

<script lang="ts">
	import { fade, fly, scale } from 'svelte/transition';
	import { cubicIn, quintOut } from 'svelte/easing';
	import type { Attachment } from 'svelte/attachments';
	import { ms } from '../internal/motion.js';

	let {
		open = true,
		zIndex = 5000,
		label = 'Dialog',
		tone = 'default',
		children
	}: OverlayProps = $props();

	const isEnding = $derived(tone === 'victory' || tone === 'loss');

	// Another layer still fading out underneath already covers the page, so this one need not
	// fade in over a glimpse of it
	const startsCovered = typeof document !== 'undefined' && !!document.querySelector('.dcg-overlay');

	/** Move the layer to <body>, so fixed positioning is the viewport's */
	const portal: Attachment<HTMLElement> = (node) => {
		document.body.appendChild(node);
		return () => node.remove();
	};

	const FOCUSABLE =
		'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

	/** Move focus in, keep Tab inside, and give focus back on close if it is still ours */
	const focusTrap: Attachment<HTMLElement> = (node) => {
		const previous = document.activeElement;
		const tabbables = () =>
			[...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent);
		(node.querySelector<HTMLElement>('[data-autofocus]') ?? node).focus({ preventScroll: true });

		function onkeydown(event: KeyboardEvent) {
			if (event.key !== 'Tab') return;
			const items = tabbables();
			if (items.length === 0) {
				event.preventDefault();
				node.focus();
				return;
			}
			const first = items[0];
			const last = items[items.length - 1];
			const active = document.activeElement;
			if (event.shiftKey && (active === first || active === node)) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && active === last) {
				event.preventDefault();
				first.focus();
			} else if (!node.contains(active)) {
				event.preventDefault();
				first.focus();
			}
		}
		node.addEventListener('keydown', onkeydown);
		return () => {
			node.removeEventListener('keydown', onkeydown);
			const active = document.activeElement;
			const ours = !active || active === document.body || node.contains(active);
			if (ours && previous instanceof HTMLElement && document.contains(previous)) {
				previous.focus({ preventScroll: true });
			}
		};
	};

	const scrimIn = () => ({ duration: isEnding || startsCovered ? 0 : ms('overlay') });
	const scrimOut = () => ({ duration: ms('enter') });
	// The scale's curves: quint out as it rises into place, ease in as it shrinks away
	const stageIn = () => ({ y: 16, duration: ms('overlay'), easing: quintOut });
	const stageOut = () => ({ start: 0.96, duration: ms('enter'), easing: cubicIn });

	/** A layer on its way out takes no input meant for the screen under it */
	function release(event: Event) {
		const layer = (event.currentTarget as HTMLElement).closest<HTMLElement>('.dcg-overlay');
		if (!layer) return;
		layer.inert = true;
		layer.style.pointerEvents = 'none';
		layer
			.querySelector<HTMLElement>('.dcg-overlay__scrim')
			?.style.setProperty('pointer-events', 'none');
	}
</script>

{#if open}
	<div
		class="dcg-overlay"
		style:z-index={zIndex}
		role="dialog"
		aria-modal="true"
		aria-label={label}
		tabindex="-1"
		{@attach portal}
		{@attach focusTrap}
	>
		<div
			class="dcg-overlay__scrim"
			class:dcg-overlay__scrim--victory={tone === 'victory'}
			class:dcg-overlay__scrim--loss={tone === 'loss'}
			aria-hidden="true"
			in:fade|global={scrimIn()}
			out:fade|global={scrimOut()}
		></div>
		<div
			class="dcg-overlay__stage"
			in:fly|global={stageIn()}
			out:scale|global={stageOut()}
			onoutrostart={release}
		>
			{@render children()}
		</div>
	</div>
{/if}

<style>
	.dcg-overlay {
		position: fixed;
		inset: 0;
		width: 100vw;
		height: 100dvh;
		display: grid;
		/* One viewport-sized track: the panel can never outgrow the screen */
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		place-items: center;
		overflow: hidden;
		outline: none;
		overscroll-behavior: contain;
	}

	/* A static gradient; it takes every pointer event, so the page under it is out of reach */
	.dcg-overlay__scrim {
		position: absolute;
		inset: 0;
		pointer-events: auto;
		cursor: default;
		background: var(--dcg-overlay-scrim);
	}

	.dcg-overlay__scrim--loss {
		background: var(--dcg-overlay-scrim-loss);
	}

	.dcg-overlay__scrim--victory {
		background: var(--dcg-overlay-scrim-victory);
	}

	.dcg-overlay__stage {
		position: relative;
		box-sizing: border-box;
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
			env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
		/* The stage is empty space; only the panel takes pointer events */
		pointer-events: none;
	}

	.dcg-overlay__stage > :global(*) {
		pointer-events: auto;
	}
</style>
