<!--
@component
HudCell: one status in a Hud, a label over its value on the LED face. From the Solo RPG's HUD
cells (StabilityCell, KingsCell, CardsCell, TokensCell and the others).

`value` shows as lit digits over faint unlit ones (so a changing number never moves), `max` after
a slash. `fraction` (0 to 1) draws a bar under the value; `foot` puts a game's own row there
instead (four skulls, four suits). The foot is decoration: the value says the same in words.

`tone` colours the label, the value and the bar with a status colour and tints the cell, and
shows a mark (a check, a triangle, an octagon) with a hidden word, so the tone reads without
colour, in forced colours too. A neutral cell has neither. The tone is the caller's to work out
from the value (steady, caution, danger); the cell does not know what a number means.

A screen reader hears the label, then `valueText` (default "9 of 20" or "9") and the tone's word.
The cell is not a live region: see Hud.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type HudTone = 'neutral' | 'success' | 'warning' | 'danger';

	export interface HudCellProps {
		/** What the cell measures ("Stability"); the term a screen reader hears first */
		label: string;
		/** The number (or a word of LED characters, such as "--" before a roll) */
		value: string | number;
		/** The top of the range, shown after a slash */
		max?: string | number;
		/** Unlit digits shown behind the value; by default as many as the max (or the value) has */
		digits?: number;
		/** A status colour, a mark and a hidden word; neutral by default */
		tone?: HudTone;
		/** The word a screen reader hears for the tone; "Good", "Warning" or "Danger" by default */
		toneLabel?: string;
		/** The value in words ("9 of 20, running low"); by default "value of max" or the value */
		valueText?: string;
		/** A bar under the value, filled this far (0 to 1) */
		fraction?: number;
		/** A row of the game's own marks under the value, instead of the bar */
		foot?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let {
		label,
		value,
		max,
		digits,
		tone = 'neutral',
		toneLabel,
		valueText,
		fraction,
		foot,
		...passthrough
	}: HudCellProps = $props();

	const words: Record<Exclude<HudTone, 'neutral'>, string> = {
		success: 'Good',
		warning: 'Warning',
		danger: 'Danger'
	};

	const unlit = $derived('8'.repeat(digits ?? String(max ?? value).length));
	const spoken = $derived(valueText ?? (max === undefined ? `${value}` : `${value} of ${max}`));
	const bar = $derived(fraction === undefined ? undefined : Math.max(0, Math.min(1, fraction)));
</script>

<div {...passthrough} class="dcg-hud-cell dcg-hud-cell--{tone}" data-dc="hud-cell">
	<dt class="dcg-hud-cell__label">
		{#if tone !== 'neutral'}
			<svg class="dcg-hud-cell__mark" data-dc-mark="tone" viewBox="0 0 24 24" aria-hidden="true">
				{#if tone === 'success'}
					<path d="M4 12.5 9.5 18 20 6.5" />
				{:else if tone === 'warning'}
					<path d="M12 3 22.5 20.5h-21Z M12 9.5v5 M12 17.5h.01" />
				{:else}
					<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8Z M12 7v6.5 M12 16.5h.01" />
				{/if}
			</svg>
		{/if}
		{label}
	</dt>
	<dd class="dcg-hud-cell__readout">
		<span class="dcg-hud-cell__value" data-dc-part="value" aria-hidden="true">
			<span class="dcg-hud-cell__led">
				<span class="dcg-hud-cell__unlit">{unlit}</span><span class="dcg-hud-cell__lit">
					{value}
				</span>
			</span>
			{#if max !== undefined}
				<span class="dcg-hud-cell__slash">/</span><span class="dcg-hud-cell__max" data-dc-meta>
					{max}
				</span>
			{/if}
		</span>
		{#if foot}
			<span class="dcg-hud-cell__foot" aria-hidden="true">{@render foot()}</span>
		{:else if bar !== undefined}
			<span class="dcg-hud-cell__bar" aria-hidden="true">
				<span class="dcg-hud-cell__fill" style="transform: scaleX({bar})"></span>
			</span>
		{:else}
			<!-- The foot's room, kept in every cell: the numerals of a row stand on one line (S8) -->
			<span class="dcg-hud-cell__foot" aria-hidden="true"></span>
		{/if}
		<span class="dcg-hud-cell__spoken">
			{spoken}{#if tone !== 'neutral'}. {toneLabel ?? words[tone]}{/if}
		</span>
	</dd>
</div>

<style>
	.dcg-hud-cell {
		--dcg-hud-tone: var(--dc-text-strong);
		--dcg-hud-tint: 0%;

		position: relative;
		display: grid;
		grid-template-rows: auto 1fr;
		justify-items: center;
		min-width: 0;
		margin-inline-start: calc(-1 * var(--dcg-dialog-divider-width));
		padding: var(--dc-space-sm) var(--dc-space-xs);
		row-gap: var(--dc-space-xs);
		border-inline-start: var(--dcg-dialog-divider-width) solid var(--dcg-dialog-divider);
		background: color-mix(in srgb, var(--dcg-hud-tone) var(--dcg-hud-tint), transparent);
		transition: background-color var(--dc-dur-overlay) var(--dc-ease-enter);
	}

	/* The night's hairline is white at 14%: in a theme the cell takes the theme's border */
	:global([data-dc-theme]) .dcg-hud-cell {
		border-inline-start-color: var(--dc-border);
	}

	/* The night's divider is invisible on a light surface: in a theme a bar's track is the body text at 55%, 3:1 against the cell */
	:global([data-dc-theme]) .dcg-hud-cell__bar {
		background: color-mix(in srgb, var(--dc-text-body) 55%, transparent);
	}

	.dcg-hud-cell--success {
		--dcg-hud-tone: var(--dc-success);
	}

	.dcg-hud-cell--warning {
		--dcg-hud-tone: var(--dc-warning);
		--dcg-hud-tint: 6%;
	}

	.dcg-hud-cell--danger {
		--dcg-hud-tone: var(--dc-danger);
		--dcg-hud-tint: 10%;
	}

	/* The label: the label role, in the tone's colour once it has one */
	.dcg-hud-cell__label {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0 var(--dc-space-xs);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		color: var(--dcg-hud-label-color, var(--dc-text-body));
		text-align: center;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	.dcg-hud-cell:not(.dcg-hud-cell--neutral) .dcg-hud-cell__label {
		color: var(--dcg-hud-tone);
	}

	.dcg-hud-cell__mark {
		flex: none;
		width: var(--dcg-tone-mark-size);
		height: var(--dcg-tone-mark-size);
		fill: none;
		stroke: currentColor;
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* The value over the foot's row, which every cell keeps (empty, a bar or the game's marks), so
	   the numerals of the cells on a row stand on one baseline (S8) */
	.dcg-hud-cell__readout {
		display: grid;
		grid-template-rows: auto var(--dcg-hud-foot-height);
		justify-items: center;
		align-items: center;
		align-content: end;
		gap: var(--dc-space-xs);
		min-width: 0;
		margin: 0;
	}

	/* The value: lit digits over faint unlit ones, so a number never shifts as it changes; no glow */
	.dcg-hud-cell__value {
		display: inline-flex;
		align-items: baseline;
		white-space: nowrap;
		color: var(--dcg-hud-tone);
		transition: color var(--dc-dur-overlay) var(--dc-ease-enter);
	}

	.dcg-hud-cell__led {
		position: relative;
		display: inline-block;
		font: var(--dcg-type-hud-value);
	}

	.dcg-hud-cell__unlit {
		opacity: 0.1;
	}

	.dcg-hud-cell__lit {
		position: absolute;
		inset: 0;
		text-align: right;
	}

	.dcg-hud-cell__slash,
	.dcg-hud-cell__max {
		color: var(--dc-text-muted);
	}

	.dcg-hud-cell__slash {
		margin-inline: var(--dc-hairline-width);
		font: var(--dcg-type-hud-slash);
	}

	.dcg-hud-cell__max {
		font: var(--dcg-type-hud-max);
	}

	/* The foot: a bar, or the game's own row of marks, on one line in every cell */
	.dcg-hud-cell__foot {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--dc-space-xs);
		min-height: var(--dcg-hud-foot-height);
		max-width: 100%;
	}

	.dcg-hud-cell__bar {
		position: relative;
		width: min(100%, var(--dcg-hud-bar-width));
		height: 4px;
		overflow: hidden;
		border-radius: var(--dcg-radius-tight);
		background: var(--dcg-dialog-divider);
	}

	.dcg-hud-cell__fill {
		position: absolute;
		inset: 0;
		transform-origin: left center;
		background: var(--dcg-hud-tone);
		transition: transform var(--dc-dur-overlay) var(--dc-ease-enter);
	}

	/* The words a screen reader hears: heard, not seen */
	.dcg-hud-cell__spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-hud-cell,
		.dcg-hud-cell__value,
		.dcg-hud-cell__fill {
			transition: none;
		}
	}

	/* Forced colours: the system text colour for every part (the mark's shape says the tone), the
	   unlit digits gone but still holding the value's width, the bar's track an outline */
	@media (forced-colors: active) {
		.dcg-hud-cell__unlit {
			visibility: hidden;
		}

		.dcg-hud-cell__bar {
			border-width: var(--dc-hairline-width);
			border-style: solid;
			border-color: var(--dc-control-forced-line);
			background: var(--dc-control-forced-off);
		}

		.dcg-hud-cell__fill {
			background: var(--dc-control-forced-line);
		}
	}
</style>
