<!--
@component
Notice: news in a panel. A line (a refusal, a saved form, an operator's view) with the tone's
edge and mark at its start, or, with `block`, a block that fills an empty panel ("Nothing
written yet"), its mark over a `title` and its words, inside a dashed line.

`tone`: `info` (the link colour, by default), `success`, `warning`, `danger`; each draws its own
mark (a circled i, a check, a triangle, an octagon), so a tone is not colour alone; the warning
and the danger tint the line. `mark` replaces the drawn mark with the game's glyph. The words
are `children`, a sentence that may hold a link. A block has words alone: the button that makes
the first thing stands in its panel's head (Panel's `action`). It is not a live region unless the caller says so: `role="status"` for news that came of what the person
did (Saved), `role="alert"` for a refusal.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type NoticeTone = 'info' | 'success' | 'warning' | 'danger';

	export interface NoticeProps {
		/** The words: a sentence, which may hold a link. Phrasing content only (words, a link,
		 * `strong`): it stands in a paragraph */
		children: Snippet;
		/** The kind of news; info by default */
		tone?: NoticeTone;
		/** A block that fills an empty panel, rather than a line */
		block?: boolean;
		/** A block's title, over its words */
		title?: string;
		/** The game's glyph, in place of the tone's mark */
		mark?: Snippet;
		/** A live region: `status` for news of what was done, `alert` for a refusal */
		role?: 'status' | 'alert';
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import { Check, Info, OctagonAlert, TriangleAlert } from '../icons/index.js';
	let {
		children,
		tone = 'info',
		block = false,
		title,
		mark,
		role,
		...passthrough
	}: NoticeProps = $props();

	/** Each tone's mark */
	const marks = { info: Info, success: Check, warning: TriangleAlert, danger: OctagonAlert };
</script>

<div
	{...passthrough}
	class={['dcg-notice', `dcg-notice--${tone}`, block && 'dcg-notice--block']}
	data-dc="notice"
	{role}
>
	<span class="dcg-notice__mark" aria-hidden="true">
		{#if mark}
			{@render mark()}
		{:else}
			{@const Mark = marks[tone]}
			<Mark />
		{/if}
	</span>
	<div class="dcg-notice__words">
		{#if block && title}<p class="dcg-notice__title">{title}</p>{/if}
		<p class="dcg-notice__text">{@render children()}</p>
	</div>
</div>

<style>
	.dcg-notice {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--dc-space-xs) var(--dc-space-sm);
		align-items: start;
		/* Its words on the surface's inset, the edge counted in it (S2) */
		padding: var(--dc-space-sm) var(--dcg-inset);
		padding-inline-start: calc(var(--dcg-inset) - var(--dc-field-error-edge));
		border-inline-start: var(--dc-field-error-edge) solid currentColor;
		background: var(--dcg-surface-panel-raised);
		color: var(--dc-link);
	}

	.dcg-notice__mark {
		display: grid;
		margin-block-start: var(--dc-space-xs);
	}

	.dcg-notice__mark > :global(svg) {
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		stroke-width: var(--dcg-chip-mark-stroke);
	}

	.dcg-notice__words {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
	}

	.dcg-notice__text {
		/* No line longer than the measure (S7) */
		/* A button in the words (its label does not wrap by itself) shrinks to the notice, as a
		   long word does, and never widens it */
		max-inline-size: min(var(--dc-measure), 100%);
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dc-type-small);
		text-wrap: pretty;
		overflow-wrap: break-word;
	}

	/* The words' own links only: a kit piece that is a link (a Button, a QuietLink) keeps the
	   look it draws, which this rule's weight would otherwise beat */
	.dcg-notice__text :global(a:not([data-dc])) {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	.dcg-notice--success {
		color: var(--dc-success);
	}

	.dcg-notice--warning {
		color: var(--dc-warning);
		background: color-mix(
			in srgb,
			var(--dc-warning) var(--dcg-tone-tint-warning),
			var(--dcg-surface-panel-raised)
		);
	}

	.dcg-notice--danger {
		color: var(--dc-danger);
		background: color-mix(
			in srgb,
			var(--dc-danger) var(--dcg-tone-tint-danger),
			var(--dcg-surface-panel-raised)
		);
	}

	/* A block fills an empty panel: the mark over the title and the words, in a dashed line */
	.dcg-notice--block {
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		gap: var(--dc-space-sm);
		padding: var(--dc-space-xl) var(--dc-space-md);
		border-width: var(--dc-hairline-width);
		border-style: dashed;
		border-color: var(--dc-border-strong);
		background: none;
		color: var(--dc-text-muted);
		text-align: center;
	}

	.dcg-notice--block .dcg-notice__mark {
		margin: 0;
	}

	.dcg-notice--block .dcg-notice__mark > :global(svg) {
		inline-size: var(--dc-space-xl);
		block-size: var(--dc-space-xl);
	}

	/* The words take the block's width, centred in it, so a long word breaks in its line */
	.dcg-notice--block .dcg-notice__words {
		justify-self: stretch;
	}

	.dcg-notice__title {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-notice--block .dcg-notice__text {
		justify-self: center;
		max-inline-size: min(var(--dc-measure), 100%);
		color: var(--dc-text-body);
	}

	/* Large text on a phone: the notice gives its padding to the words */
	@container (width < 15rem) {
		.dcg-notice {
			padding-inline: var(--dcg-inset-narrow);
		}
	}
</style>
