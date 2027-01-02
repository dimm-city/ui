<!--
@component
ListRow: one row of a `List`. Three kinds, by what it is given:

- `href`: a link that opens something. It ends with a chevron; `current` (the row a pane shows)
  draws the chosen bar and tint and a diamond in its place, and `out` (the row leaves this app)
  the out mark, with `outLabel` for a screen reader.
- `name`: a label round a checkbox (`name`, `value`, `checked`, `onchange`): a row you choose, the
  PickOne's square mark at its start; chosen, it takes the bar and the tint.
- neither: a still row that opens nothing (a fact in a list), or `locked`, one a rule keeps: a
  dashed line and muted words, and nothing answers. A checkbox row a rule keeps (`locked` with a
  `name`) shows its choice in a disabled box; `checked`, it is drawn chosen and still posts its
  `value`.

A `title` in the value face (it hyphenates rather than break a word), a `meta` of facts in mono
capitals, a `line` of text, and `says`: a sentence (a refusal, a warning, what a choice needs) in
the reading face. A `tone` (`warning`, `refused`) tints the row and draws its own mark at the
end (a triangle, an octagon), so it is not colour alone; a refused checkbox is `aria-invalid`.
A checkbox row is named by its title and meta and described by what it says; a link row by its
title, meta and trail, and described by its line and what it says. `lead` (a glyph, a
portrait) and `trail` (a chip, a number) are the game's; the row draws its own marks.

`handle`: a control at the row's start, outside its link or its words (a `Grip`, which moves the
row), in the middle of the row's height, its glyph on the row's own edge. `lifted`: the row is
being moved, and takes the pointer's wash. Without `handle` nothing changes. Not on a checkbox row.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type ListRowTone = 'warning' | 'refused';

	interface ListRowCommon {
		/** The row's name */
		title: string;
		/** Facts, in a short line: "Sporos · Wirephreak", "Link 4" */
		meta?: string;
		/** The row's one line of text (a short description), whole */
		line?: string;
		/** A sentence the row says: a refusal, a warning, what a choice needs */
		says?: string;
		/** A rule keeps it: nothing answers */
		locked?: boolean;
		/** A state that matters, with its mark: a warning, a refusal */
		tone?: ListRowTone;
		/** At the row's start: a glyph, a portrait (not drawn on a checkbox row) */
		lead?: Snippet;
		/** At the row's end, before its mark: a chip, a number */
		trail?: Snippet;
		/** Beside the row, outside its link: what is done to the row itself (Remove, Move up).
		 *  Not on a checkbox row */
		action?: Snippet;
		/** A control at the row's start, outside its link: a `Grip` */
		handle?: Snippet;
		/** The row is being moved */
		lifted?: boolean;
		/** On the link or the checkbox (`data-sveltekit-reload`) */
		[key: `data-${string}`]: string | undefined;
	}

	/** A row that opens something */
	interface ListRowLinkProps extends ListRowCommon {
		/** The row is a link to this address */
		href: string;
		/** The row the screen shows beside the list */
		current?: boolean;
		/** The link leaves this app: the out mark, and `outLabel` */
		out?: boolean;
		/** What a screen reader hears after an out row's name */
		outLabel?: string;
		name?: never;
		value?: never;
		checked?: never;
		onchange?: never;
	}

	/** A row you choose */
	interface ListRowBoxProps extends ListRowCommon {
		/** The row is a checkbox of this name */
		name: string;
		/** The checkbox's value */
		value?: string;
		/** The checkbox is checked */
		checked?: boolean;
		/** Called with the box's new state, after `checked` has changed */
		onchange?: (checked: boolean) => void;
		href?: never;
		current?: never;
		out?: never;
		outLabel?: never;
	}

	/** A row that opens nothing and chooses nothing */
	interface ListRowStillProps extends ListRowCommon {
		href?: never;
		current?: never;
		out?: never;
		outLabel?: never;
		name?: never;
		value?: never;
		checked?: never;
		onchange?: never;
	}

	/** A link, a checkbox or a still row: the props of one kind and no other */
	export type ListRowProps = ListRowLinkProps | ListRowBoxProps | ListRowStillProps;
</script>

