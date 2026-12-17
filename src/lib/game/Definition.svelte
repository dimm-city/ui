<!--
@component
Definition: a term and its meaning, set as a block in the text. A `dl` of one `dt` (the headword)
and one `dd` (the meaning, its words as `children`).

`kind`: `plain` (a rule over a white block, the meaning in italic; the default), `lucid` (the
roll's sharp state: chamfered corners, a blue outline with a cyan hairline inside, the headword
ruled off) and `surreal` (reality pushing back: a dark sheet with light type, a skewed outline torn
along its foot, two inks off register, the headword leaning). Lucid and surreal differ in value,
edge and type, so they stay opposites in greyscale. The text is never rotated; only the headword
leans.

Ported from the plugin's `definition`, `definition-lucid` and `definition-surreal`
(scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type DefinitionKind = 'plain' | 'lucid' | 'surreal';

	export interface DefinitionProps {
		/** The meaning: a sentence or two */
		children: Snippet;
		/** The word being defined */
		term: string;
		/** Which block; plain by default */
		kind?: DefinitionKind;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let { children, term, kind = 'plain', ...passthrough }: DefinitionProps = $props();
</script>

<div
	{...passthrough}
	class={['dc-prose-panel', 'dc-definition-block', kind !== 'plain' && `dc-definition-${kind}`]}
	data-dc="definition"
>
	<dl>
		<dt>{term}</dt>
		<dd>{@render children()}</dd>
	</dl>
</div>
