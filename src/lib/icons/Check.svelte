<!--
@component
Check: Lucide's `check`. Props are Icon's: `size`, `label`, and any attribute of the `<svg>`.
-->
<script lang="ts">
	import Icon, { type IconProps } from './Icon.svelte';

	let props: IconProps = $props();
</script>

<Icon {...props}><path d="M20 6 9 17l-5-5" /></Icon>
