<!--
@component
Definition: a term and its meaning, set as a block in the text. A `dl` of one `dt` (the headword)
and one `dd` (the meaning, its words as `children`).

`kind`: `plain` (a rule over a white block, the meaning in italic; the default), `lucid` (the
roll's sharp state: chamfered corners, a blue outline with a cyan hairline inside, the headword
ruled off) and `surreal` (reality pushing back: a dark sheet with light type, a skewed outline torn
along its foot, two inks off register, the headword leaning). Lucid and surreal differ in value,
edge and type, so they stay opposites in greyscale. The text is never rotated; only the headword
leans.

Ported from the plugin's `definition`, `definition-lucid` and `definition-surreal`
(scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type DefinitionKind = 'plain' | 'lucid' | 'surreal';

	export interface DefinitionProps {
		/** The meaning: a sentence or two */
		children: Snippet;
		/** The word being defined */
		term: string;
		/** Which block; plain by default */
		kind?: DefinitionKind;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let { children, term, kind = 'plain', ...passthrough }: DefinitionProps = $props();
</script>

{#snippet words()}
	<dl class="dcg-definition__list">
		<dt class="dcg-definition__term">{term}</dt>
		<dd class="dcg-definition__meaning">{@render children()}</dd>
	</dl>
{/snippet}

<div {...passthrough} class={['dcg-definition', `dcg-definition--${kind}`]} data-dc="definition">
	{#if kind === 'lucid'}
		<Sheet shape="var(--dcg-definition-shape-lucid)" line="var(--dcg-hue-blue)">
			<div class="dcg-definition__inner">
				<Sheet
					shape="var(--dcg-definition-shape-lucid-inner)"
					line="var(--dcg-hue-cyan)"
					fill="var(--dcg-surface-panel)"
					flat
				>
					<div class="dcg-definition__body">{@render words()}</div>
				</Sheet>
			</div>
		</Sheet>
	{:else if kind === 'surreal'}
		<Sheet
			shape="var(--dcg-definition-shape-surreal)"
			line="var(--dcg-hue-magenta)"
			fill="var(--_surface)"
		>
			<div class="dcg-definition__body">{@render words()}</div>
		</Sheet>
	{:else}
		<div class="dcg-definition__body">{@render words()}</div>
	{/if}
</div>

<style>
	.dcg-definition {
		min-inline-size: 0;
		margin-inline-end: var(--dcg-sheet-shadow-x);
		margin-block-end: var(--dcg-sheet-shadow-y);
		color: var(--dc-text-body);
	}

	.dcg-definition__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
		margin: 0;
	}

	.dcg-definition__term,
	.dcg-definition__meaning {
		margin: 0;
		min-inline-size: 0;
		overflow-wrap: break-word;
	}

	.dcg-definition__meaning {
		font: var(--dcg-type-body);
		font-style: italic;
		text-wrap: pretty;
	}

	.dcg-definition__meaning > :global(*) {
		margin: 0;
	}

	/* Plain: a heavy rule over a white block, a hairline under it, the headword in the hue */
	.dcg-definition--plain .dcg-definition__body {
		padding: var(--dc-space-md);
		border-color: var(--dcg-hue-blue);
		border-style: solid none;
		border-width: var(--dcg-definition-rule-width) 0 var(--dc-hairline-width);
		background: var(--dcg-surface-panel);
	}

	.dcg-definition--plain .dcg-definition__term {
		color: var(--dcg-hue-blue);
		font: var(--dcg-type-value);
	}

	/* Lucid: the outer sheet, then the inner hairline, the headword in the display face, ruled off */
	.dcg-definition--lucid .dcg-definition__inner {
		padding: var(--dcg-sheet-line-width);
	}

	.dcg-definition--lucid .dcg-definition__body,
	.dcg-definition--surreal .dcg-definition__body {
		padding: var(--dc-space-md) var(--dc-space-lg);
	}

	.dcg-definition--lucid .dcg-definition__meaning {
		font-style: normal;
	}

	.dcg-definition--lucid .dcg-definition__term {
		padding-block-end: var(--dc-space-xs);
		border-block-end-width: var(--dcg-sheet-line-width);
		border-block-end-style: solid;
		border-block-end-color: var(--dcg-hue-blue);
		color: var(--dcg-hue-blue);
		font: var(--dcg-type-strip-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
	}

	/* Surreal: inverted. A dark sheet, light type; the torn outline, with two inks off register
	   along the opposite inner edges; the headword leans, the words stay upright */
	.dcg-definition--surreal {
		--_surface: color-mix(in srgb, var(--dcg-hue-indigo-fill) 40%, var(--dcg-fill-ink));
		--_ink: var(--dcg-on-fill-ink);
		--_term: color-mix(in srgb, var(--dcg-hue-magenta) 38%, var(--dcg-on-fill-ink));
		color: var(--_ink);
	}

	.dcg-definition--surreal .dcg-definition__body {
		padding-block-end: var(--dc-space-lg);
		clip-path: var(--dcg-definition-shape-surreal);
		--_bands:
			inset var(--dc-space-xs) var(--dc-space-xs) 0 var(--dcg-hue-magenta-fill),
			inset calc(-1 * var(--dc-space-xs)) calc(-1 * var(--dc-space-xs)) 0 var(--dcg-hue-violet-fill);
		box-shadow: var(--_bands);
	}

	.dcg-definition--surreal .dcg-definition__term {
		/* The track's width, so a headword the line cannot hold breaks rather than leaves */
		justify-self: stretch;
		color: var(--_term);
		font: var(--dcg-type-strip-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		transform: skewX(var(--dcg-definition-lean));
		transform-origin: left center;
	}

	/* Forced colours: the layers are dropped, so the edge is drawn */
	@media (forced-colors: active) {
		.dcg-definition__body {
			border-width: var(--dcg-sheet-line-width);
			border-style: solid;
			border-color: currentColor;
			box-shadow: none;
			clip-path: none;
		}

		.dcg-definition--lucid .dcg-definition__body {
			border: 0;
		}
	}
</style>
