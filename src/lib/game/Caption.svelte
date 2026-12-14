<!--
@component
Caption: a short note docked above the thing it explains, in the readout's frame (chamfered
corners, a thin gradient border). From the Solo RPG's RuleCaption.

Place it inside a positioned element: it stands 12px above that element, centred on it, never
wider than `--dcg-caption-max-width`, and its arrival moves nothing. A click or Escape dismisses
it (`ondismiss`). It is not a live region: the caller announces the text where it announces the
rest. To replay its fade for a new caption, wrap it in `{#key id}`.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface CaptionProps {
		/** Whether it shows */
		open?: boolean;
		/** The note */
		children: Snippet;
		/** Called on a click or Escape */
		ondismiss?: () => void;
		/** The word before the note */
		label?: string;
	}
</script>

<script lang="ts">
	import { fade } from 'svelte/transition';
	import { ms } from '../internal/motion.js';

	let { open = true, children, ondismiss, label = 'Rule' }: CaptionProps = $props();

	function onkeydown(event: KeyboardEvent) {
		if (open && event.key === 'Escape') ondismiss?.();
	}
</script>

<svelte:window {onkeydown} />

{#if open}
	<!-- A click anywhere on it dismisses it; keyboard users have Escape -->
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="dcg-caption"
		transition:fade={{ duration: ms('enter') }}
		onclick={(event) => {
			event.stopPropagation();
			ondismiss?.();
		}}
	>
		<span class="dcg-caption__frame" data-augmented-ui="tl-clip br-clip border" aria-hidden="true"
		></span>
		<span class="dcg-caption__label">{label}</span>
		<span class="dcg-caption__text">{@render children()}</span>
	</div>
{/if}

<style>
	.dcg-caption {
		position: absolute;
		bottom: calc(100% + var(--dcg-caption-offset));
		left: 0;
		right: 0;
		z-index: var(--dcg-z-caption);
		isolation: isolate;
		box-sizing: border-box;
		width: min(100%, var(--dcg-caption-max-width));
		margin-inline: auto;
		display: flex;
		align-items: baseline;
		gap: var(--dcg-caption-gap);
		padding: var(--dc-space-sm) var(--dcg-caption-padding-inline);
		text-align: left;
		pointer-events: auto;
		cursor: pointer;
		font: var(--dc-type-small);
		color: var(--dc-text-body);
	}

	/* The frame, behind the text */
	.dcg-caption__frame {
		--aug-border-all: var(--dcg-caption-border-width);
		--aug-border-bg: var(--dcg-caption-border);
		--aug-tl: var(--dcg-caption-corner);
		--aug-br: var(--dcg-caption-corner);

		position: absolute;
		inset: 0;
		z-index: var(--dcg-z-behind);
		display: block;
		background: var(--dcg-caption-surface);
	}

	.dcg-caption__text {
		text-wrap: balance;
	}

	/* Forced colours drop augmented-ui's frame: the caption draws its own edge, a line all round */
	@media (forced-colors: active) {
		.dcg-caption {
			border: var(--dcg-caption-forced-border);
		}
	}

	.dcg-caption__label {
		flex: none;
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-type-mono-small-tracking);
		text-transform: uppercase;
		color: var(--dc-link);
	}
</style>
