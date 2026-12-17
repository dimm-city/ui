<!--
@component
Section: a titled section of a book, of one of the book's kinds. The kind says what
words the section holds, by its silhouette, its title bar and its edge, and (a few) by a word.
Eight are drawn: `panel` (rules and procedure: a solid blue bar, one cut corner, a rail), `reference`
(a look-up: a pale bar ruled in ink, small cuts all round, tight tables), `lore` (the world: a deep
violet bar, a slash cut off the top start and a steep one off the foot, a torn top), `dm` (behind the
screen: an ink head with the Dream Master's sign and a lit line, in a cyan frame), `choose` (a form
to fill in: no bar, a ticket's notches, a yellow "Choose" stamp, tick boxes before a list's rows),
`challenge` (an obstacle: an ink title bar in yellow, a yellow rail, a heavy frame), `slate` (a
binding ruling: an ink body under a red band, an octagon, a "Binding" tag) and `shard` (fiction: plain
paper under a grey strip, a torn foot).

`title`: the section's heading, of `level` (2 by default); the section is named by it. `label`: the
kicker word stamped by the title where a kind has one (`Binding`, `Choose`, `Dream Master` by
default; any kind takes one). The words are `children`: paragraphs, lists, tables, sub-heads.

Ported from the plugin's `block`, `block-variants`, `section`, `section-panel`, `section-reference`,
`section-challenge`, `section-lore`, `section-dm` and `section-choose` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type SectionKind =
		'panel' | 'reference' | 'lore' | 'dm' | 'choose' | 'challenge' | 'slate' | 'shard';

	export interface SectionProps {
		/** The section's words: paragraphs, lists, tables, sub-heads */
		children: Snippet;
		/** The section's title: its heading, and its name */
		title: string;
		/** What kind of words the section holds; a panel by default */
		kind?: SectionKind;
		/** The title's heading level; 2 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** The kicker word by the title, in place of the kind's own (`Binding`, `Choose`, `Dream Master`) */
		label?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let {
		children,
		title,
		kind = 'panel',
		level = 2,
		label,
		...passthrough
	}: SectionProps = $props();

	const id = $props.id();

	/** The word a kind stamps by its title, where it has one */
	const kicker: Partial<Record<SectionKind, string>> = {
		slate: 'Binding',
		choose: 'Choose',
		dm: 'Dream Master'
	};
	const word = $derived(label ?? kicker[kind]);
</script>

<section
	{...passthrough}
	class={['dcg-section', `dcg-section--${kind}`]}
	style:--_shape="var(--dcg-section-{kind}-shape, none)"
	style:--_bar-shape="var(--dcg-section-{kind}-bar-shape, none)"
	data-dc="section"
	aria-labelledby="{id}-title"
>
	<Sheet
		shape="var(--_shape)"
		fill="var(--_surface)"
		line="var(--_line)"
		lineWidth="var(--_line-width)"
	>
		<span class="dcg-section__rail" aria-hidden="true"></span>
		<header class="dcg-section__bar">
			<svelte:element this={`h${level}`} class="dcg-section__title" id="{id}-title">
				{title}
			</svelte:element>
			{#if word}<span class="dcg-section__label">{word}</span>{/if}
		</header>
		<div class="dcg-section__body">{@render children()}</div>
	</Sheet>
</section>

<style>
	.dcg-section {
		/* A kind sets these: the sheet's surface and edge, the rail's colour and width, the bar's
		   fill, type, rule and shape, the colour of its sub-heads, and the label's fill, type and edge */
		--_shape: none;
		--_bar-shape: none;
		--_surface: var(--dcg-surface-panel);
		--_line: var(--dcg-sheet-line);
		--_line-width: var(--dcg-sheet-line-width);
		--_ink: var(--dcg-hue-blue);
		--_rail-color: var(--dcg-hue-blue-fill);
		--_rail-width: var(--dcg-section-panel-rail);
		--_rail-decor: linear-gradient(var(--_rail-color), var(--_rail-color)) left / var(--_rail-width)
			100% no-repeat;
		--_bar-bg: var(--dcg-hue-blue-fill);
		--_bar-fg: var(--dcg-hue-blue-on);
		--_bar-rule: none;
		--_bar-start: calc(var(--_rail-width) + var(--dc-space-md));
		--_bar-top: var(--dc-space-sm);
		--_body-fg: var(--dc-text-body);
		--_body-end: var(--dc-space-md);
		--_label-bg: transparent;
		--_label-fg: currentColor;
		--_label-edge: var(--dc-hairline-width) solid currentColor;
		min-inline-size: 0;
		margin-inline-end: var(--dcg-sheet-shadow-x);
		margin-block-end: var(--dcg-sheet-shadow-y);
		color: var(--_body-fg);
	}

	/* The rail: a layer on the fill, cut to the sheet's shape */
	.dcg-section__rail {
		position: absolute;
		inset: var(--_line-width);
		z-index: var(--dcg-z-sheet-fill);
		background: var(--_rail-decor);
		clip-path: var(--_shape);
		pointer-events: none;
	}

	.dcg-section__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		padding: var(--_bar-top) var(--dc-space-md) var(--dc-space-sm) var(--_bar-start);
		background: var(--_bar-bg);
		color: var(--_bar-fg);
		border-block-end: var(--_bar-rule);
		clip-path: var(--_bar-shape);
	}

	.dcg-section__title {
		margin: 0;
		min-inline-size: 0;
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	/* The kicker: a tag stamped on the bar, a little askew */
	.dcg-section__label {
		padding: 0 var(--dc-space-sm);
		border: var(--_label-edge);
		background: var(--_label-bg);
		color: var(--_label-fg);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		transform: rotate(-2deg);
	}

	.dcg-section__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
		padding: var(--dc-space-md) var(--_body-end) var(--dc-space-md) var(--_bar-start);
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	.dcg-section__body > :global(*) {
		margin: 0;
		max-inline-size: var(--dc-measure);
	}

	.dcg-section__body > :global(:is(h3, h4, h5, h6)) {
		color: var(--_ink);
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
	}

	.dcg-section__body > :global(:is(table, ul, ol)) {
		max-inline-size: none;
	}

	/* Panel: a solid blue bar over an orange rule; one cut corner, a rail */
	.dcg-section--panel {
		--_bar-rule: var(--dcg-card-rule-width) solid var(--dcg-hue-orange);
	}

	/* Reference: a pale bar in magenta, ruled in ink; small cuts all round; tight tables */
	.dcg-section--reference {
		--_ink: var(--dcg-hue-magenta);
		--_rail-color: var(--dcg-hue-magenta-fill);
		--_rail-width: var(--dcg-section-reference-rail);
		--_bar-bg: color-mix(in srgb, var(--dcg-hue-magenta) 28%, var(--dcg-surface-panel-raised));
		--_bar-fg: var(--dc-text-strong);
		--_bar-rule: var(--dcg-card-rule-width) double var(--dcg-sheet-line);
		--_bar-top: var(--dc-space-md);
	}

	.dcg-section--reference .dcg-section__body :global(table) {
		inline-size: 100%;
		border-collapse: collapse;
		font: var(--dc-type-small);
	}

	/* On a phone the columns share the sheet's width, so a word no cell holds breaks in its cell */
	@media (max-width: 600px) {
		.dcg-section--reference .dcg-section__body :global(table) {
			table-layout: fixed;
		}
	}

	.dcg-section--reference .dcg-section__body :global(th) {
		padding: var(--dc-space-xs) var(--dc-space-sm);
		background: color-mix(in srgb, var(--dcg-hue-magenta) 28%, var(--dcg-surface-panel-raised));
		color: var(--dc-text-strong);
		font: var(--dc-type-label);
		text-align: start;
		overflow-wrap: break-word;
	}

	.dcg-section--reference .dcg-section__body :global(td) {
		padding: var(--dc-space-xs) var(--dc-space-sm);
		/* A cell the column cannot hold breaks: the table stays inside the sheet */
		overflow-wrap: break-word;
	}

	.dcg-section--reference .dcg-section__body :global(tbody tr:nth-child(even)) {
		background: var(--dcg-surface-panel-raised);
	}

	/* Lore: a deep violet bar; a slash off the top start (the bar's text clears it) and a steep
	   one off the foot's end; the sub-heads are in-world captions */
	.dcg-section--lore {
		--_ink: var(--dcg-hue-violet);
		--_rail-color: var(--dcg-hue-violet-fill);
		--_rail-width: var(--dcg-section-lore-rail);
		--_bar-bg: color-mix(in srgb, var(--dcg-hue-violet-fill) 72%, var(--dcg-fill-ink));
		--_bar-fg: var(--dcg-hue-violet-on);
		--_bar-rule: var(--dcg-card-rule-width) solid var(--dcg-hue-violet);
		--_bar-top: var(--dc-space-md);
		--_body-end: calc(var(--dcg-section-lore-foot-cut) + var(--dc-space-sm));
	}

	.dcg-section--lore .dcg-section__bar {
		padding-inline-start: var(--dcg-section-lore-clear);
	}

	.dcg-section--lore .dcg-section__body > :global(:is(h3, h4, h5, h6)) {
		font: var(--dc-type-subheading);
		font-style: italic;
		letter-spacing: normal;
		text-transform: none;
	}

	/* DM: a cyan frame, an ink head with the sign over the title and a lit line under it */
	.dcg-section--dm {
		--_line-width: var(--dcg-section-dm-frame-width);
		--_line: var(--dcg-hue-cyan-fill);
		--_ink: var(--dcg-hue-cyan);
		--_rail-width: 0px;
		--_bar-bg: var(--dcg-fill-ink);
		--_bar-fg: var(--dcg-on-fill-ink);
		--_bar-rule: var(--dcg-card-rule-width) solid var(--dcg-hue-cyan-fill);
		--_bar-start: var(--dc-space-md);
		--_bar-top: var(--dc-space-sm);
		--_label-fg: var(--dcg-hue-cyan-fill);
		--_label-edge: none;
	}

	.dcg-section--dm .dcg-section__bar {
		flex-direction: column;
		align-items: flex-start;
		justify-content: flex-start;
		gap: var(--dc-space-xs);
	}

	.dcg-section--dm .dcg-section__label {
		order: -1;
		padding: 0;
		transform: none;
	}

	/* Choose: a form: no bar; the title is ink on the paper over a double rule; a stamp hangs over
	   the top edge; every row has a tick box and a dotted write-in rule */
	.dcg-section--choose {
		--_ink: var(--dcg-hue-yellow);
		--_rail-width: 0px;
		--_bar-bg: transparent;
		--_bar-fg: var(--dc-text-strong);
		--_bar-top: var(--dc-space-md);
		--_bar-start: var(--dc-space-md);
		--_label-bg: var(--dcg-hue-yellow-fill);
		--_label-fg: var(--dcg-hue-yellow-on);
		--_label-edge: var(--dc-hairline-width) solid var(--dcg-hue-yellow-on);
		margin-block-start: var(--dc-space-sm);
	}

	.dcg-section--choose .dcg-section__bar {
		margin-inline: var(--dc-space-md);
		padding-inline: 0;
		padding-block-end: var(--dc-space-xs);
		border-block-end: var(--dcg-card-rule-width) double var(--dcg-hue-yellow);
	}

	.dcg-section--choose .dcg-section__label {
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: var(--dc-space-md);
		z-index: var(--dcg-z-caption);
		transform: translateY(-50%) rotate(-2deg);
	}

	.dcg-section--choose .dcg-section__body > :global(:is(ul, ol)) {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.dcg-section--choose .dcg-section__body :global(li) {
		position: relative;
		padding-block: var(--dc-space-xs);
		padding-inline-start: calc(var(--dc-space-md) + var(--dc-space-sm));
		border-block-end: var(--dc-hairline-width) dotted var(--dc-text-strong);
	}

	.dcg-section--choose .dcg-section__body :global(li)::before {
		content: '';
		position: absolute;
		inset-block-start: calc(var(--dc-space-xs) + 0.25em);
		inset-inline-start: 0;
		inline-size: 0.75em;
		block-size: 0.75em;
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: var(--dc-text-strong);
		background: var(--dcg-surface-panel);
	}

	/* Challenge: a heavy frame and a yellow rail, the title in the title face on an ink bar */
	.dcg-section--challenge {
		--_line-width: var(--dcg-card-rule-width);
		--_ink: var(--dc-text-strong);
		--_rail-color: var(--dcg-hue-yellow-fill);
		--_rail-width: var(--dcg-section-challenge-rail);
		--_bar-bg: var(--dcg-fill-ink);
		--_bar-fg: var(--dcg-hue-yellow-fill);
		--_bar-rule: var(--dcg-card-rule-width) solid var(--dcg-hue-yellow-fill);
	}

	.dcg-section--challenge .dcg-section__title {
		font: var(--dcg-type-strip-title);
	}

	.dcg-section--challenge .dcg-section__body > :global(:is(h3, h4, h5, h6)) {
		padding-block-end: var(--dc-space-xs);
		border-block-end: var(--_line-width) solid var(--dc-text-strong);
	}

	/* Slate: an ink body in a heavy red frame, under a red band; its tag is a stamp with a double edge */
	.dcg-section--slate {
		--_line-width: var(--dcg-section-slate-frame-width);
		--_surface: var(--dcg-fill-ink);
		--_line: var(--dcg-hue-red-fill);
		--_ink: var(--dcg-on-fill-ink);
		--_rail-width: 0px;
		--_bar-bg: var(--dcg-hue-red-fill);
		--_bar-fg: var(--dcg-hue-red-on);
		--_bar-rule: var(--dcg-card-rule-width) solid var(--dcg-hue-red);
		--_bar-start: var(--dc-space-lg);
		--_bar-top: var(--dc-space-md);
		--_body-fg: var(--dcg-on-fill-ink);
		--_body-end: var(--dc-space-lg);
		--_label-edge: var(--dcg-card-rule-width) double currentColor;
	}

	/* Shard: plain paper under a grey strip; no accent colour; a torn foot */
	.dcg-section--shard {
		--_ink: var(--dc-text-strong);
		--_rail-color: var(--dcg-hue-slate);
		--_rail-width: var(--dcg-section-shard-rail);
		--_bar-bg: color-mix(in srgb, var(--dcg-hue-slate) 22%, var(--dcg-surface-panel-raised));
		--_bar-fg: var(--dc-text-strong);
		--_bar-rule: var(--dcg-sheet-line-width) solid var(--dcg-hue-slate);
	}

	.dcg-section--shard .dcg-section__body {
		padding-block-end: calc(var(--dc-space-md) + var(--dc-space-xs));
	}

	/* Forced colours: no layers, the sheet's edge; a plain edge under the bar */
	@media (forced-colors: active) {
		.dcg-section__rail {
			display: none;
		}

		.dcg-section__bar {
			border-block-end: var(--dcg-dialog-forced-border);
			forced-color-adjust: auto;
		}

		.dcg-section__label {
			border: var(--dcg-dialog-forced-border);
		}
	}
</style>
