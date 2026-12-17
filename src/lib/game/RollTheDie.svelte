<!--
@component
RollTheDie: the instruction ROLL THE DIE!, set where the text asks the table to roll.

By default it is a mark in a sentence: the words in bold, in the specialty's ink (or the
magenta of the palette), with a dotted line under them, and never broken across lines. With
`call` it is the die call: a paragraph that is only these words, set as a chip with a pointed
end, the die drawn in it, tipped a little over a hard shadow. Use the call alone on its line;
the mark inside a sentence.

Ported from the plugin's `roll-the-die` and `die-call` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface RollTheDieProps {
		/** The words: ROLL THE DIE! */
		children: Snippet;
		/** The chip a paragraph of its own is set as; a mark in a sentence by default */
		call?: boolean;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { children, call = false, ...passthrough }: RollTheDieProps = $props();
</script>

{#if call}
	<p {...passthrough} class="dcg-roll-the-die dcg-roll-the-die--call" data-dc="roll-the-die">
		<svg class="dcg-roll-the-die__die" viewBox="0 0 20 22" fill="none" aria-hidden="true">
			<path d="M10 1 19 6v10l-9 5-9-5V6z" />
			<path d="M10 6 15 14H5z" />
		</svg>
		<strong>{@render children()}</strong>
	</p>
{:else}
	<strong {...passthrough} class="dcg-roll-the-die" data-dc="roll-the-die">
		{@render children()}
	</strong>
{/if}

<style>
	.dcg-roll-the-die {
		color: var(--dcg-spec-ink, var(--dcg-hue-magenta));
		text-decoration: underline dotted currentColor;
		text-decoration-thickness: var(--dcg-sheet-line-width);
		text-underline-offset: 0.15em;
		overflow-wrap: break-word;
	}

	/* The die call: the face and its shadow are two layers behind the words, the shadow moved
	   rather than offset, so it adds nothing to the box */
	.dcg-roll-the-die--call {
		position: relative;
		isolation: isolate;
		inline-size: fit-content;
		max-inline-size: 100%;
		box-sizing: border-box;
		margin: var(--dc-space-md) 0 var(--dc-space-md) var(--dc-space-sm);
		padding: var(--dc-space-xs) var(--dc-space-md) var(--dc-space-xs) var(--dcg-skill-die-width);
		color: var(--dcg-hue-magenta-on);
		font: var(--dc-type-subheading);
		letter-spacing: var(--dc-type-heading-tracking);
		text-decoration: none;
		text-transform: uppercase;
		transform: rotate(var(--dcg-skill-sticker-tilt));
	}

	.dcg-roll-the-die--call strong {
		color: inherit;
		overflow-wrap: break-word;
	}

	.dcg-roll-the-die--call::before,
	.dcg-roll-the-die--call::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: var(--dcg-z-behind);
		clip-path: polygon(
			var(--dcg-skill-die-cut) 0,
			100% 0,
			100% 100%,
			var(--dcg-skill-die-cut) 100%,
			0 50%
		);
	}

	.dcg-roll-the-die--call::before {
		background: var(--dcg-hue-magenta-fill);
	}

	.dcg-roll-the-die--call::after {
		background: var(--dcg-fill-ink);
		transform: translate(var(--dcg-skill-ap-shadow-offset), var(--dcg-skill-ap-shadow-offset));
		z-index: calc(var(--dcg-z-behind) - 1);
	}

	.dcg-roll-the-die__die {
		position: absolute;
		inset-inline-start: var(--dc-space-sm);
		inset-block-start: 50%;
		inline-size: var(--dcg-skill-die-size);
		block-size: var(--dcg-skill-die-size);
		translate: 0 -50%;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linejoin: round;
	}

	@media (forced-colors: active) {
		.dcg-roll-the-die--call {
			border: var(--dcg-dialog-forced-border);
		}

		.dcg-roll-the-die--call::before,
		.dcg-roll-the-die--call::after {
			display: none;
		}
	}
</style>
