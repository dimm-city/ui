<!--
@component
ChevronLeft: Lucide's `chevron-left`. Props are Icon's: `size`, `label`, and any attribute of the `<svg>`.
-->
<script lang="ts">
	import Icon, { type IconProps } from './Icon.svelte';

	let props: IconProps = $props();
</script>

<Icon {...props}><path d="m15 18-6-6 6-6" /></Icon>
