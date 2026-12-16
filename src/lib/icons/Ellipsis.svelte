<!--
@component
Ellipsis: Lucide's `ellipsis`. Props are Icon's: `size`, `label`, and any attribute of the `<svg>`.
-->
<script lang="ts">
	import Icon, { type IconProps } from './Icon.svelte';

	let props: IconProps = $props();
</script>

<Icon {...props}>
	<circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
</Icon>
