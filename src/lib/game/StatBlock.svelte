<!--
@component
StatBlock: a creature or an NPC, read at one glance. A sheet with both right corners cut and a
rail down its start: the name under a rule, a line of what it is (type, size, role), the strip
of its stats, then `children`, its traits and attacks. A heading (`h4` to `h6`) in the children is a section
label (TRAITS, EQUIPMENT), drawn with a pip and a rule under it; an `Entry` in the children
sits in the block flat, ruled off rather than boxed.

`title`: the creature's name, the block's heading; `level` its heading level (4 by default).
`meta`: the line of what it is ("Fodder, usually small to medium"). `stats`: its labelled values
(HP, Damage), drawn as a `StatStrip`. `children`: the traits and attacks, paragraphs and labels.

Ported from the plugin's `npc-stat` and `npc-stat-compact` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { StatStripItem } from './StatStrip.svelte';

	export interface StatBlockProps {
		/** The creature's name: the block's heading */
		title: string;
		/** The heading's level; 4 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** What it is, in a line (type, size, role) */
		meta?: string;
		/** Its labelled values (HP, Damage), in the order shown */
		stats?: StatStripItem[];
		/** Its traits and attacks */
		children?: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';
	import StatStrip from './StatStrip.svelte';
	let { title, level = 4, meta, stats, children, ...passthrough }: StatBlockProps = $props();
</script>

<div {...passthrough} class="section dc-section-panel dc-npc-stat" data-dc="stat-block">
	<svelte:element this={`h${level}`}>{title}</svelte:element>
	{#if meta}<p>{meta}</p>{/if}
	{#if stats?.length}<StatStrip {stats} />{/if}
	{@render children?.()}
</div>
