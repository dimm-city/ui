<!--
@component
ChevronsRight: Lucide's `chevrons-right`. Props are Icon's: `size`, `label`, and any attribute of the `<svg>`.
-->
<script lang="ts">
	import Icon, { type IconProps } from './Icon.svelte';

	let props: IconProps = $props();
</script>

<Icon {...props}><path d="m6 17 5-5-5-5" /><path d="m13 17 5-5-5-5" /></Icon>
