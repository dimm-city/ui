<!--
@component
ChoiceCard: one choice a character makes at creation, a flaw, an ideal or a dream, as a sheet
whose silhouette and edge say which. A flaw is cracked (a nick off the top right, a ragged foot)
under a heavy edge and a red band; an ideal is a steady ticket stub (a V notched in the middle
of both sides) with a rule under its name, in blue; a dream rises steeply to the right, has a
double edge and perforated tears along its foot, in violet.

`kind`: `flaw`, `ideal` or `dream`; the kind's word ("Flaw") stands in a label over the title, so
the kind is not shape and colour alone. `title`: the choice's name, the card's heading, of `level`
(3 by default). The words are `children`: a sentence or two; a `blockquote` in them is the
choice's one line of voice, ruled down its start in the card's colour.

Ported from the plugin's `card` and `card-variants` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type ChoiceKind = 'flaw' | 'ideal' | 'dream';

	export interface ChoiceCardProps {
		/** The words: a sentence or two; a `blockquote` is the closing line of voice */
		children: Snippet;
		/** Which choice this is */
		kind: ChoiceKind;
		/** The choice's name: the card's heading */
		title: string;
		/** The title's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let { children, kind, title, level = 3, ...passthrough }: ChoiceCardProps = $props();

	const id = $props.id();

	/** Each kind's word, over the title */
	const words: Record<ChoiceKind, string> = { flaw: 'Flaw', ideal: 'Ideal', dream: 'Dream' };
</script>

<article
	{...passthrough}
	class={['dcg-choice-card', `dcg-choice-card--${kind}`]}
	style:--_shape="var(--dcg-choice-{kind}-shape)"
	data-dc="choice-card"
	aria-labelledby="{id}-title"
>
	<Sheet shape="var(--_shape)" lineWidth="var(--_line-width)">
		{#if kind === 'dream'}
			<!-- The double edge: a second line inside the first, with the sheet's surface between -->
			<span class="dcg-choice-card__ring" aria-hidden="true"></span>
			<span class="dcg-choice-card__ring dcg-choice-card__ring--fill" aria-hidden="true"></span>
		{/if}
		<span class="dcg-choice-card__band" aria-hidden="true"></span>
		<div class="dcg-choice-card__inner">
			<svelte:element this={`h${level}`} class="dcg-choice-card__title" id="{id}-title">
				<span class="dcg-choice-card__kind">{words[kind]}</span>
				{title}
			</svelte:element>
			<div class="dcg-choice-card__body">{@render children()}</div>
		</div>
	</Sheet>
</article>

<style>
	.dcg-choice-card {
		/* A kind sets these: its hue, the fill and type of its label, the band and the rail, and
		   the padding that clears its cuts */
		--_hue: var(--dcg-hue-red);
		--_fill: var(--dcg-hue-red-fill);
		--_on: var(--dcg-hue-red-on);
		--_band: var(--dcg-choice-flaw-band);
		--_rail: var(--dcg-choice-flaw-rail);
		--_pad-top: var(--dc-space-md);
		--_pad-bottom: var(--dc-space-md);
		--_pad-start: var(--dc-space-md);
		--_pad-end: var(--dc-space-md);
		--_shape: none;
		--_line-width: var(--dcg-sheet-line-width);
		--_decor:
			linear-gradient(var(--_hue), var(--_hue)) top / 100% var(--_band) no-repeat,
			linear-gradient(var(--_hue), var(--_hue)) left / var(--_rail) 100% no-repeat;
		min-inline-size: 0;
		margin-inline-end: var(--dcg-sheet-shadow-x);
		margin-block-end: var(--dcg-sheet-shadow-y);
		color: var(--dc-text-body);
	}

	/* The band and the rail: one layer on the sheet's fill, cut to the sheet's shape */
	.dcg-choice-card__band {
		position: absolute;
		inset: var(--_line-width);
		z-index: var(--dcg-z-sheet-fill);
		background: var(--_decor);
		clip-path: var(--_shape);
		pointer-events: none;
	}

	/* A dream's band follows its rising top edge */
	.dcg-choice-card--dream .dcg-choice-card__band::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--_hue);
		clip-path: polygon(
			0 var(--dcg-choice-dream-rise),
			100% 0,
			100% var(--dcg-choice-dream-band),
			0 calc(var(--dcg-choice-dream-rise) + var(--dcg-choice-dream-band))
		);
	}

	/* A dream's double edge: the inner line, then the surface over all but its edge */
	.dcg-choice-card__ring {
		position: absolute;
		inset: calc(var(--dcg-sheet-line-width) + var(--dcg-choice-dream-ring-width));
		z-index: var(--dcg-z-sheet-fill);
		background: var(--dcg-sheet-line);
		clip-path: var(--_shape);
		pointer-events: none;
	}

	.dcg-choice-card__ring--fill {
		inset: calc(2 * var(--dcg-sheet-line-width) + var(--dcg-choice-dream-ring-width));
		background: var(--dcg-surface-panel);
	}

	.dcg-choice-card__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
		padding-block: calc(var(--_pad-top) + var(--_band)) var(--_pad-bottom);
		padding-inline: var(--_pad-start) var(--_pad-end);
	}

	.dcg-choice-card__title {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-xs);
		margin: 0;
		color: var(--_hue);
		font: var(--dcg-type-name);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	/* The kind, in a word, before the name */
	.dcg-choice-card__kind {
		/* The name takes the track's width, so a word the line cannot hold breaks; the kind stays a tag */
		justify-self: start;
		max-inline-size: 100%;
		padding: var(--dc-space-xs) var(--dc-space-sm);
		background: var(--_fill);
		color: var(--_on);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
	}

	.dcg-choice-card__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	.dcg-choice-card__body > :global(*) {
		margin: 0;
		max-inline-size: var(--dc-measure);
	}

	/* The closing quote: the choice's one line of voice, ruled down its start */
	.dcg-choice-card__body > :global(blockquote) {
		padding: var(--dc-space-xs) var(--dc-space-sm);
		border-inline-start: var(--dcg-card-rule-width) solid var(--_hue);
		background: color-mix(in srgb, var(--_hue) 12%, var(--dcg-surface-panel));
		color: var(--dc-text-strong);
		font-style: italic;
	}

	/* Flaw: a heavy edge, and a ragged foot to clear */
	.dcg-choice-card--flaw {
		--_line-width: var(--dcg-choice-flaw-line-width);
		--_pad-start: calc(var(--dcg-choice-flaw-rail) + var(--dc-space-md));
		--_pad-bottom: calc(var(--dcg-choice-flaw-jag) + var(--dc-space-md));
	}

	/* Ideal: V notches in the middle of both sides to clear, a rule under the name */
	.dcg-choice-card--ideal {
		--_hue: var(--dcg-hue-blue);
		--_fill: var(--dcg-hue-blue-fill);
		--_on: var(--dcg-hue-blue-on);
		--_band: var(--dcg-choice-ideal-band);
		--_rail: var(--dcg-choice-ideal-rail);
		--_pad-start: calc(var(--dcg-choice-ideal-notch) + var(--dc-space-sm));
		--_pad-end: calc(var(--dcg-choice-ideal-notch) + var(--dc-space-sm));
	}

	.dcg-choice-card--ideal .dcg-choice-card__title {
		padding-block-end: var(--dc-space-xs);
		border-block-end: var(--dcg-sheet-line-width) solid var(--_hue);
	}

	/* Dream: the steep rise at the start and the tears of the foot to clear */
	.dcg-choice-card--dream {
		--_hue: var(--dcg-hue-violet);
		--_fill: var(--dcg-hue-violet-fill);
		--_on: var(--dcg-hue-violet-on);
		--_band: var(--dcg-choice-dream-band);
		--_rail: var(--dcg-choice-dream-rail);
		--_pad-top: calc(var(--dcg-choice-dream-rise) + var(--dc-space-sm));
		--_pad-start: calc(var(--dcg-choice-dream-rail) + var(--dc-space-md));
		--_pad-bottom: calc(var(--dcg-choice-dream-tear) + var(--dc-space-md));
	}

	/* Forced colours: no layers, the sheet's own edge; the word over the title says the kind */
	@media (forced-colors: active) {
		.dcg-choice-card__band,
		.dcg-choice-card__ring {
			display: none;
		}

		.dcg-choice-card__kind {
			border: var(--dcg-dialog-forced-border);
		}
	}
</style>
