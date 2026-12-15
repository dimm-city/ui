<!--
@component
Chip: a state in one or two words, in a small box (YOURS, SHARED, DRAFT). The mono face in
capitals on one line, the box's line in the text's colour.

`tone` says what kind of state: none (neutral, the muted text), `info` (the strong text: a state to note),
`chosen` (strong text, the accent edge and the chosen tint), `warning`, `danger`, and `draft`
(a dashed line: not out in the open yet). The three that matter draw their own mark (a check, a
triangle, an octagon, as `HudCell`'s), so the state does not rest on colour; in forced colours
the system's text draws the words, the line and the mark, and a draft's line stays dashed. The
words say the state; the mark is decoration.

With `onclick` it is a button (`type="button"`) in the same look, a whole target high, with the
focus marks and a hover tint: a suggestion a press puts in a field (the book's rows under a
Combobox). `pressed` makes it a toggle (`aria-pressed`): pressed, it is drawn chosen, with the
check. Without `onclick` it is a state, never a control.
-->
<script lang="ts" module>
	export type ChipTone = 'info' | 'chosen' | 'warning' | 'danger' | 'draft';

	interface ChipCommon {
		/** The state, in a word or two */
		label: string;
		/** The kind of state; neutral by default */
		tone?: ChipTone;
		[key: `data-${string}`]: string | undefined;
	}

	/** A state: words in a box */
	interface ChipState extends ChipCommon {
		onclick?: never;
		pressed?: never;
	}

	/** A suggestion a press takes: a button */
	interface ChipPress extends ChipCommon {
		/** What a press does (fills a field with the chip's words) */
		onclick: (event: MouseEvent) => void;
		/** A toggle: pressed is drawn chosen, with its check (`aria-pressed`) */
		pressed?: boolean;
	}

	/** A state, or with `onclick` a button */
	export type ChipProps = ChipState | ChipPress;
</script>

<script lang="ts">
	let { label, tone, onclick, pressed, ...passthrough }: ChipProps = $props();

	const look = $derived(pressed ? 'chosen' : tone);
	const chipClass = $derived([
		'dcg-chip',
		onclick && 'dcg-chip--press',
		look && `dcg-chip--${look}`
	]);
</script>

{#snippet words()}
	{#if look === 'chosen' || look === 'warning' || look === 'danger'}
		<svg class="dcg-chip__mark" data-dc-mark="tone" viewBox="0 0 24 24" aria-hidden="true">
			{#if look === 'chosen'}
				<path d="M4 12.5 9.5 18 20 6.5" />
			{:else if look === 'warning'}
				<path d="M12 3 22.5 20.5h-21Z M12 9.5v5 M12 17.5h.01" />
			{:else}
				<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8Z M12 7v6.5 M12 16.5h.01" />
			{/if}
		</svg>
	{/if}{label}
{/snippet}

{#if onclick}
	<button
		{...passthrough}
		type="button"
		class={chipClass}
		{onclick}
		aria-pressed={pressed}
		data-dc="chip"
		data-dc-focus
	>
		{@render words()}
	</button>
{:else}
	<span {...passthrough} class={chipClass} data-dc="chip">{@render words()}</span>
{/if}

<style>
	/* A grid, its words in a track that is as wide as they are where there is room and gives way
	   where there is not: a word then wraps, and breaks only where no line holds it */
	.dcg-chip {
		display: inline-grid;
		grid-template-columns: minmax(0, max-content);
		align-items: center;
		gap: var(--dc-space-xs);
		min-block-size: var(--dc-space-lg);
		box-sizing: border-box;
		padding: var(--dcg-chip-padding);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: currentColor;
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		max-inline-size: 100%;
		overflow-wrap: break-word;
	}

	.dcg-chip:has(> svg) {
		grid-template-columns: auto minmax(0, max-content);
	}

	/* A suggestion a press takes: a whole target high, its words where a state's are */
	.dcg-chip--press {
		/* Pressable: the link colour (C1) */
		color: var(--dc-link);
		min-block-size: var(--dc-target-min);
		min-inline-size: var(--dc-target-min);
		margin: 0;
		background: none;
		text-align: start;
		cursor: pointer;
		transition: background-color var(--dc-dur-state) ease-out;
	}

	@media (hover: hover) {
		.dcg-chip--press:not([aria-pressed='true']):hover {
			background: color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), transparent);
		}
	}

	.dcg-chip--press:not([aria-pressed='true']):active {
		background: color-mix(in srgb, var(--dc-link) var(--dcg-press-tint), transparent);
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-chip--press {
			transition: none;
		}
	}

	/* A state to note (Shared, Public): the strong text, neutral; the link colour is for what can
	   be pressed (the finish, C1) */
	.dcg-chip--info {
		color: var(--dc-text-strong);
	}

	.dcg-chip--chosen {
		color: var(--dc-text-strong);
		border-color: var(--dc-rule-accent);
		background: color-mix(in srgb, var(--dc-accent-alt) var(--dc-pick-tint), transparent);
	}

	.dcg-chip--warning {
		color: var(--dc-warning);
	}

	.dcg-chip--danger {
		color: var(--dc-danger);
	}

	/* Draft, Private: not out in the open yet */
	.dcg-chip--draft {
		border-style: dashed;
	}

	.dcg-chip__mark {
		flex: none;
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-chip-mark-stroke);
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
