<!--
@component
ChevronRight: Lucide's `chevron-right`. Props are Icon's: `size`, `label`, and any attribute of the `<svg>`.
-->
<script lang="ts">
	import Icon, { type IconProps } from './Icon.svelte';

	let props: IconProps = $props();
</script>

<Icon {...props}><path d="m9 18 6-6-6-6" /></Icon>
