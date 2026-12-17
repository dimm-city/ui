<!--
@component
SkillChain: a learning path, the book's chain of skills. A shaped shell holding a title band, a
line of intro, the skills' names as a numbered chain of stickers with a » between them, and then
the skill cards themselves (`children`).

`title` is the path's name, a heading of `level` (3 by default); `code` is the sticker at its start
("AM-1"). `intro` is one line in italics under the band. `steps` are the skills' names in order:
drawn as an ordered list, each sticker numbered, so the order is told by the numbers and the »,
not by colour. Set a specialty (`data-dc-specialty="augmerc"`, on the chain or above it) and the
shell takes that specialty's silhouette, its band takes its colour, rule, ticks and facet, and the
stickers its dark chip; with none the shell is a rectangle and the band the book's near-black bar.

Ported from the plugin's `learning-path` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SkillChainProps {
		/** The path's name, in the title band */
		title: string;
		/** The path's sticker, at the start of the band ("AM-1") */
		code?: string;
		/** The title's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** One line under the band, in italics */
		intro?: string;
		/** The skills' names, in order: the numbered chain of stickers */
		steps?: string[];
		/** The skill cards, under the chain */
		children?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import Sheet from './Sheet.svelte';
	import SpecialtyBand from './SpecialtyBand.svelte';

	let {
		title,
		code,
		level = 3,
		intro,
		steps,
		children,
		...passthrough
	}: SkillChainProps = $props();
</script>

<div {...passthrough} class="dcg-chain" data-dc="skill-chain">
	<Sheet
		shape="var(--dcg-spec-shell-shape, none)"
		line="var(--dcg-spec-line, var(--dcg-sheet-line))"
	>
		<SpecialtyBand {level}>
			{#if code}<span class="dcg-chain__code">{code}</span>{/if}<span class="dcg-chain__title">
				{title}
			</span>
		</SpecialtyBand>
		{#if intro || steps?.length || children}
			<div class="dcg-chain__body">
				{#if intro}<p class="dcg-chain__intro">{intro}</p>{/if}
				{#if steps?.length}
					<ol class="dcg-chain__steps">
						{#each steps as step, i (i)}
							<li class="dcg-chain__step"><span class="dcg-chain__no">{i + 1}</span> {step}</li>
						{/each}
					</ol>
				{/if}
				{#if children}<div class="dcg-chain__skills">{@render children()}</div>{/if}
			</div>
		{/if}
	</Sheet>
</div>

<style>
	.dcg-chain {
		min-inline-size: 0;
		/* The shadow and the outline reach a little past the shell */
		padding-inline-end: var(--dc-space-xs);
		padding-block-end: var(--dc-space-xs);
	}

	/* The path's code: a dark sticker stuck on the band, a little crooked */
	.dcg-chain__code {
		display: inline-block;
		padding: var(--dc-space-xs) var(--dc-space-sm);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-spec-chip-edge, var(--dcg-on-fill-ink));
		background: var(--dcg-spec-dark, var(--dcg-fill-ink));
		box-shadow: var(--dcg-chain-sticker-offset) var(--dcg-chain-sticker-offset) 0
			var(--dcg-sheet-shadow);
		color: var(--dcg-spec-on-mid, var(--dcg-on-fill-ink));
		font: var(--dcg-type-chain-chip);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		margin-inline-end: var(--dc-space-sm);
		transform: rotate(var(--dcg-chain-code-tilt));
		vertical-align: middle;
	}

	.dcg-chain__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-sm);
		padding: var(--dc-space-sm) var(--dcg-inset) var(--dc-space-lg);
		color: var(--dc-text-body);
	}

	.dcg-chain__intro {
		margin: 0;
		padding-inline-start: var(--dc-space-sm);
		border-inline-start: var(--dcg-chain-rail-width) solid var(--dcg-spec-accent, var(--dc-accent));
		color: var(--dc-text-body);
		font: var(--dc-type-small);
		font-style: italic;
		overflow-wrap: break-word;
	}

	/* The chain: each » belongs to the sticker before it, so a wrap falls between a sticker with
	   its » and the next sticker, and the last has none */
	.dcg-chain__steps {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-sm) 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.dcg-chain__step {
		position: relative;
		min-inline-size: 0;
		max-inline-size: 100%;
		box-sizing: border-box;
		margin-inline-end: var(--dcg-chain-arrow-width);
		padding: var(--dc-space-xs) var(--dc-space-sm);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-spec-mid, var(--dc-border-strong));
		background: var(--dcg-spec-dark, var(--dcg-fill-ink));
		box-shadow: var(--dcg-chain-sticker-offset) var(--dcg-chain-sticker-offset) 0
			var(--dcg-sheet-shadow);
		color: var(--dcg-spec-on-mid, var(--dcg-on-fill-ink));
		font: var(--dcg-type-chain-chip);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
		overflow-wrap: break-word;
		transform: rotate(var(--dcg-chain-tilt));
	}

	.dcg-chain__step:last-child {
		margin-inline-end: 0;
	}

	.dcg-chain__step:not(:last-child)::after {
		content: '»' / '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 100%;
		inline-size: var(--dcg-chain-arrow-width);
		color: var(--dcg-spec-ink, var(--dc-link));
		font: var(--dcg-type-chain-chip);
		text-align: center;
		transform: translateY(-50%);
	}

	.dcg-chain__no {
		margin-inline-end: var(--dc-space-xs);
	}

	.dcg-chain__skills {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-md);
		min-inline-size: 0;
	}

	/* Forced colours drop the fills: the stickers are told by their edges */
	@media (forced-colors: active) {
		.dcg-chain__code,
		.dcg-chain__step {
			border-color: currentColor;
			box-shadow: none;
		}
	}
</style>
