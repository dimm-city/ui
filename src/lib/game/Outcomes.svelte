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
	import './book.css';

	let { outcomes, title = 'Outcomes', level = 3, ...passthrough }: OutcomesProps = $props();

	const id = $props.id();

	/** What each band is called and rolls on a d20 */
	const defaults: Record<OutcomeKind, { label: string; roll: string }> = {
		crit: { label: 'Triumph', roll: '20' },
		hit: { label: 'Success', roll: '11–19' },
		mixed: { label: 'Hard Choice', roll: '6–10' },
		miss: { label: 'Failure', roll: '2–5' },
		fail: { label: 'Catastrophe', roll: '1' }
	};
</script>

<div
	{...passthrough}
	class="dc-outcomes"
	data-dc="outcomes"
	role="group"
	aria-labelledby="{id}-label"
>
	<svelte:element this={`h${level}`} class="dc-outcomes-label" id="{id}-label">
		{title}
	</svelte:element>
	{#each outcomes as outcome, i (i)}
		<div class={['dc-outcome-row', outcome.kind]}>
			<span class={['dc-outcome-key', `tier-${outcome.kind}`]}>
				<span class="dc-outcome-name">{outcome.label ?? defaults[outcome.kind].label}</span>
				<span class="dc-outcome-roll">{outcome.roll ?? defaults[outcome.kind].roll}</span>
			</span>
			<span class="dc-outcome-text">{outcome.text}</span>
		</div>
	{/each}
</div>
