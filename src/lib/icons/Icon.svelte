<!--
@component
Icon: the `<svg>` every icon of the set is drawn in (Lucide's 24 by 24 grid, drawn with strokes).
It takes its colour from the text round it (`currentColor`) and its size from that text (`1em`),
so an icon in a label, a button or a chip is styled by where it stands. `size` sets another
size; a class, a `style` or a `data-*` attribute goes to the `<svg>`, and a CSS rule on it wins
over every attribute here (`width`, `height`, `stroke-width`, `color`).

An icon is decoration (`aria-hidden`) unless it has a `label`: it is then an image of that name.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { SVGAttributes } from 'svelte/elements';

	export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
		/** The width and the height: a CSS length, or a number of pixels. 1em by default */
		size?: string | number;
		/** Its name, where the icon stands alone and says something. Without one it is decoration */
		label?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { size = '1em', label, children, ...rest }: IconProps & { children: Snippet } = $props();
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	{...rest}
>
	{@render children()}
</svg>
