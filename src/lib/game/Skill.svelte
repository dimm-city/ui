<!--
@component
Skill: a skill card. A tab with the skill's name and its tier, stood over a body with the
skill's flavor line, its abilities and its closing line, in the specialty's colours and cuts.

Set the specialty on the card or any ancestor (`data-dc-specialty="augmerc"`): the tab takes the
specialty's mid fill and shape, the tier pill its chip colours, the body its silhouette and its
outline, and the closing line its band colour. With none the tab is the book's near-black bar
and the body a rectangle.

`title`: the skill's name, drawn as a heading of `level` (4 by default). `tier`: the pill at the
tab's end ("Tier 2"). `flavor`: the italic line, with its quote mark. `kicker`: the closing line,
stuck at the card's foot like a sticker. The body is `children`: `Ability` lines and
paragraphs.

Ported from the plugin's `skill` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SkillProps {
		/** The skill's name, the tab's heading */
		title: string;
		/** The pill at the tab's end: "Tier 2" */
		tier?: string;
		/** The heading level of the name; 4 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** The italic line under the tab, with its quote mark */
		flavor?: string;
		/** The closing line, stuck at the card's foot */
		kicker?: string;
		/** The abilities and paragraphs */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';

	let { title, tier, level = 4, flavor, kicker, children, ...passthrough }: SkillProps = $props();
</script>

<div {...passthrough} class="dcg-skill" data-dc="skill">
	<div class="dcg-skill__tab">
		<Sheet
			flat
			shape="var(--dcg-spec-tab-shape, none)"
			fill="var(--dcg-spec-mid, var(--dcg-fill-ink))"
			line="var(--dcg-spec-line, var(--dcg-sheet-line))"
			data-dc-part="tab"
		>
			<div class="dcg-skill__tab-in">
				<svelte:element this={`h${level}`} class="dcg-skill__name">{title}</svelte:element>
				{#if tier}<span class="dcg-skill__tier">{tier}</span>{/if}
			</div>
		</Sheet>
	</div>
	<Sheet
		shape="var(--dcg-spec-body-shape, none)"
		line="var(--dcg-spec-line, var(--dcg-sheet-line))"
		data-dc-part="body"
	>
		<div class="dcg-skill__body">
			{#if flavor}<p class="dcg-skill__flavor">{flavor}</p>{/if}
			{@render children()}
			{#if kicker}<p class="dcg-skill__kicker">{kicker}</p>{/if}
		</div>
	</Sheet>
</div>

<style>
	.dcg-skill {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-inline-size: 0;
	}

	/* The tab stands over the body's top edge and its foot joins the body's line */
	.dcg-skill__tab {
		position: relative;
		z-index: var(--dcg-z-page);
		display: flex;
		margin-inline-start: var(--dcg-skill-tab-offset);
		margin-block-end: calc(-1 * var(--dcg-sheet-line-width));
		min-inline-size: 0;
	}

	.dcg-skill__tab > :global(.dcg-sheet) {
		max-inline-size: calc(100% - var(--dcg-skill-tab-offset));
	}

	.dcg-skill__tab-in {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-xs) var(--dc-space-sm);
		/* The deepest tab cut is 15px: the words stand clear of it */
		padding: var(--dc-space-xs) var(--dc-space-lg) var(--dc-space-xs) var(--dc-space-md);
		color: var(--dcg-spec-on-mid, var(--dcg-on-fill-ink));
	}

	.dcg-skill__name {
		min-inline-size: 0;
		margin: 0;
		font: var(--dcg-type-panel-title);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		overflow-wrap: break-word;
	}

	.dcg-skill__tier {
		padding: 0 var(--dc-space-sm);
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: var(--dcg-spec-chip-edge, var(--dcg-on-fill-ink));
		border-radius: var(--dcg-skill-pill-radius);
		background: var(--dcg-spec-chip-fill, var(--dcg-on-fill-ink));
		color: var(--dcg-spec-chip-text, var(--dcg-fill-ink));
		font: var(--dcg-type-skill-ap);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		white-space: nowrap;
	}

	.dcg-skill__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		/* The foot's cut is up to 12px deep and the top's 18px: the words stand clear of both. The side
		   padding stops growing with the reader's text size where the card is narrow (at 320px it is
		   what it is at the default size), so the words keep their room */
		padding: var(--dc-space-lg) min(var(--dc-space-md), 5.5%);
		min-inline-size: 0;
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}

	/* A paragraph that is a piece of its own (data-dc: the die call) keeps its own margins */
	.dcg-skill__body > :global(p:where(:not([data-dc]))) {
		margin: 0;
		overflow-wrap: break-word;
	}

	/* The flavor line: italic, in the specialty's ink, behind a quote mark drawn as two slanted bars */
	.dcg-skill__flavor {
		--_ink: var(--dcg-spec-ink, var(--dc-link));
		padding-inline-start: var(--dcg-skill-quote-indent);
		background-image: linear-gradient(
			105deg,
			transparent 0 12%,
			var(--_ink) 12% 42%,
			transparent 42% 56%,
			var(--_ink) 56% 86%,
			transparent 86%
		);
		background-repeat: no-repeat;
		background-position: left 0.05em top 0.5em;
		background-size: var(--dcg-skill-quote-size) 0.78em;
		color: var(--_ink);
		font: var(--dc-type-small);
		font-style: italic;
	}

	.dcg-skill__flavor:dir(rtl) {
		background-position: right 0.05em top 0.5em;
	}

	/* The closing line: a sticker in the specialty's band colour, tilted, set in from the right */
	.dcg-skill__body > .dcg-skill__kicker {
		inline-size: fit-content;
		max-inline-size: 86%;
		margin-block-start: var(--dc-space-sm);
		margin-inline-start: auto;
		margin-inline-end: var(--dc-space-md);
		padding: var(--dc-space-xs) var(--dc-space-md);
		border-width: var(--dcg-sheet-line-width);
		border-style: solid;
		border-color: var(--dcg-sheet-line);
		background: var(--dcg-spec-band, var(--dcg-fill-ink));
		color: var(--dcg-spec-on-band, var(--dcg-on-fill-ink));
		box-shadow: var(--dcg-skill-ap-shadow-offset) var(--dcg-skill-ap-shadow-offset) 0
			var(--dcg-sheet-shadow);
		font: var(--dcg-type-value);
		transform: rotate(var(--dcg-skill-sticker-tilt));
	}

	/* On a phone the tab gives its words the room: the cut still stands clear, a word is not split */
	@media (max-width: 600px) {
		.dcg-skill__tab-in {
			padding-inline: var(--dc-space-sm) var(--dc-space-md);
		}
	}

	@media (forced-colors: active) {
		.dcg-skill__tab-in {
			border: var(--dcg-dialog-forced-border);
		}

		.dcg-skill__tier {
			border-color: currentColor;
		}

		.dcg-skill__flavor {
			background-image: none;
			padding-inline-start: 0;
		}
	}
</style>
