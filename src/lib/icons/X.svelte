<!--
@component
X: Lucide's `x`. Props are Icon's: `size`, `label`, and any attribute of the `<svg>`.
-->
<script lang="ts">
	import Icon, { type IconProps } from './Icon.svelte';

	let props: IconProps = $props();
</script>

<Icon {...props}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Icon>
