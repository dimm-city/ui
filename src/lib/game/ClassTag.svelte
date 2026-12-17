<!--
@component
ClassTag: the small tag that names a specialty or class: a square dot in the specialty's colour
and its name in capitals, on a boxed chip. The name is `children`, a word or two. Set the specialty
with `data-dc-specialty` on the tag or above it to colour the dot; without one the dot takes the
accent. The name is always written, so the colour is never the whole message.

Ported from the plugin's `classtag` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ClassTagProps {
		/** The class's name: a word or two */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { children, ...passthrough }: ClassTagProps = $props();
</script>

<span {...passthrough} class="dcg-classtag" data-dc="class-tag">
	<span class="dcg-classtag__dot" aria-hidden="true"></span>
	<span class="dcg-classtag__name">{@render children()}</span>
</span>

<style>
	.dcg-classtag {
		display: inline-flex;
		align-items: center;
		gap: var(--dc-space-sm);
		max-inline-size: 100%;
		box-sizing: border-box;
		padding: var(--dc-space-xs) var(--dc-space-sm);
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: var(--dcg-sheet-line);
		background: var(--dcg-surface-panel);
		color: var(--dc-text-strong);
		font: var(--dcg-type-chain-chip);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		vertical-align: middle;
	}

	.dcg-classtag__dot {
		flex: none;
		inline-size: var(--dcg-classtag-dot-size);
		block-size: var(--dcg-classtag-dot-size);
		background: var(--dcg-spec-accent, var(--dc-accent));
	}

	.dcg-classtag__name {
		min-inline-size: 0;
		overflow-wrap: break-word;
	}

	/* Forced colours drop the dot's fill: it keeps a box of the text's colour */
	@media (forced-colors: active) {
		.dcg-classtag__dot {
			border-width: var(--dc-hairline-width);
			border-style: solid;
			border-color: currentColor;
		}
	}
</style>
