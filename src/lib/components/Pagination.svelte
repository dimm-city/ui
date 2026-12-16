<script lang="ts">
	/**
	 * Pagination: the way from one page of a long list to the next, as links. The list's page
	 * is in the address, so each page can be linked, reloaded and reached without JavaScript.
	 * It draws where the reader is ("Page 2 of 7"), then "Previous" and "Next" as two secondary
	 * Buttons, inside a `nav`. A list of one page draws nothing.
	 *
	 * `compact` is the form for a list in a panel (a game's screen kit): where the reader is
	 * ("Page 2 / 7") between two arrows, each a 44px link named by `previous` and `next`. At an
	 * end of the list the arrow there is a quiet mark and no control at all, so nothing is
	 * reached that leads nowhere, a span with words for a screen reader alone (`noPrevious`,
	 * `noNext`).
	 */
	import type { AriaAttributes } from 'svelte/elements';
	import Button from './Button.svelte';

	export interface PaginationProps extends AriaAttributes {
		/** The page shown, counted from 1. A number outside the list is read as its nearest end */
		page: number;
		/** How many pages the list has */
		pages: number;
		/** The address of a page of the list, used as given (the app resolves it) */
		href: (page: number) => string;
		/** The name of the `nav`. Say which list where a screen has two: "Pages of people" */
		label?: string;
		/** The label of the link to the page before */
		previous?: string;
		/** The label of the link to the page after */
		next?: string;
		/** Where the reader is, in words: "Page 2 of 7", or "Page 2 / 7" in the compact form */
		status?: (page: number, pages: number) => string;
		/** The form for a list in a panel: the status between two arrows */
		compact?: boolean;
		/** Compact, on the first page: what the quiet arrow there says to a screen reader */
		noPrevious?: string;
		/** Compact, on the last page: what the quiet arrow there says to a screen reader */
		noNext?: string;
		[key: `data-${string}`]: string | undefined;
	}

	let {
		page,
		pages,
		href,
		label = 'Pages',
		previous = 'Previous',
		next = 'Next',
		status,
		compact = false,
		noPrevious = 'No page before this one',
		noNext = 'No page after this one',
		// What is left can only be data-* and aria-*: the type allows nothing else
		...passthrough
	}: PaginationProps = $props();

	const last = $derived(Math.max(1, Math.floor(pages)));
	const current = $derived(Math.min(Math.max(1, Math.floor(page)), last));
	const where = $derived(
		status?.(current, last) ??
			(compact ? `Page ${current} / ${last}` : `Page ${current} of ${last}`)
	);
</script>

{#snippet arrow(to: number, name: string, way: 'back' | 'next', none: string | false)}
	{#if none}
		<span class="dc-pagination__arrow dc-pagination__arrow--none dc-pagination__arrow--{way}">
			<i class="dc-pagination__mark" aria-hidden="true"></i>
			<span class="dc-pagination__name">{none}</span>
		</span>
	{:else}
		<!-- The app resolves the address (href); a library cannot call resolve() -->
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a class="dc-pagination__arrow dc-pagination__arrow--{way}" href={href(to)} data-dc-focus>
			<i class="dc-pagination__mark" aria-hidden="true"></i>
			<span class="dc-pagination__name">{name}</span>
		</a>
	{/if}
{/snippet}

{#if last > 1 && compact}
	<nav
		{...passthrough}
		class="dc-pagination dc-pagination--compact"
		data-dc="pagination"
		aria-label={label}
	>
		<div class="dc-pagination__row">
			{@render arrow(current - 1, previous, 'back', current === 1 && noPrevious)}
			<p class="dc-pagination__status">{where}</p>
			{@render arrow(current + 1, next, 'next', current === last && noNext)}
		</div>
	</nav>
{:else if last > 1}
	<nav {...passthrough} class="dc-pagination" data-dc="pagination" aria-label={label}>
		<p class="dc-pagination__status">{where}</p>
		<!-- At an end of the list the link stays, disabled, so the other one keeps its place -->
		<div class="dc-pagination__links">
			<Button variant="secondary" back href={href(current - 1)} disabled={current === 1}>
				{previous}
			</Button>
			<Button variant="secondary" href={href(current + 1)} disabled={current === last}>
				{next}
			</Button>
		</div>
	</nav>
{/if}

<style>
	/* Where the reader is at the start of the row and the two links at its end. In a row too
	   narrow for both, the links go under the status, and under each other in one narrower
	   still: no breakpoint, so it holds in a narrow column of a wide page too. */
	.dc-pagination,
	.dc-pagination__links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-button-row-gap);
	}

	.dc-pagination {
		justify-content: space-between;
	}

	/* The links may be narrower than their words: a button then wraps its label, as it does
	   in a ButtonRow */
	.dc-pagination__links {
		min-width: 0;
	}

	.dc-pagination:not(:first-child) {
		margin-block-start: var(--dc-gap-actions);
	}

	.dc-pagination__status {
		margin: 0;
		font: var(--dc-type-small);
		color: var(--dc-text-body);
	}

	/* Compact: the status between its two arrows, across the row. A row under 15rem (large text
	   on a phone) gives the status a line and the arrows the next. Its width is its line's, a
	   flex row's too (a panel's foot): a container has no width of its own content */
	.dc-pagination--compact {
		display: block;
		flex: 1 1 100%;
		inline-size: 100%;
		container-type: inline-size;
	}

	.dc-pagination__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--dc-space-sm);
	}

	.dc-pagination--compact .dc-pagination__status {
		font: var(--dc-type-code);
		font-variant-numeric: tabular-nums;
		text-align: center;
	}

	@container (width < 15rem) {
		.dc-pagination__row {
			flex-wrap: wrap;
		}

		.dc-pagination--compact .dc-pagination__status {
			flex-basis: 100%;
			order: -1;
		}
	}

	/* An arrow: a 44px target, its marks inside it */
	.dc-pagination__arrow {
		--dc-focus-host-edge: calc(-1 * (var(--dc-focus-room) + var(--dc-focus-offset)));

		display: grid;
		flex: none;
		place-items: center;
		inline-size: var(--dc-target-min);
		block-size: var(--dc-target-min);
		color: var(--dc-text-strong);
		transition: color var(--dc-dur-state) ease-out;
	}

	@media (hover: hover) {
		a.dc-pagination__arrow:hover {
			color: var(--dc-link);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dc-pagination__arrow {
			transition: none;
		}
	}

	/* Each mark stands at the row's end of its 44px target, so the two marks are on the lines
	   the list above them starts and ends on */
	.dc-pagination__arrow--back {
		justify-items: start;
	}

	.dc-pagination__arrow--next {
		justify-items: end;
	}

	/* No page that way: the mark stays, quieter, and is no control */
	.dc-pagination__arrow--none {
		color: var(--dc-border-strong);
	}

	/* The select's chevron, turned to point the way */
	.dc-pagination__mark {
		inline-size: var(--dc-field-chevron-size);
		block-size: calc(var(--dc-field-chevron-size) * 0.6);
		background: currentColor;
		clip-path: var(--dc-field-chevron-shape);
		rotate: -90deg;
	}

	.dc-pagination__arrow--back .dc-pagination__mark {
		rotate: 90deg;
	}

	/* The arrow's name: heard, not seen */
	.dc-pagination__name {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (forced-colors: active) {
		.dc-pagination__mark {
			forced-color-adjust: none;
			background: var(--dc-control-forced-line);
		}

		.dc-pagination__arrow--none .dc-pagination__mark {
			background: var(--dc-control-forced-disabled);
		}
	}
</style>
