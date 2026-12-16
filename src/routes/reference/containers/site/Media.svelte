<script lang="ts">
	/**
	 * Media: a picture cropped to one of five shapes, or whole at its own shape, with an optional
	 * caption under it.
	 */
	export interface MediaProps {
		/** The picture's address */
		src: string;
		/** What the picture shows, for a reader who cannot see it. Empty for a decoration. */
		alt: string;
		/** The shape the picture is cropped to, as width/height. `auto`: the picture's own shape,
		 *  nothing cut (a screenshot whose edges matter). */
		ratio: '16/9' | '16/10' | '4/3' | '1/1' | '3/4' | 'auto';
		/** The address of the full picture: the picture is then a link that opens it in a new tab */
		href?: string;
		/** A line under the picture */
		caption?: string;
		/** For the picture at the top of a page: the browser loads it first. Any other picture
		 *  loads as the reader nears it. */
		priority?: boolean;
	}

	let { src, alt, ratio, href, caption, priority = false }: MediaProps = $props();
</script>

{#snippet picture()}
	<!-- `loading` comes before `src`: a browser that reads `src` first starts loading at once -->
	<img
		class={[
			'image',
			{
				wide: ratio === '16/9',
				screen: ratio === '16/10',
				standard: ratio === '4/3',
				square: ratio === '1/1',
				upright: ratio === '3/4'
			}
		]}
		loading={priority ? 'eager' : 'lazy'}
		fetchpriority={priority ? 'high' : undefined}
		{src}
		{alt}
	/>
{/snippet}

<figure class="media" data-dc="media" data-ratio={ratio}>
	{#if href}
		<!-- A file, not a page: it opens in a tab of its own, and the page stays open behind it -->
		<a class="full" {href} target="_blank" rel="noopener">
			{@render picture()}
			<!-- prettier-ignore -->
			<span class="open">Full size<span class="unseen">, opens in a new tab</span><span class="open__mark" aria-hidden="true"></span></span>
		</a>
	{:else}
		{@render picture()}
	{/if}
	{#if caption}
		<figcaption class="caption">{caption}</figcaption>
	{/if}
</figure>

<style>
	.media {
		margin: 0;
	}

	/* The shape is the box's, so the space is kept before the picture loads. Until it has, and
	   where it is missing, the box is a hatched plate with what the picture shows, in words */
	.image {
		display: block;
		width: 100%;
		height: auto;
		object-fit: cover;
		background: repeating-linear-gradient(
			135deg,
			var(--dc-surface-raised) 0 var(--dc-space-sm),
			var(--dc-surface-sunken) var(--dc-space-sm) var(--dc-space-md)
		);
		font: var(--dc-type-small);
		color: var(--dc-text-muted);
	}

	.full {
		position: relative;
		display: block;
	}

	/* What a click on the picture does, on a small plate in its corner */
	.open {
		position: absolute;
		inset-block-end: var(--dc-space-sm);
		inset-inline-end: var(--dc-space-sm);
		padding: var(--dc-tag-padding);
		background-color: var(--dc-surface-page);
		font: var(--dc-type-tag);
		letter-spacing: var(--dc-tag-tracking);
		text-transform: var(--dc-tag-case);
		color: var(--dc-link);
	}

	.open__mark::before {
		content: '\00a0';
	}

	.open__mark::after {
		display: inline-block;
		width: var(--dc-mark-out-size);
		height: var(--dc-mark-out-size);
		background-color: currentColor;
		clip-path: var(--dc-mark-out-shape);
		content: '';
	}

	.full:hover > .open {
		color: var(--dc-link-hover);
	}

	/* Read to a screen reader, not shown */
	.unseen {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		white-space: nowrap;
		clip-path: inset(50%);
	}

	.wide {
		aspect-ratio: 16 / 9;
	}

	.screen {
		aspect-ratio: 16 / 10;
	}

	.upright {
		aspect-ratio: 3 / 4;
	}

	.standard {
		aspect-ratio: 4 / 3;
	}

	.square {
		aspect-ratio: 1;
	}

	.caption {
		max-width: var(--dc-measure);
		margin-top: var(--dc-space-sm);
		font: var(--dc-type-small);
		color: var(--dc-text-muted);
	}
</style>
