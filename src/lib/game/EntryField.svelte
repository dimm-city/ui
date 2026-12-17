<!--
@component
EntryField: one labelled fact in an entry (SPECS, EFFECTS), a small slanted label chip with its
words after it, on a line with a rail at its start. The kinds differ in shape and mark, not in
colour alone: `specs` is the dark strip with a yellow rail (the item's rules), `effect` the
benefit, a solid frame with a + on its chip, `side-effect` the cost, a dashed frame with a
minus on its chip, and `note` (the default) a plain line.

`label`: the chip's word. `children`: the fact, phrasing content only (words, `strong`, a link).

Ported from the plugin's `field` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type EntryFieldKind = 'note' | 'specs' | 'effect' | 'side-effect';

	export interface EntryFieldProps {
		/** The chip's word (Specs, Effects, Side effects) */
		label: string;
		/** The fact: phrasing content only */
		children: Snippet;
		/** What kind of fact; a plain note by default */
		kind?: EntryFieldKind;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	/** The plugin's variant for each kind */
	const variants: Record<EntryFieldKind, string | false> = {
		note: false,
		specs: 'dc-field-specs',
		effect: 'dc-field-effects',
		'side-effect': 'dc-field-side-effects'
	};

	let { label, children, kind = 'note', ...passthrough }: EntryFieldProps = $props();
</script>

<div {...passthrough} class={['dc-field', variants[kind]]} data-dc="entry-field">
	<span class="dc-field-label">{label}</span>
	<p>{@render children()}</p>
</div>
