<!--
@component
FactionCard: an organization's profile, a sheet whose silhouette, top band and badge say which
kind it is. A megacorp is clean corporate hardware (a stepped outline under a blue band with a
cyan edge), a cabal is violet and secretive (long slashes, a band top and foot), a cult is torn
along its top and foot under a blood band, an enforcer is a civic sign plate (an octagon in a
heavy frame, a hazard-tape band, its name on a yellow label).

`kind`: `megacorp` (by default), `cabal`, `cult`, `enforcer`; the kind is also told in a badge
with its word, so it is not shape and colour alone. `title`: the organization, the card's heading,
of `level` (3 by default). `tagline`: one short line under the name (headquarters and head).
The profile's words are `children`: paragraphs, a short list.

Ported from the plugin's `faction` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type FactionKind = 'megacorp' | 'cabal' | 'cult' | 'enforcer';

	export interface FactionCardProps {
		/** The profile's words: paragraphs, a short list */
		children: Snippet;
		/** The organization's name: the card's heading */
		title: string;
		/** What kind of organization; a megacorp by default */
		kind?: FactionKind;
		/** The name's heading level; 3 by default */
		level?: 2 | 3 | 4 | 5 | 6;
		/** One short line under the name: where it stands, who leads it */
		tagline?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let {
		children,
		title,
		kind = 'megacorp',
		level = 3,
		tagline,
		...passthrough
	}: FactionCardProps = $props();

	const id = $props.id();

	/** Each kind's word, in its badge */
	const words: Record<FactionKind, string> = {
		megacorp: 'Megacorp',
		cabal: 'Cabal',
		cult: 'Cult',
		enforcer: 'Enforcer'
	};
</script>

<article
	{...passthrough}
	class={['dc-card', 'dc-faction', `dc-faction-${kind}`]}
	data-dc="faction-card"
	aria-labelledby="{id}-name"
>
	<span class="dc-faction-kind">{words[kind]}</span>
	<svelte:element this={`h${level}`} id="{id}-name">{title}</svelte:element>
	{#if tagline}<blockquote><p>{tagline}</p></blockquote>{/if}
	{@render children()}
</article>
