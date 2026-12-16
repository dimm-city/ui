<!--
@component
Portrait: a character's picture in a square, or, where there is none, the citizen glyph in a
dashed square cut into the panel (most rows have none). `size`: a row's lead (`row`, by default),
a Plate's (`plate`), or `whole`: the picture at its own shape, not cut, no wider than its place
and no taller than `--dcg-portrait-whole-max` (the picture's own page, an upload's preview, where
its owner sees it as it is to describe it); none is the glyph at a Plate's size.

In a row and on a plate the picture fills the square and is cut to it. In a row it is decoration beside the name (`alt` empty, by
default); on a Plate it says what it shows (`alt`, the description its owner wrote).
-->
<script lang="ts" module>
	export interface PortraitProps {
		/** The picture's address; none draws the citizen glyph */
		src?: string;
		/** What the picture shows; empty where it is decoration beside the name */
		alt?: string;
		/** A row's lead, a Plate's picture, or the picture whole at its own shape */
		size?: 'row' | 'plate' | 'whole';
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let { src, alt = '', size = 'row', ...passthrough }: PortraitProps = $props();
</script>

<span
	{...passthrough}
	class={[
		'dcg-portrait',
		!src && 'dcg-portrait--empty',
		size === 'plate' && 'dcg-portrait--plate',
		size === 'whole' && 'dcg-portrait--whole'
	]}
	data-dc="portrait"
>
	{#if src}
		<img {src} {alt} />
	{:else}
		<svg class="dcg-portrait__glyph" viewBox="0 0 24 24" aria-hidden="true">
			<path d="M6 10 7 4l4 3h2l4-3 1 6v5l-3 5H9l-3-5z M9.5 12.5h1.5 M13 12.5h1.5" />
		</svg>
	{/if}
</span>

<style>
	/* The grid's one cell is the box itself: a picture of any shape fills it and is cut to it
	   (an auto row would take an upright picture's own height, past the box) */
	.dcg-portrait {
		display: grid;
		grid-template: 100% / 100%;
		flex: none;
		place-items: center;
		box-sizing: border-box;
		inline-size: var(--dcg-portrait-size);
		block-size: var(--dcg-portrait-size);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dc-border-strong);
		background: var(--dcg-surface-well);
		color: var(--dc-text-muted);
		overflow: hidden;
	}

	.dcg-portrait--plate {
		inline-size: var(--dcg-portrait-size-plate);
		block-size: var(--dcg-portrait-size-plate);
	}

	.dcg-portrait > img {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}

	/* Whole: the box is the picture's own shape, the line and the well round it; the picture is
	   no wider than the box's place and no taller than the token, its shape kept */
	.dcg-portrait--whole {
		grid-template: auto / auto;
		inline-size: fit-content;
		block-size: auto;
		max-inline-size: 100%;
	}

	.dcg-portrait--whole > img {
		inline-size: auto;
		block-size: auto;
		max-inline-size: 100%;
		max-block-size: var(--dcg-portrait-whole-max);
		object-fit: contain;
	}

	/* None: the glyph at a Plate's size */
	.dcg-portrait--whole.dcg-portrait--empty {
		inline-size: var(--dcg-portrait-size-plate);
		block-size: var(--dcg-portrait-size-plate);
	}

	.dcg-portrait--empty {
		border-style: dashed;
	}

	.dcg-portrait__glyph {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
		stroke-linecap: square;
		stroke-linejoin: miter;
	}

	.dcg-portrait--plate > .dcg-portrait__glyph,
	.dcg-portrait--whole > .dcg-portrait__glyph {
		inline-size: var(--dc-space-xl);
		block-size: var(--dc-space-xl);
	}
</style>
