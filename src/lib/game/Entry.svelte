<!--
@component
Entry: one item of a catalogue (a weapon, an implant, a relic, a vehicle, a drug, a program).
The six kinds are told apart by silhouette before a word is read: gear is a hang tag (clipped
corners, an eyelet, a rail), an augment a spec chip (a stepped notch, a top rule), treasure a
gem (an eight-sided cut), a vehicle a plate (an inner seam, a slanted badge), a drug a
prescription label (a wobbling outline, a head band, a pill badge), a program a cartridge (a
label strip across its head, a connector comb in its foot). Each also says its kind in a badge,
and has its own hue for rail, rule and name.

`kind`: which of the six (gear by default); `label` replaces the badge's word. `title`: the
item's name, the entry's heading, with `level` its heading level (4 by default). `tagline`: one
italic line under the name. `cost`: the price or the cost line, stamped as a tag under it.
`children`: the description (paragraphs) and `EntryField`s. In a `StatBlock` an entry is
drawn flat: no box, a rule above it.

Ported from the plugin's `gear`, `augment`, `treasure`, `vehicle`, `drug` and `program`
(scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type EntryKind = 'gear' | 'augment' | 'treasure' | 'vehicle' | 'drug' | 'program';

	export interface EntryProps {
		/** The item's name: the entry's heading */
		title: string;
		/** The description, and the entry's fields */
		children: Snippet;
		/** What kind of item; gear by default */
		kind?: EntryKind;
		/** The badge's word, in place of the kind's own */
		label?: string;
		/** The heading's level; 4 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** One italic line under the name */
		tagline?: string;
		/** The price or cost line, stamped as a tag */
		cost?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';
	let {
		title,
		children,
		kind = 'gear',
		label,
		level = 4,
		tagline,
		cost,
		...passthrough
	}: EntryProps = $props();

	/** Each kind's own word */
	const words: Record<EntryKind, string> = {
		gear: 'Gear',
		augment: 'Augment',
		treasure: 'Treasure',
		vehicle: 'Vehicle',
		drug: 'Rx \u00b7 Drug',
		program: 'Program'
	};
</script>

<div {...passthrough} class={['dcg-entry', `dcg-entry--${kind}`]} data-dc="entry">
	<Sheet shape="var(--_shape)" fill="var(--_fill)" line="var(--_line)">
		<span class="dcg-entry__trim" aria-hidden="true"></span>
		{#if kind === 'vehicle'}<span class="dcg-entry__seam" aria-hidden="true"></span>{/if}
		{#if kind === 'gear'}<span class="dcg-entry__eyelet" aria-hidden="true"></span>{/if}
		<div class="dcg-entry__inner">
			<span class="dcg-entry__kind">{label ?? words[kind]}</span>
			<svelte:element this={`h${level}`} class="dcg-entry__name">{title}</svelte:element>
			{#if tagline}<p class="dcg-entry__tagline">{tagline}</p>{/if}
			{#if cost}<p class="dcg-entry__cost">{cost}</p>{/if}
			<div class="dcg-entry__text">{@render children()}</div>
		</div>
	</Sheet>
</div>

<style>
	.dcg-entry {
		min-inline-size: 0;
		--_shape: none;
		--_fill: var(--dcg-surface-panel);
		--_line: var(--dcg-sheet-line);
		--_hue: var(--dcg-hue-orange);
		--_ink: var(--dc-text-strong);
		--_chip: var(--dcg-hue-orange-fill);
		--_on: var(--dcg-hue-orange-on);
		--_badge-shape: none;
		--_badge-radius: 0;
		--_rail: var(--dcg-entry-rail-width);
		--_rule: 0;
		--_seam: 0;
		/* The words' inset from the rail and from the cut corners */
		--_pad-start: calc(var(--dcg-entry-rail-width) + var(--dc-space-md));
		--_pad-end: var(--dc-space-lg);
		/* The shadow falls outside the sheet: room for it */
		padding-inline-end: var(--dcg-sheet-shadow-x);
		padding-block-end: var(--dcg-sheet-shadow-y);
	}

	/* Gear: a hang tag, a rust rail */
	.dcg-entry--gear {
		--_shape: var(--dcg-entry-gear-shape);
		--_badge-shape: var(--dcg-entry-badge-tag-shape);
	}

	/* Augment: a spec chip, a cyan rule and a blue name */
	.dcg-entry--augment {
		--_shape: var(--dcg-entry-augment-shape);
		--_hue: var(--dcg-hue-cyan);
		--_ink: var(--dcg-hue-blue);
		--_chip: var(--dcg-hue-blue-fill);
		--_on: var(--dcg-hue-blue-on);
		--_badge-shape: var(--dcg-entry-badge-arrow-shape);
		--_rail: var(--dcg-entry-rule-width);
		--_rule: var(--dcg-entry-rule-width);
	}

	/* Treasure: a gem, violet */
	.dcg-entry--treasure {
		--_shape: var(--dcg-entry-treasure-shape);
		--_hue: var(--dcg-hue-violet);
		--_ink: var(--dcg-hue-violet);
		--_chip: var(--dcg-hue-violet-fill);
		--_on: var(--dcg-hue-violet-on);
		--_badge-shape: var(--dcg-entry-badge-hex-shape);
	}

	/* Vehicle: a plate, a yellow rail and badge, an ink name */
	.dcg-entry--vehicle {
		--_shape: var(--dcg-entry-vehicle-shape);
		--_hue: var(--dcg-hue-yellow);
		--_chip: var(--dcg-hue-yellow-fill);
		--_on: var(--dcg-hue-yellow-on);
		--_badge-shape: var(--dcg-entry-badge-slant-shape);
		--_seam: var(--dcg-sheet-line-width);
	}

	/* Drug: a label, a green head band and a pill */
	.dcg-entry--drug {
		--_shape: var(--dcg-entry-drug-shape);
		--_hue: var(--dcg-hue-green);
		--_ink: var(--dcg-hue-green);
		--_chip: var(--dcg-hue-green-fill);
		--_on: var(--dcg-hue-green-on);
		--_badge-radius: var(--dcg-entry-pill-radius);
		--_rule: var(--dcg-entry-drug-rule-width);
	}

	/* Program: a cartridge, a blue label strip over the head, no rail */
	.dcg-entry--program {
		--_shape: var(--dcg-entry-program-shape);
		--_hue: var(--dcg-hue-blue);
		--_ink: var(--dcg-hue-blue);
		--_chip: var(--dcg-hue-blue-fill);
		--_on: var(--dcg-hue-blue-on);
		--_badge-shape: var(--dcg-entry-badge-strip-shape);
		--_rail: 0;
	}

	/* The rail and the head rule, the sheet's own shape so the cuts take them */
	.dcg-entry__trim {
		position: absolute;
		inset: var(--dcg-sheet-line-width);
		z-index: var(--dcg-z-sheet-fill);
		clip-path: var(--_shape);
		border-style: solid;
		border-color: var(--_hue);
		border-width: var(--_rule) 0 0 var(--_rail);
		pointer-events: none;
	}

	/* The vehicle's inner seam */
	.dcg-entry__seam {
		position: absolute;
		inset: var(--dcg-entry-seam-inset);
		z-index: var(--dcg-z-sheet-fill);
		border-style: solid;
		border-width: var(--_seam);
		border-color: var(--dcg-hue-slate);
		pointer-events: none;
	}

	/* The gear's eyelet: a punched ring */
	.dcg-entry__eyelet {
		position: absolute;
		inset-block-start: var(--dc-space-md);
		inset-inline-end: var(--dc-space-md);
		box-sizing: border-box;
		inline-size: var(--dcg-entry-eyelet-size);
		block-size: var(--dcg-entry-eyelet-size);
		border-style: solid;
		border-width: var(--dcg-entry-eyelet-width);
		border-color: var(--dc-text-strong);
		border-radius: 50%;
		background: var(--dcg-surface-void);
	}

	.dcg-entry__inner {
		display: grid;
		/* A word wider than the column breaks (the track may shrink to nothing) */
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--dc-space-xs);
		min-inline-size: 0;
		/* The deepest cut is 18px: the padding clears it by more than 2px */
		padding: var(--dc-space-md) var(--_pad-end) var(--dc-space-md) var(--_pad-start);
		color: var(--dc-text-body);
	}

	.dcg-entry--treasure,
	.dcg-entry--vehicle,
	.dcg-entry--drug {
		--_pad-start: var(--dc-space-lg);
	}

	.dcg-entry--program .dcg-entry__inner {
		padding: 0 0 var(--dc-space-lg);
		justify-items: stretch;
	}

	.dcg-entry__kind {
		padding: 0 var(--dc-space-sm) 0 var(--dc-space-md);
		background: var(--_chip);
		clip-path: var(--_badge-shape);
		border-radius: var(--_badge-radius);
		color: var(--_on);
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		hyphens: none;
		max-inline-size: 100%;
		overflow-wrap: break-word;
	}

	/* The program's strip: the badge across the head, on its own screen */
	.dcg-entry--program .dcg-entry__kind {
		padding: var(--dc-space-xs) var(--dc-space-lg);
		border-block-end: var(--dcg-sheet-line-width) solid var(--dcg-sheet-line);
		letter-spacing: var(--dcg-tracking-caps);
	}

	.dcg-entry--program {
		--_pad-start: var(--dc-space-lg);
	}

	.dcg-entry--program .dcg-entry__name,
	.dcg-entry--program .dcg-entry__tagline,
	.dcg-entry--program .dcg-entry__cost,
	.dcg-entry--program .dcg-entry__text {
		margin-inline: var(--_pad-start);
	}

	.dcg-entry--program .dcg-entry__name {
		margin-block-start: var(--dc-space-sm);
	}

	.dcg-entry__name {
		/* The track's width, so a word the line cannot hold breaks (it would not in a shrunk box) */
		justify-self: stretch;
		margin: 0;
		color: var(--_ink);
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	.dcg-entry__tagline {
		justify-self: stretch;
		margin: 0;
		color: var(--dc-text-body);
		font: var(--dc-type-small);
		font-style: italic;
		overflow-wrap: break-word;
	}

	/* The cost: stamped as a tag */
	.dcg-entry__cost {
		margin: 0;
		padding: 0 var(--dc-space-sm);
		border-style: solid;
		border-width: var(--dcg-sheet-line-width);
		border-color: var(--_hue);
		color: var(--dc-text-strong);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		hyphens: none;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	.dcg-entry__text {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		justify-self: stretch;
		min-inline-size: 0;
		margin-block-start: var(--dc-space-xs);
		font: var(--dc-type-small);
	}

	.dcg-entry__text :global(p) {
		margin: 0;
		overflow-wrap: break-word;
	}

	.dcg-entry__text :global(strong) {
		color: var(--dc-text-strong);
	}

	@media (forced-colors: active) {
		.dcg-entry__trim,
		.dcg-entry__seam {
			display: none;
		}

		.dcg-entry__kind {
			border: var(--dcg-dialog-forced-border);
			clip-path: none;
		}
	}
</style>
