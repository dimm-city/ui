<!--
@component
ChevronDown: Lucide's `chevron-down`. Props are Icon's: `size`, `label`, and any attribute of the `<svg>`.
-->
<script lang="ts">
	import Icon, { type IconProps } from './Icon.svelte';

	let props: IconProps = $props();
</script>

<Icon {...props}><path d="m6 9 6 6 6-6" /></Icon>
