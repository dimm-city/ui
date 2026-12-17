<!--
@component
SkillChain: a learning path, the book's chain of skills. A shaped shell holding a title band, a
line of intro, the skills' names as a numbered chain of stickers with a » between them and the
path's own text (`children`); then, under the shell, its skill cards (`skills`), as the book sets
them. Skill cards put in `children` stand on the shell instead.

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
		/** The path's own text, on the shell under the chain */
		children?: Snippet;
		/** The skill cards, under the shell */
		skills?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let {
		title,
		code,
		level = 3,
		intro,
		steps,
		children,
		skills,
		...passthrough
	}: SkillChainProps = $props();
</script>

<div {...passthrough} class="dc-learning-path dc-path-block" data-dc="skill-chain">
	<div class="dc-path-shell">
		<svelte:element this={`h${level}`} class="dc-spray">
			{#if code}<span class="dc-path-sticker">{code}</span><span class="dc-path-sep">
				</span>{/if}{title}
		</svelte:element>
		{#if intro}<div class="dc-intro">{intro}</div>{/if}
		{#if steps?.length}
			<ol class="dc-stickers">
				{#each steps as step, i (i)}
					{#if i > 0}<li class="dc-arrow" aria-hidden="true">»</li>{/if}
					<li class="dc-sticker"><span class="dc-sticker-ref">{i + 1}</span> {step}</li>
				{/each}
			</ol>
		{/if}
		{@render children?.()}
	</div>
	{@render skills?.()}
</div>
