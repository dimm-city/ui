<!--
@component
Notice: news in a panel. A line (a refusal, a saved form, an operator's view) with the tone's
edge and mark at its start, or, with `block`, a block that fills an empty panel ("Nothing
written yet"), its mark over a `title` and its words, inside a dashed line.

`tone`: `info` (the link colour, by default), `success`, `warning`, `danger`; each draws its own
mark (a circled i, a check, a triangle, an octagon), so a tone is not colour alone; the warning
and the danger tint the line. `mark` replaces the drawn mark with the game's glyph. The words
are `children`, a sentence that may hold a link; `action` follows them (a button). It is not a
live region unless the caller says so: `role="status"` for news that came of what the person
did (Saved), `role="alert"` for a refusal.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type NoticeTone = 'info' | 'success' | 'warning' | 'danger';

	export interface NoticeProps {
		/** The words: a sentence, which may hold a link */
		children: Snippet;
		/** The kind of news; info by default */
		tone?: NoticeTone;
		/** A block that fills an empty panel, rather than a line */
		block?: boolean;
		/** A block's title, over its words */
		title?: string;
		/** What follows the words: a button */
		action?: Snippet;
		/** The game's glyph, in place of the tone's mark */
		mark?: Snippet;
		/** A live region: `status` for news of what was done, `alert` for a refusal */
		role?: 'status' | 'alert';
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let {
		children,
		tone = 'info',
		block = false,
		title,
		action,
		mark,
		role,
		...passthrough
	}: NoticeProps = $props();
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
			<svg viewBox="0 0 24 24">
				{#if tone === 'success'}
					<path d="M4 12.5 9.5 18 20 6.5" />
				{:else if tone === 'warning'}
					<path d="M12 3 22.5 20.5h-21Z M12 9.5v5 M12 17.5h.01" />
				{:else if tone === 'danger'}
					<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8Z M12 7v6.5 M12 16.5h.01" />
				{:else}
					<path d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 1 0 0-19Z M12 11v6 M12 7.5h.01" />
				{/if}
			</svg>
		{/if}
	</span>
	<div class="dcg-notice__words">
		{#if block && title}<p class="dcg-notice__title">{title}</p>{/if}
		<p class="dcg-notice__text">{@render children()}</p>
		{#if action}<div class="dcg-notice__action">{@render action()}</div>{/if}
	</div>
</div>

<style>
	.dcg-notice {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--dc-space-xs) var(--dc-space-sm);
		align-items: start;
		padding: var(--dc-space-sm) var(--dc-space-md);
		border-inline-start: var(--dc-field-error-edge) solid currentColor;
		background: var(--dcg-surface-panel-raised);
		color: var(--dc-link);
	}

	.dcg-notice__mark {
		display: grid;
		margin-block-start: var(--dc-space-xs);
	}

	.dcg-notice__mark > svg {
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-chip-mark-stroke);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dcg-notice__words {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		min-inline-size: 0;
	}

	.dcg-notice__text {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dc-type-small);
		text-wrap: pretty;
		overflow-wrap: break-word;
	}

	.dcg-notice__text :global(a) {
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

	.dcg-notice--block .dcg-notice__mark > svg {
		inline-size: var(--dc-space-xl);
		block-size: var(--dc-space-xl);
	}

	/* The words take the block's width, centred in it, so a long word breaks in its line */
	.dcg-notice--block .dcg-notice__words {
		justify-self: stretch;
	}

	.dcg-notice--block .dcg-notice__action {
		justify-self: center;
		max-inline-size: 100%;
	}

	.dcg-notice__title {
		margin: 0;
		color: var(--dc-text-strong);
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-type-panel-title-tracking);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-notice--block .dcg-notice__text {
		justify-self: center;
		max-inline-size: var(--dc-measure);
		color: var(--dc-text-body);
	}

	/* Large text on a phone: the notice gives its padding to the words, a block's button the line */
	@container (width < 15rem) {
		.dcg-notice {
			padding-inline: var(--dc-space-sm);
		}

		.dcg-notice__action {
			--dc-button-min-width: 100%;
			--dc-button-padding-inline: var(--dc-space-sm);

			justify-self: stretch;
		}
	}
</style>
