<!--
@component
LinkTabs: a row of links, one of them current (a list's Yours and All, a search's kinds, a set of
fields). Links, never `role="tab"`: each leads to its own address. The row wraps and
never scrolls, so no tab is out of view; a tab wider than the row wraps its words.

`upright` stands them one under another, numbered (`index`): steps only (a form's parts), each
`aria-current="step"` where it is the current one, and each may have a state, a mark and words at its end (and `meta`, words seen after the mark: a done
step's "3 learned"): `done` (a check, and "Filled
in" for a screen reader), `error` and `warning` (an octagon, a triangle, and the item's words,
"To fix 1"), `changed` (a diamond, "Changed", and ", not saved" for a screen reader). The
current tab keeps its state's colour. Items with a `group` stand under that group's name (a
form's chapters), which names their list: a screen reader hears it once, as the list's name.
Under 16rem an upright tab's state goes under its name.
-->
<script lang="ts" module>
	export type LinkTabState = 'done' | 'error' | 'warning' | 'changed';

	export interface LinkTab {
		/** The tab's address */
		href: string;
		/** Its words */
		label: string;
		/** Its number, before its words: "08" */
		index?: string;
		/** A step's state, with its mark */
		state?: LinkTabState;
		/** The state's words: "To fix 1"; or, with no state, words for a screen reader ("Empty") */
		stateLabel?: string;
		/** The name of the group it stands under (a form's chapter) */
		group?: string;
		/** Words seen at its end, after its state's mark: a done step's count ("3 learned") */
		meta?: string;
		[key: `data-${string}`]: string | undefined;
	}

	export interface LinkTabsProps {
		/** The tabs, in order; those of a group one after another */
		items: LinkTab[];
		/** The current tab's address */
		current?: string;
		/** One under another, for a side column or a form's parts */
		upright?: boolean;
		/** The row's name */
		label: string;
		/** What a screen reader hears of a done step */
		doneLabel?: string;
		/** A changed step's word */
		changedLabel?: string;
		/** After a changed step's word, for a screen reader */
		notSavedLabel?: string;
		[key: `data-${string}`]: string | undefined;
	}
</script>

<script lang="ts">
	let {
		items,
		current,
		upright = false,
		label,
		doneLabel = 'Filled in',
		changedLabel = 'Changed',
		notSavedLabel = ', not saved',
		...passthrough
	}: LinkTabsProps = $props();

	const id = $props.id();
	/** An item's data-* attributes, for its link */
	const dataOf = (item: LinkTab) =>
		Object.fromEntries(Object.entries(item).filter(([key]) => key.startsWith('data-')));
	/** The items in runs of one group (no group: one run) */
	const runs = $derived(
		items.reduce<{ group?: string; items: LinkTab[] }[]>((all, item) => {
			const last = all.at(-1);
			if (last && last.group === item.group) last.items.push(item);
			else all.push({ group: item.group, items: [item] });
			return all;
		}, [])
	);
</script>

{#snippet meta(item: LinkTab)}
	{#if item.meta}<span class="dcg-linktab__meta">{item.meta}</span>{/if}
{/snippet}

{#snippet state(item: LinkTab)}
	{#if item.state === 'done'}
		<span class="dcg-linktab__state">
			<svg class="dcg-linktab__mark" data-dc-mark="tone" viewBox="0 0 24 24" aria-hidden="true">
				<path d="M4 12.5 9.5 18 20 6.5" />
			</svg>
			<span class="dcg-linktab__unseen">{item.stateLabel ?? doneLabel}</span>
			{@render meta(item)}
		</span>
	{:else if item.state === 'error' || item.state === 'warning'}
		<span class="dcg-linktab__state">
			<svg class="dcg-linktab__mark" data-dc-mark="tone" viewBox="0 0 24 24" aria-hidden="true">
				{#if item.state === 'warning'}
					<path d="M12 3 22.5 20.5h-21Z M12 9.5v5 M12 17.5h.01" />
				{:else}
					<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8Z M12 7v6.5 M12 16.5h.01" />
				{/if}
			</svg>
			{item.stateLabel}
			{@render meta(item)}
		</span>
	{:else if item.state === 'changed'}
		<span class="dcg-linktab__state">
			<i class="dcg-linktab__diamond" data-dc-mark="diamond" aria-hidden="true"></i>
			{item.stateLabel ?? changedLabel}<span class="dcg-linktab__unseen">{notSavedLabel}</span>
			{@render meta(item)}
		</span>
	{:else if item.stateLabel || item.meta}
		<span class="dcg-linktab__state">
			{#if item.stateLabel}<span class="dcg-linktab__unseen">{item.stateLabel}</span>{/if}
			{@render meta(item)}
		</span>
	{/if}
{/snippet}

{#snippet tabs(run: LinkTab[], labelledby?: string)}
	<ul class={['dcg-linktabs', upright && 'dcg-linktabs--upright']} aria-labelledby={labelledby}>
		{#each run as item, at (at)}
			{@const { href, label: words, index, state: itemState } = item}
			<li>
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a
					{...dataOf(item)}
					class={['dcg-linktab', itemState && `dcg-linktab--${itemState}`]}
					{href}
					aria-current={href === current ? (upright ? 'step' : 'page') : undefined}
					data-dc-focus
				>
					{#if index}<span class="dcg-linktab__index" data-dc-meta>{index}</span>{/if}{index
						? ` ${words}`
						: words}
					{@render state(item)}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</li>
		{/each}
	</ul>
{/snippet}

<nav {...passthrough} class="dcg-linktabs-frame" data-dc="link-tabs" aria-label={label}>
	{#each runs as run, at (at)}
		{#if run.group}
			<p class="dcg-linktabs__group" id="{id}-group-{at}" aria-hidden="true">{run.group}</p>
			{@render tabs(run.items, `${id}-group-${at}`)}
		{:else}
			{@render tabs(run.items)}
		{/if}
	{/each}
</nav>

<style>
	.dcg-linktabs-frame {
		container-type: inline-size;
		min-inline-size: 0;
	}

	.dcg-linktabs {
		display: flex;
		flex-wrap: wrap;
		margin: 0;
		padding: 0;
		border-block-end: var(--dc-hairline-width) solid var(--dcg-line);
		list-style: none;
	}

	/* A tab keeps its words on one line while the row has the room; a tab wider than the whole
	   row takes a second line of words */
	.dcg-linktabs > li {
		max-inline-size: 100%;
	}

	.dcg-linktab {
		--dc-focus-host-edge: calc(-1 * (var(--dc-focus-room) + var(--dc-focus-offset)));
		position: relative;
		display: flex;
		flex: none;
		align-items: center;
		gap: var(--dc-space-sm);
		min-block-size: var(--dc-target-min);
		padding-inline: var(--dc-space-md);
		box-sizing: border-box;
		color: var(--dc-text-muted);
		font: var(--dcg-type-tab);
		letter-spacing: var(--dcg-tracking-caps);
		text-transform: uppercase;
		text-decoration: none;
		overflow-wrap: break-word;
		transition:
			color var(--dc-dur-state) ease-out,
			background-color var(--dc-dur-state) ease-out;
	}

	.dcg-linktab__index {
		font: var(--dcg-type-mono-small);
		font-variant-numeric: tabular-nums;
		/* In the mono face: its own tracking, not the tab's caps */
		letter-spacing: var(--dcg-tracking-mono);
	}

	.dcg-linktab[aria-current] {
		background: color-mix(in srgb, var(--dc-accent-alt) var(--dc-pick-tint), transparent);
		color: var(--dc-text-strong);
	}

	.dcg-linktab[aria-current]::before {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		block-size: var(--dc-pick-edge);
		background: var(--dc-rule-accent);
		content: '';
	}

	/* A step's state: a mark and words at its end */
	.dcg-linktab--done,
	.dcg-linktab--changed {
		color: var(--dc-text-body);
	}

	.dcg-linktab--error {
		color: var(--dc-danger);
	}

	.dcg-linktab--warning {
		color: var(--dc-warning);
	}

	/* The current step keeps its state's colour: "To fix" stays the danger's */
	.dcg-linktab--error[aria-current] .dcg-linktab__state {
		color: var(--dc-danger);
	}

	.dcg-linktab--warning[aria-current] .dcg-linktab__state {
		color: var(--dc-warning);
	}

	.dcg-linktab__state {
		display: inline-flex;
		align-items: center;
		gap: var(--dc-space-xs);
	}

	.dcg-linktab__mark {
		flex: none;
		inline-size: var(--dcg-tone-mark-size);
		block-size: var(--dcg-tone-mark-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-chip-mark-stroke);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dcg-linktab__diamond {
		flex: none;
		inline-size: var(--dcg-mark-size);
		block-size: var(--dcg-mark-size);
		background: currentColor;
		clip-path: var(--dcg-mark-diamond);
	}

	/* A step's count, seen: in the tab's words, as a state's words are ("Changed") */
	.dcg-linktab__meta {
		white-space: nowrap;
	}

	.dcg-linktab__unseen {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (hover: hover) {
		.dcg-linktab:not([aria-current]):hover {
			background: color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), transparent);
			color: var(--dc-text-strong);
		}
	}

	.dcg-linktab:not([aria-current]):active {
		background: color-mix(in srgb, var(--dc-link) var(--dcg-press-tint), transparent);
		color: var(--dc-text-strong);
	}

	/* Upright: a list, for a side column and a form's parts */
	.dcg-linktabs--upright {
		flex-direction: column;
		flex-wrap: nowrap;
		border-block-end: 0;
	}

	.dcg-linktabs--upright .dcg-linktab {
		padding-block: var(--dc-space-xs);
	}

	.dcg-linktabs--upright .dcg-linktab__state {
		margin-inline-start: auto;
	}

	.dcg-linktabs--upright .dcg-linktab[aria-current]::before {
		inset-block: 0;
		inset-inline: 0 auto;
		inline-size: var(--dc-pick-edge);
		block-size: auto;
	}

	/* A group's name over its tabs (a form's chapters) */
	.dcg-linktabs__group {
		margin: 0;
		padding: var(--dc-space-md) var(--dc-space-md) var(--dc-space-xs);
		color: var(--dc-text-muted);
		font: var(--dcg-type-mono-small);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
	}

	/* A state goes under its name where the two do not share a line (large text on a phone), and
	   a name that does not fit beside its number goes under it, whole */
	@container (width < 16rem) {
		.dcg-linktabs--upright .dcg-linktab {
			flex-wrap: wrap;
			align-content: center;
			row-gap: 0;
			padding-block: var(--dc-space-sm);
		}

		.dcg-linktabs--upright .dcg-linktab__state {
			flex-basis: 100%;
			flex-wrap: wrap;
			justify-self: start;
			min-inline-size: 0;
			max-inline-size: 100%;
			margin-inline-start: 0;
			overflow-wrap: break-word;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-linktab {
			transition: none;
		}
	}

	@media (forced-colors: active) {
		.dcg-linktab[aria-current] {
			forced-color-adjust: none;
			background: var(--dc-control-forced-on);
			color: var(--dc-control-forced-on-text);
		}

		.dcg-linktab[aria-current] .dcg-linktab__state {
			color: var(--dc-control-forced-on-text);
		}

		.dcg-linktab__diamond {
			forced-color-adjust: none;
			background: currentColor;
		}
	}
</style>
