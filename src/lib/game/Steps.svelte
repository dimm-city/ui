<!--
@component
Steps: a numbered procedure, for anything the table runs in order. An instruction plate: a sheet
with a solid number strip down its start edge, each step a ruled row beside its number. It is an
`ol`; the numbers are drawn, two figures each (01, 02), and are not read twice.

The steps are `children`: one `li` each, holding words that may carry a bold lead, a link or a
roll's call. The plate stands on its own sheet and may be as long as the procedure is.

Ported from the plugin's `procedure` (scripts/plugin-map.json).
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface StepsProps {
		/** The steps, one `li` each */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	import './book.css';

	let { children, ...passthrough }: StepsProps = $props();
</script>

<ol {...passthrough} class="dc-steps" data-dc="steps">{@render children()}</ol>
