<!--
@component
Outcomes: the outcome ladder every roll resolves against, five bands from the best to the worst.
A cut plate with a dark head (`title`, "Outcomes" by default, a heading at `level`) over one band
per row: a coloured key cell holding the roll and the band's name, then the band's words.

`outcomes`: the bands, in the order they are read. Each has a `kind` (`crit`, `hit`, `mixed`,
`miss`, `fail`), which sets its colour and its default name (Triumph, Success, Hard Choice,
Failure, Catastrophe) and its default roll (20, 11-19, 6-10, 2-5, 1, a d20's); `roll` and `label`
replace those for another die. `text` is what happens. The band is told by its name and its place,
not by colour alone.

Ported from the plugin's `outcome` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	export type OutcomeKind = 'crit' | 'hit' | 'mixed' | 'miss' | 'fail';

	export interface Outcome {
		/** Which band: sets its colour, and its name and roll unless they are given */
		kind: OutcomeKind;
		/** The roll that lands in the band, "11–19"; a d20's by default */
		roll?: string;
		/** The band's name; Triumph, Success, Hard Choice, Failure or Catastrophe by default */
		label?: string;
		/** What happens, in a sentence */
		text: string;
	}

	export interface OutcomesProps {
		/** The bands, in the order they are read, best first */
		outcomes: Outcome[];
		/** The head's words; "Outcomes" by default */
		title?: string;
		/** The head's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let { outcomes, title = 'Outcomes', level = 3, ...passthrough }: OutcomesProps = $props();

	const headingId = $props.id();

	/** What each band is called and rolls on a d20 */
	const defaults: Record<OutcomeKind, { label: string; roll: string }> = {
		crit: { label: 'Triumph', roll: '20' },
		hit: { label: 'Success', roll: '11–19' },
		mixed: { label: 'Hard Choice', roll: '6–10' },
		miss: { label: 'Failure', roll: '2–5' },
		fail: { label: 'Catastrophe', roll: '1' }
	};
</script>

<div {...passthrough} class="dcg-outcomes" data-dc="outcomes">
	<Sheet shape="var(--dcg-outcomes-shape)">
		<div class="dcg-outcomes__plate">
			<svelte:element this={`h${level}`} class="dcg-outcomes__head" id={headingId}>
				{title}
			</svelte:element>
			<ol class="dcg-outcomes__list" aria-labelledby={headingId}>
				{#each outcomes as outcome, i (i)}
					<li class={['dcg-outcomes__band', `dcg-outcomes__band--${outcome.kind}`]}>
						<p class="dcg-outcomes__key">
							<span class="dcg-outcomes__roll">{outcome.roll ?? defaults[outcome.kind].roll}</span>
							<span class="dcg-outcomes__name">
								{outcome.label ?? defaults[outcome.kind].label}
							</span>
						</p>
						<p class="dcg-outcomes__text">{outcome.text}</p>
					</li>
				{/each}
			</ol>
		</div>
	</Sheet>
</div>

<style>
	.dcg-outcomes {
		min-inline-size: 0;
		padding-inline-end: var(--dcg-sheet-shadow-x);
		padding-block-end: var(--dcg-sheet-shadow-y);
	}

	/* The plate follows the sheet's cut, so no fill reaches past the line */
	.dcg-outcomes__plate {
		clip-path: var(--dcg-outcomes-shape);
	}

	.dcg-outcomes__head {
		margin: 0;
		padding: var(--dc-space-sm) var(--dcg-inset);
		background: var(--dcg-fill-ink);
		border-block-end: var(--dcg-outcomes-head-rule-width) solid var(--dcg-hue-cyan-fill);
		color: var(--dcg-on-fill-ink);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-outcomes__list {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.dcg-outcomes__band {
		--_fill: var(--dcg-fill-ink);
		--_on: var(--dcg-on-fill-ink);
		display: grid;
		grid-template-columns: var(--dcg-outcomes-key-col) minmax(0, 1fr);
		border-block-start: var(--dc-hairline-width) solid var(--dcg-line);
		color: var(--dc-text-body);
	}

	.dcg-outcomes__band:first-child {
		border-block-start: 0;
	}

	.dcg-outcomes__band--crit {
		--_fill: var(--dcg-hue-green-fill);
		--_on: var(--dcg-hue-green-on);
	}

	.dcg-outcomes__band--hit {
		--_fill: var(--dcg-hue-lime-fill);
		--_on: var(--dcg-hue-lime-on);
	}

	.dcg-outcomes__band--mixed {
		--_fill: var(--dcg-hue-yellow-fill);
		--_on: var(--dcg-hue-yellow-on);
	}

	.dcg-outcomes__band--miss {
		--_fill: var(--dcg-hue-red-fill);
		--_on: var(--dcg-hue-red-on);
	}

	/* The key: the band's colour, its roll over its name, centred */
	.dcg-outcomes__key {
		display: flex;
		flex-direction: column;
		/* Stretched, so a word the key cannot hold breaks in it; the words are centred */
		align-items: stretch;
		justify-content: center;
		gap: var(--dc-space-xs);
		min-inline-size: 0;
		margin: 0;
		/* No side padding: the words are centred in a column wider than they are, and where it is
		   not (a phone with large text) they need all of it */
		padding: var(--dc-space-sm) 0;
		background: var(--_fill);
		color: var(--_on);
		text-align: center;
	}

	.dcg-outcomes__roll {
		font: var(--dcg-type-name);
		/* A range that the key cannot hold breaks at its dash, not out of the band */
		overflow-wrap: break-word;
	}

	.dcg-outcomes__name {
		font: var(--dc-type-label);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	/* The band's edge: a rule in its colour between the key and the words */
	.dcg-outcomes__text {
		display: flex;
		align-items: center;
		min-inline-size: 0;
		margin: 0;
		padding: var(--dc-space-sm) var(--dcg-inset);
		border-inline-start: var(--dcg-outcomes-head-rule-width) solid var(--_fill);
		background: var(--dcg-surface-panel);
		font: var(--dc-type-small);
		overflow-wrap: break-word;
	}

	/* A phone's width: no size container, which would have no width of its own where the parent
	   sizes to its content (a flex item, a float) */
	@media (max-width: 30rem) {
		.dcg-outcomes__text {
			padding-inline: var(--dcg-inset-narrow);
		}
	}

	@media (forced-colors: active) {
		.dcg-outcomes__plate {
			clip-path: none;
		}

		.dcg-outcomes__key {
			border-inline-end: var(--dcg-outcomes-head-rule-width) solid currentColor;
		}
	}
</style>
