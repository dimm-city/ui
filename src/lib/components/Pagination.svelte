<script lang="ts">
	/**
	 * Pagination: the way from one page of a long list to the next, as links. The list's page
	 * is in the address, so each page can be linked, reloaded and reached without JavaScript.
	 * It draws where the reader is ("Page 2 of 7"), then "Previous" and "Next" as two secondary
	 * Buttons, inside a `nav`. A list of one page draws nothing.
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
		/** Where the reader is, in words */
		status?: (page: number, pages: number) => string;
		[key: `data-${string}`]: string | undefined;
	}

	let {
		page,
		pages,
		href,
		label = 'Pages',
		previous = 'Previous',
		next = 'Next',
		status = (page, pages) => `Page ${page} of ${pages}`,
		// What is left can only be data-* and aria-*: the type allows nothing else
		...passthrough
	}: PaginationProps = $props();

	const last = $derived(Math.max(1, Math.floor(pages)));
	const current = $derived(Math.min(Math.max(1, Math.floor(page)), last));
</script>

{#if last > 1}
	<nav {...passthrough} class="dc-pagination" data-dc="pagination" aria-label={label}>
		<p class="dc-pagination__status">{status(current, last)}</p>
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
</style>