<script lang="ts">
	import { OctagonAlert, TriangleAlert } from '../icons/index.js';
	let {
		title,
		meta,
		line,
		says,
		href,
		name,
		value,
		checked = $bindable(false),
		onchange,
		current = false,
		out = false,
		outLabel = 'Leaves the app',
		locked = false,
		tone,
		lead,
		trail,
		action,
		handle,
		lifted = false,
		...passthrough
	}: ListRowProps = $props();

	const id = $props.id();
	const kind = $derived(href !== undefined && !locked ? 'link' : name && !locked ? 'box' : 'still');
	// A checkbox row a rule keeps: its box shows the choice and answers nothing
	const kept = $derived(locked && !!name && href === undefined);
	// A link row is named by its title, its meta and its trail (a chip, a count, where it leaves
	// to), and described by its line and its sentence: a reader who moves from link to link hears
	// the name, not every row's whole text
	const linkName = $derived(
		[`${id}-title`, meta && `${id}-meta`, `${id}-trail`].filter(Boolean).join(' ')
	);
	const linkSays = $derived(
		[line && `${id}-line`, says && `${id}-says`].filter(Boolean).join(' ') || undefined
	);
	const rowClass = $derived([
		'dcg-row',
		tone && `dcg-row--${tone}`,
		kind === 'still' && 'dcg-row--still',
		locked && 'dcg-row--locked'
	]);
</script>

