<!--
@component
ChevronsLeft: Lucide's `chevrons-left`. Props are Icon's: `size`, `label`, and any attribute of the `<svg>`.
-->
<script lang="ts">
	import Icon, { type IconProps } from './Icon.svelte';

	let props: IconProps = $props();
</script>

<Icon {...props}><path d="m11 17-5-5 5-5" /><path d="m18 17-5-5 5-5" /></Icon>
