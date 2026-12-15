<!--
@component
StaticPage: the shell of a game's reading pages (about, how to play): a back link, the page's
title and one reading column. From the Solo RPG's StaticPage.

It has no background of its own (put an AmbientBackground behind it if you want one) and sets
no document title: the app does both.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import '../core/focus.css';

	export interface StaticPageProps {
		/** The page's title */
		title: string;
		/** Where the back link goes, already resolved by the app's routing */
		backHref: string;
		/** The back link's text */
		backLabel?: string;
		/** The accessible name of the navigation around the back link */
		navLabel?: string;
		/** The page */
		children: Snippet;
	}
</script>

<script lang="ts">
	let {
		title,
		backHref,
		backLabel = 'Back to home',
		navLabel = 'Page',
		children
	}: StaticPageProps = $props();

	const uid = $props.id();
	const titleId = `dcg-static-${uid}`;
</script>

<div class="dcg-static">
	<nav class="dcg-static__nav" aria-label={navLabel}>
		<!-- The href comes resolved from the app: library code cannot call resolve() -->
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a class="dcg-static__back" href={backHref}>
			<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
				<path d="m15 18-6-6 6-6" />
			</svg>
			{backLabel}
		</a>
	</nav>
	<section class="dcg-static__column" aria-labelledby={titleId}>
		<h1 class="dcg-static__title" id={titleId}>{title}</h1>
		{@render children()}
	</section>
</div>

<style>
	.dcg-static {
		position: relative;
		z-index: var(--dcg-z-page);
		min-height: 100%;
		padding: var(--dc-space-lg) var(--dc-space-md) var(--dc-space-3xl);
	}

	.dcg-static__nav,
	.dcg-static__column {
		max-width: var(--dcg-page-max-width);
		margin: 0 auto;
	}

	.dcg-static__back {
		display: inline-flex;
		align-items: center;
		gap: var(--dc-space-xs);
		min-height: var(--dc-target-min);
		padding: 0 var(--dc-space-sm) 0 0;
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
		text-decoration: none;
		color: var(--dc-link);
		transition: color var(--dc-dur-state) ease-out;
	}

	.dcg-static__back:hover {
		color: var(--dc-link-hover);
	}

	.dcg-static__back svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dcg-static__column {
		margin-top: var(--dc-space-lg);
		padding: clamp(var(--dc-space-lg), 4vw, var(--dc-space-2xl));
		background: var(--dcg-page-surface);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dcg-page-border);
		border-radius: var(--dcg-radius);
		font: var(--dc-type-body);
		color: var(--dc-text-body);
	}

	.dcg-static__title {
		margin: 0 0 var(--dc-space-lg);
		font: var(--dcg-type-page-title);
		letter-spacing: var(--dc-type-heading-tracking);
		text-transform: var(--dc-type-heading-case);
		overflow-wrap: normal;
		color: var(--dc-text-title);
	}

	/* The page's own text links: the look's link colour, the shared underline offset and hover,
	   so an app needs no `a` rule of its own. A Button, or any link that says what it is with
	   data-dc, keeps its own look; :where() leaves an app's rule the last word */
	.dcg-static__column :global(:where(a:not([data-dc]))) {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
		transition: color var(--dc-dur-state) ease-out;
	}

	.dcg-static__column :global(:where(a:not([data-dc]):hover)) {
		color: var(--dc-link-hover);
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-static__column :global(:where(a:not([data-dc]))) {
			transition: none;
		}

		.dcg-static__back {
			transition: none;
		}
	}
</style>
