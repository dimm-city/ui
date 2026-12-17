<!--
@component
Sheet: the book's sheet, the one surface the other pieces stand on. A box with a fill, an outline
one line wide that follows the box's shape, and (in the print look) a hard offset shadow behind it,
as a printed sheet is stuck to the wall. Its words are `children`; the padding round them is the
caller's (the sheet itself pads by the line's width only, so content sits on the fill).

`shape`: a CSS `clip-path` value that cuts the box (a polygon, say a specialty's
`var(--dcg-spec-body-shape, none)`); the outline and the fill follow it. None is a plain
rectangle. `fill`: a CSS colour value for the surface, `var(--dcg-surface-panel)` by default.
`line`: a CSS colour value for the outline, `var(--dcg-sheet-line)` by default (a specialty's
`var(--dcg-spec-line, var(--dcg-sheet-line))`). `lineWidth`: a CSS length for the outline's width,
`var(--dcg-sheet-line-width)` by default. `flat`: no shadow, for a sheet that sits inside
another. Pass token expressions, not literal colours. The three layers are drawn behind the words
inside the sheet's own box; only the shadow reaches outside it. In forced colours they are dropped
for a plain edge.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface SheetProps {
		/** What stands on the sheet */
		children: Snippet;
		/** A CSS `clip-path` value that cuts the sheet's box; none (a rectangle) by default */
		shape?: string;
		/** A CSS colour value for the surface; the panel surface by default */
		fill?: string;
		/** A CSS colour value for the outline; the sheet line by default */
		line?: string;
		/** A CSS length for the outline's width; the sheet line width by default */
		lineWidth?: string;
		/** No shadow */
		flat?: boolean;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let {
		children,
		shape,
		fill,
		line,
		lineWidth,
		flat = false,
		...passthrough
	}: SheetProps = $props();
</script>

<div
	{...passthrough}
	class={['dcg-sheet', flat && 'dcg-sheet--flat']}
	data-dc="sheet"
	style:--dcg-sheet-shape={shape}
	style:--dcg-sheet-fill={fill}
	style:--dcg-sheet-line-color={line}
	style:--dcg-sheet-own-line-width={lineWidth}
>
	<span class="dcg-sheet__shadow" aria-hidden="true"></span>
	<span class="dcg-sheet__line" aria-hidden="true"></span>
	<span class="dcg-sheet__fill" aria-hidden="true"></span>
	{@render children()}
</div>

<style>
	.dcg-sheet {
		min-inline-size: 0;
		/* Declared here so a sheet inside another never inherits the outer one's shape, colours or line width */
		--dcg-sheet-shape: none;
		--dcg-sheet-fill: var(--dcg-surface-panel);
		--dcg-sheet-line-color: var(--dcg-sheet-line);
		--dcg-sheet-own-line-width: var(--dcg-sheet-line-width);
		position: relative;
		isolation: isolate;
		box-sizing: border-box;
		/* The content sits on the fill, inside the line */
		padding: var(--dcg-sheet-own-line-width);
	}

	.dcg-sheet__line,
	.dcg-sheet__fill,
	.dcg-sheet__shadow {
		position: absolute;
		pointer-events: none;
		clip-path: var(--dcg-sheet-shape);
	}

	/* The line: the whole box */
	.dcg-sheet__line {
		inset: 0;
		z-index: var(--dcg-z-sheet-line);
		background: var(--dcg-sheet-line-color);
	}

	/* The fill: inside the line, the same shape on the smaller box */
	.dcg-sheet__fill {
		inset: var(--dcg-sheet-own-line-width);
		z-index: var(--dcg-z-sheet-fill);
		background: var(--dcg-sheet-fill);
	}

	/* The shadow: the line's box moved down and across, furthest back */
	.dcg-sheet__shadow {
		inset: 0;
		z-index: var(--dcg-z-sheet-shadow);
		background: var(--dcg-sheet-shadow);
		transform: translate(var(--dcg-sheet-shadow-x), var(--dcg-sheet-shadow-y));
	}

	.dcg-sheet--flat > .dcg-sheet__shadow {
		display: none;
	}

	/* Forced colours drop the layers: a plain edge */
	@media (forced-colors: active) {
		.dcg-sheet {
			padding: 0;
			border: var(--dcg-dialog-forced-border);
		}

		.dcg-sheet__line,
		.dcg-sheet__fill,
		.dcg-sheet__shadow {
			display: none;
		}
	}
</style>