{#snippet text()}
	{#if kind === 'box' || kept}
		<span class="dcg-row__lead" data-dc-lead><span class="dcg-row__square"></span></span>
	{:else if lead}
		<span class="dcg-row__lead dcg-row__lead--glyph" data-dc-lead>{@render lead()}</span>
	{/if}
	<span class="dcg-row__text">
		<span class="dcg-row__title" id="{id}-title" data-dc-title>{title}</span>
		{#if meta}<span class="dcg-row__meta" id="{id}-meta">{meta}</span>{/if}
		{#if line}<span class="dcg-row__line" id="{id}-line" data-dc-running>{line}</span>{/if}
		{#if says}<span class="dcg-row__says" id="{id}-says" data-dc-running>{says}</span>{/if}
	</span>
{/snippet}

{#snippet end()}
	{@const mark = kind !== 'link' ? undefined : current ? 'diamond' : out ? 'out' : 'chevron'}
	{#if trail || tone || mark}
		<span class="dcg-row__trail" id="{id}-trail">
			{#if trail}{@render trail()}{/if}
			{#if tone}
				{@const Mark = tone === 'warning' ? TriangleAlert : OctagonAlert}
				<Mark class="dcg-row__tone" data-dc-mark="tone" />
			{/if}
			{#if mark}<i class="dcg-mark dcg-mark--{mark}" data-dc-mark={mark} aria-hidden="true"
				></i>{/if}
			{#if mark === 'out'}<span class="dcg-row__unseen">{outLabel}</span>{/if}
		</span>
	{/if}
{/snippet}

<li
	class={[
		'dcg-list__item',
		action && kind !== 'box' && 'dcg-list__item--acts',
		handle && kind !== 'box' && 'dcg-list__item--grips',
		lifted && 'dcg-list__item--lifted'
	]}
>
	{#if handle && kind !== 'box'}
		<div class="dcg-row__handle" data-dc="list-row-handle">{@render handle()}</div>
	{/if}{#if kind === 'link'}
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a
			{...passthrough}
			class={rowClass}
			{href}
			aria-current={current ? 'true' : undefined}
			aria-labelledby={linkName}
			aria-describedby={linkSays}
			data-dc="list-row"
			data-dc-focus
		>
			{@render text()}
			{@render end()}
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	{:else if kind === 'box'}
		<label class={rowClass} data-dc="list-row" data-dc-focus="within">
			{@render text()}
			{@render end()}
			<input
				{...passthrough}
				class="dcg-row__box"
				type="checkbox"
				{name}
				{value}
				bind:checked
				onchange={() => onchange?.(checked)}
				aria-labelledby={meta ? `${id}-title ${id}-meta` : `${id}-title`}
				aria-describedby={says ? `${id}-says` : undefined}
				aria-invalid={tone === 'refused' ? 'true' : undefined}
			/>
		</label>
	{:else}
		<div class={rowClass} data-dc="list-row">
			{@render text()}
			{@render end()}
			{#if kept}
				<input
					{...passthrough}
					class="dcg-row__box"
					type="checkbox"
					{checked}
					disabled
					aria-labelledby={meta ? `${id}-title ${id}-meta` : `${id}-title`}
					aria-describedby={says ? `${id}-says` : undefined}
				/>
				<!-- A disabled box posts nothing: a kept choice still does -->
				{#if checked}<input type="hidden" {name} {value} />{/if}
			{/if}
		</div>
	{/if}
	{#if action && kind !== 'box'}
		<div class="dcg-row__action" data-dc="list-row-action">{@render action()}</div>
	{/if}
</li>

<style>
	.dcg-row {
		/* The focus marks stand inside the row: its edges are the panel's */
		--dc-focus-host-edge: calc(-1 * (var(--dc-focus-room) + var(--dc-focus-offset)));
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		/* The words, the lead and the trail start at the row's top, and the line of them is in the
		   middle of a row that is taller than its words: the lead and the end mark stand beside the
		   title's first line, however many lines the row has (L16) */
		align-items: start;
		align-content: center;
		column-gap: var(--dc-space-sm);
		min-block-size: var(--dcg-row-min-height);
		padding: var(--dc-space-sm) var(--dcg-row-padding-inline);
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		box-sizing: border-box;
		color: var(--dc-text-body);
		text-decoration: none;
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	.dcg-list__item:last-child > .dcg-row {
		border-block-end: 0;
	}

	/* A row with an action: the row's link takes the line's room and the action stands at its end,
	   in the middle of the row's height. The line under the row is the item's, under both */
	.dcg-list__item--acts {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
	}

	.dcg-list__item--acts:last-child {
		border-block-end: 0;
	}

	.dcg-list__item--acts > .dcg-row {
		border-block-end: 0;
	}

	.dcg-row__action {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		padding-inline-end: var(--dcg-row-padding-inline);
	}

	/* A row with nothing at its start */
	.dcg-row:not(:has(> .dcg-row__lead)) {
		grid-template-columns: minmax(0, 1fr) auto;
	}

	.dcg-row__lead {
		display: grid;
		place-items: center;
		min-inline-size: var(--dc-space-lg);
		min-block-size: var(--dcg-title-line);
		color: var(--dc-text-muted);
	}

	.dcg-row__text {
		display: flex;
		flex-direction: column;
		/* A title and its meta: the rhythm's smallest step (S5) */
		gap: var(--dcg-gap-meta);
		min-inline-size: 0;
	}

	.dcg-row__title {
		color: var(--dc-text-strong);
		font: var(--dcg-type-value);
		overflow-wrap: break-word;
	}

	.dcg-row__meta {
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	/* The row's one line of text: whole, never cut */
	.dcg-row__line {
		margin-block-start: var(--dc-space-xs);
		color: var(--dc-text-body);
		font: var(--dc-type-small);
		text-wrap: pretty;
		overflow-wrap: break-word;
		/* A line of text no longer than the measure, however wide the row (S7) */
		max-inline-size: var(--dc-measure);
	}

	/* What a row says in a sentence: the reading face in sentence case. The mono capitals of the
	   meta are for facts ("Link 4", "Body Tax 6") */
	.dcg-row__says {
		margin-block-start: var(--dc-space-xs);
		color: var(--dc-text-body);
		font: var(--dc-type-small);
		text-wrap: pretty;
		overflow-wrap: break-word;
		/* A line of text no longer than the measure, however wide the row (S7) */
		max-inline-size: var(--dc-measure);
	}

	.dcg-row__trail {
		display: inline-flex;
		align-items: center;
		gap: var(--dc-space-sm);
		/* The title's line high: a chip a little taller than the line stands out of it evenly, so
		   the chip and the mark stay in the middle of the title's line */
		block-size: var(--dcg-title-line);
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono);
		font-variant-numeric: tabular-nums;
	}

	/* The row's own marks, shapes in the text's colour */
	.dcg-mark {
		display: inline-block;
		flex: none;
		inline-size: var(--dcg-mark-size);
		block-size: var(--dcg-mark-size);
		background: currentColor;
	}

	.dcg-mark--chevron {
		clip-path: var(--dcg-mark-chevron);
	}

	.dcg-mark--diamond {
		clip-path: var(--dcg-mark-diamond);
	}

	.dcg-mark--out {
		clip-path: var(--dc-mark-out-shape);
	}

	.dcg-row__trail > :global(.dcg-row__tone) {
		flex: none;
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		stroke-width: var(--dcg-chip-mark-stroke);
	}

	.dcg-row__unseen {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* Not the current or the chosen row: it keeps its own tint under the pointer (a Chip's way) */
	@media (hover: hover) {
		.dcg-row:not(.dcg-row--still, .dcg-row--locked, [aria-current], :has(:checked)):hover {
			background: color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), transparent);
		}
	}

	.dcg-row:not(.dcg-row--still, .dcg-row--locked):active {
		background: color-mix(in srgb, var(--dc-link) var(--dcg-press-tint), transparent);
	}

	/* Current (the row the pane shows) and chosen (its box is checked): PickOne's chosen tile.
	   A bar at the start, a tint, and a mark that changes shape */
	.dcg-row[aria-current],
	.dcg-row:has(:checked) {
		background: color-mix(in srgb, var(--dc-accent-alt) var(--dc-pick-tint), transparent);
	}

	.dcg-row[aria-current]::before,
	.dcg-row:has(:checked)::before,
	.dcg-row--refused::before {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		inline-size: var(--dc-pick-edge);
		background: var(--dc-rule-accent);
		content: '';
	}

	.dcg-row[aria-current] :is(.dcg-row__trail, .dcg-row__lead) {
		color: var(--dc-text-strong);
	}

	/* A checkbox row's box covers the row, unseen: the square draws it */
	.dcg-row__box {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
		appearance: none;
	}

	.dcg-row__square {
		position: relative;
		box-sizing: border-box;
		inline-size: var(--dc-pick-mark-size);
		block-size: var(--dc-pick-mark-size);
		border-width: var(--dc-pick-mark-border);
		border-style: solid;
		border-color: var(--dc-border-strong);
	}

	.dcg-row:has(:checked) .dcg-row__square {
		border-color: var(--dc-text-strong);
		color: var(--dc-text-strong);
	}

	.dcg-row:has(:checked) .dcg-row__square::before {
		position: absolute;
		inset: 0;
		background: currentColor;
		clip-path: var(--dc-pick-check-shape);
		content: '';
	}

	/* A tone says a state in a mark and in words, and tints the row */
	.dcg-row--warning {
		background: color-mix(in srgb, var(--dc-warning) var(--dcg-tone-tint-warning), transparent);
	}

	.dcg-row--warning :is(.dcg-row__meta, .dcg-row__trail, .dcg-row__says) {
		color: var(--dc-warning);
	}

	/* Refused by the save: the danger bar (a field's error edge) and tint, the octagon. A refused
	   row is most often a chosen one: the refusal's bar and tint are the ones drawn */
	.dcg-row--refused,
	.dcg-row--refused:has(:checked) {
		background: color-mix(in srgb, var(--dc-danger) var(--dcg-tone-tint-danger), transparent);
	}

	.dcg-row.dcg-row--refused::before {
		inline-size: var(--dc-field-error-edge);
		background: var(--dc-danger);
	}

	.dcg-row--refused :is(.dcg-row__meta, .dcg-row__trail, .dcg-row__says) {
		color: var(--dc-danger);
	}

	/* Opens nothing and chooses nothing */
	.dcg-row--still {
		cursor: default;
	}

	/* A rule keeps it: a dashed line and muted words */
	.dcg-row--locked {
		border-block-end-style: dashed;
		cursor: not-allowed;
	}

	.dcg-row--locked .dcg-row__title {
		color: var(--dc-text-muted);
	}

	/* A narrow list: the action stands under the row's words, at the row's start */
	@container (width < 24rem) {
		.dcg-list__item--acts {
			grid-template-columns: minmax(0, 1fr);
		}

		.dcg-row__action {
			justify-content: flex-start;
			padding-inline: var(--dcg-row-padding-inline);
			padding-block-end: var(--dc-space-sm);
		}
	}

	/* Large text on a phone: the row gives its glyph and its padding to the words (the mark at
	   its end, the bar and the tint still say which row is current) */
	@container (width < 15rem) {
		.dcg-row {
			padding-inline: var(--dcg-inset-narrow);
		}

		.dcg-row__action {
			padding-inline: var(--dcg-inset-narrow);
		}

		.dcg-row__lead--glyph {
			display: none;
		}

		.dcg-row:has(> .dcg-row__lead--glyph) {
			grid-template-columns: minmax(0, 1fr) auto;
		}

		/* A chip gives the line to the name and stands under it, with the rest of the trail; the
		   mark at the row's end goes to a second line before it would leave the row */
		.dcg-row:has(> .dcg-row__trail > :global([data-dc='chip'])) {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--dc-space-xs);
		}

		/* A tone's mark does the same, in a row with a tone and in a checkbox row, whose square
		   keeps its column: the words take the line beside it */
		.dcg-row:has(> .dcg-row__trail > :global(.dcg-row__tone)) {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--dc-space-xs);
		}

		.dcg-row:has(> .dcg-row__lead:not(.dcg-row__lead--glyph)):has(> .dcg-row__trail) {
			grid-template-columns: auto minmax(0, 1fr);
			row-gap: var(--dc-space-xs);
		}

		.dcg-row:has(> .dcg-row__lead:not(.dcg-row__lead--glyph)) > .dcg-row__trail {
			grid-column: 2;
		}

		.dcg-row__trail:has(> :global([data-dc='chip'])) {
			block-size: auto;
			flex-wrap: wrap;
			gap: var(--dc-space-xs);
		}

		.dcg-row__trail:has(> :global([data-dc='chip'])) > .dcg-mark {
			margin-inline-start: auto;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-row {
			transition: none;
		}
	}

	/* Forced colours: a current or chosen row in the system's selection colours, every word of it
	   (review 6); the marks in the text's colour, the octagon kept */
	@media (forced-colors: active) {
		.dcg-row[aria-current],
		.dcg-row:has(:checked) {
			forced-color-adjust: none;
			background: var(--dc-control-forced-on);
			color: var(--dc-control-forced-on-text);
		}

		:is(.dcg-row[aria-current], .dcg-row:has(:checked))
			:is(
				.dcg-row__title,
				.dcg-row__meta,
				.dcg-row__line,
				.dcg-row__says,
				.dcg-row__trail,
				.dcg-row__lead,
				.dcg-row__square
			) {
			color: var(--dc-control-forced-on-text);
			border-color: var(--dc-control-forced-on-text);
		}

		.dcg-mark {
			forced-color-adjust: none;
			background: var(--dc-control-forced-line);
		}

		:is(.dcg-row[aria-current], .dcg-row:has(:checked)) .dcg-mark {
			background: var(--dc-control-forced-on-text);
		}
	}

	/* A row with a handle: the handle stands at the row's start, in the middle of its height, and
	   the row takes the rest. The line under the row is the item's, under both */
	.dcg-list__item--grips {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
	}

	.dcg-list__item--grips:last-child {
		border-block-end: 0;
	}

	.dcg-list__item--grips > .dcg-row {
		padding-inline-start: var(--dc-space-xs);
		border-block-end: 0;
	}

	/* The handle's target is a square and a grip's first dots a quarter in from the glyph's own
	   edge: they stand on the row's edge, under the panel's title */
	.dcg-row__handle {
		display: grid;
		margin-inline-start: calc(
			var(--dcg-row-padding-inline) - (var(--dc-target-min) - var(--dcg-icon-size)) / 2 -
				var(--dcg-icon-size) / 4
		);
	}

	/* Quiet until it is used, as the mark at the row's end is */
	.dcg-list__item--grips > .dcg-row__handle :global([data-dc='icon-button']) {
		color: var(--dc-text-muted);
	}

	.dcg-list__item--lifted {
		background: color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), transparent);
	}

	.dcg-list__item--lifted > .dcg-row__handle :global([data-dc='icon-button']) {
		color: var(--dc-text-strong);
	}
</style>
