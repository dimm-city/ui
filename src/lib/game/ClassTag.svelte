<!--
@component
ClassTag: the small tag that names a specialty or class: a square dot in the specialty's colour
and its name in capitals, on a boxed chip. The name is `children`, a word or two. Set the specialty
with `data-dc-specialty` on the tag or above it to colour the dot; without one the dot takes the
accent. The name is always written, so the colour is never the whole message.

Ported from the plugin's `classtag` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface ClassTagProps {
		/** The class's name: a word or two */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let { children, ...passthrough }: ClassTagProps = $props();
</script>

<span {...passthrough} class="dc-classtag" data-dc="class-tag">{@render children()}</span>
