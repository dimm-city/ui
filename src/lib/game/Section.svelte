<!--
@component
Section: a titled section of a book, of one of the book's kinds. The kind says what
words the section holds, by its silhouette, its title bar and its edge, and (a few) by a word.
Eight are drawn: `panel` (rules and procedure: a solid blue bar, one cut corner, a rail), `reference`
(a look-up: a pale bar ruled in ink, small cuts all round, tight tables), `lore` (the world: a deep
violet bar, a slash cut off the top start and a steep one off the foot, a torn top), `dm` (behind the
screen: an ink head with the Dream Master's sign and a lit line, in a cyan frame), `choose` (a form
to fill in: no bar, a ticket's notches, a yellow "Choose" stamp, tick boxes before a list's rows),
`challenge` (an obstacle: an ink title bar in yellow, a yellow rail, a heavy frame), `slate` (a
binding ruling: an ink body under a red band, an octagon, a "Binding" tag) and `shard` (fiction: plain
paper under a grey strip, a torn foot).

`title`: the section's heading, of `level` (2 by default); the section is named by it. `label`: the
kicker word stamped by the title where a kind has one (`Binding`, `Choose`, `Dream Master` by
default; any kind takes one). The words are `children`: paragraphs, lists, tables, sub-heads.

Ported from the plugin's `block`, `block-variants`, `section`, `section-panel`, `section-reference`,
`section-challenge`, `section-lore`, `section-dm` and `section-choose` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type SectionKind =
		'panel' | 'reference' | 'lore' | 'dm' | 'choose' | 'challenge' | 'slate' | 'shard';

	export interface SectionProps {
		/** The section's words: paragraphs, lists, tables, sub-heads */
		children: Snippet;
		/** The section's title: its heading, and its name */
		title: string;
		/** What kind of words the section holds; a panel by default */
		kind?: SectionKind;
		/** The title's heading level; 2 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** The kicker word by the title, in place of the kind's own (`Binding`, `Choose`, `Dream Master`) */
		label?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let {
		children,
		title,
		kind = 'panel',
		level = 2,
		label,
		...passthrough
	}: SectionProps = $props();

	const id = $props.id();

	/** A slate and a shard are the plugin's blocks; the rest its sections */
	const block = $derived(kind === 'slate' || kind === 'shard');

	/** The word a kind stamps by its title, where it has one */
	const kicker: Partial<Record<SectionKind, string>> = {
		slate: 'Binding',
		choose: 'Choose',
		dm: 'Dream Master'
	};
	const word = $derived(label ?? kicker[kind]);
</script>

<section
	{...passthrough}
	class={block
		? ['dc-block', `dc-${kind}`]
		: ['section', 'dc-section-panel', kind !== 'panel' && `dc-section-${kind}`]}
	data-dc="section"
	aria-labelledby="{id}-title"
>
	<svelte:element this={`h${level}`} class={[block && 'dc-block-title']} id="{id}-title">
		{title}
	</svelte:element>
	{#if word}<span class="dc-section-label">{word}</span>{/if}
	{@render children()}
</section>
