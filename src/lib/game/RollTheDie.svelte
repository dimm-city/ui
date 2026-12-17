<!--
@component
RollTheDie: the instruction ROLL THE DIE!, set where the text asks the table to roll.

By default it is a mark in a sentence: the words in bold, in the specialty's ink (or the
magenta of the palette), with a dotted line under them, and never broken across lines. With
`call` it is the die call: a paragraph that is only these words, set as a chip with a pointed
end, the die drawn in it, tipped a little over a hard shadow. Use the call alone on its line;
the mark inside a sentence.

Ported from the plugin's `roll-the-die` and `die-call` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface RollTheDieProps {
		/** The words: ROLL THE DIE! */
		children: Snippet;
		/** The chip a paragraph of its own is set as; a mark in a sentence by default */
		call?: boolean;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let { children, call = false, ...passthrough }: RollTheDieProps = $props();
</script>

{#if call}
	<p {...passthrough} class="dc-die-call" data-dc="roll-the-die">
		<strong><span class="dc-roll-the-die">{@render children()}</span></strong>
	</p>
{:else}
	<strong {...passthrough} class="dc-roll-the-die" data-dc="roll-the-die">
		{@render children()}
	</strong>
{/if}
