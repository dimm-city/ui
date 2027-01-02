<!--
@component
Menu: a button that opens a short list of actions (a toolbar's secondary entries on a phone),
after the WAI-ARIA menu button pattern. The trigger is an `IconButton` (a 44px square, `label` its
name, `glyph` its glyph, `Ellipsis` by default) with `aria-haspopup="menu"` and `aria-expanded`.

The list is a manual popover, so it stands in the top layer and no box round the trigger clips it.
It opens under the trigger, its end on the trigger's end (its start on the trigger's start with
`align="start"`), above it where there is more room there,
and to the other side where it does not fit; it scrolls in the room it has (CSS anchor positioning; a browser without it shows the list in the middle
of the screen). Each item is a `menuitem` at least 44px high: a button (`onselect`) or a link
(`href`), with an optional glyph (`icon`) and `disabled` (it stays in the list and takes the focus,
muted, and does nothing).

Keyboard: Enter, Space or Down on the trigger opens the list on its first item, Up on its last;
Down and Up move round the items, Home and End go to the ends; Escape shuts it and returns the
focus to the trigger, Tab shuts it and goes on. Choosing an item shuts it, returns the focus to
the trigger, then calls `onselect`. A press outside shuts it. Nothing in it moves.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface MenuItem {
		/** What it does: the item's name */
		label: string;
		/** A button: called when it is chosen */
		onselect?: () => void;
		/** A link: where it leads */
		href?: string;
		/** A glyph before the label, decoration */
		icon?: Snippet;
		/** In the list and reachable, muted, does nothing */
		disabled?: boolean;
	}

	export interface MenuProps {
		/** The trigger's name, and the list's: "More tools" */
		label: string;
		/** What it holds, in order */
		items: MenuItem[];
		/** The trigger's glyph; an ellipsis by default */
		glyph?: Snippet;
		/** Which end of the trigger the list's own end stands on: `start` for a trigger at a row's start */
		align?: 'end' | 'start';
	}
</script>

<script lang="ts">
	import { on } from 'svelte/events';
	import { Ellipsis } from '../icons/index.js';
	import '../core/focus.css';
	import IconButton from './IconButton.svelte';

	let { label, items, glyph, align = 'end' }: MenuProps = $props();

	const uid = $props.id();
	const listId = `dcg-menu-${uid}`;
	const anchor = `--dcg-menu-${uid}`;

	let open = $state(false);
	let root = $state<HTMLElement>();
	let list = $state<HTMLElement>();

	const entries = () => [...(list?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
	const trigger = () => root?.querySelector<HTMLElement>('[data-dc="icon-button"]');

	function show(at: 'first' | 'last' | 'none') {
		if (!list) return;
		open = true;
		if (typeof list.showPopover === 'function' && !list.matches(':popover-open'))
			list.showPopover();
		const all = entries();
		if (at !== 'none') (at === 'first' ? all[0] : all[all.length - 1])?.focus();
	}

	function hide(returnFocus: boolean) {
		if (!open) return;
		open = false;
		if (list && typeof list.hidePopover === 'function' && list.matches(':popover-open'))
			list.hidePopover();
		if (returnFocus) trigger()?.focus();
	}

	/** The trigger: a press toggles; from the keyboard the focus goes into the list */
	const triggerAct = (node: HTMLElement) => {
		const offClick = on(node, 'click', (event) => {
			if (open) hide(false);
			else show((event as MouseEvent).detail === 0 ? 'first' : 'none');
		});
		const offKey = on(node, 'keydown', (event) => {
			if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
				event.preventDefault();
				show(event.key === 'ArrowDown' ? 'first' : 'last');
			} else if (event.key === 'Escape' && open) {
				event.preventDefault();
				hide(true);
			}
		});
		return () => {
			offClick();
			offKey();
		};
	};

	function onkeydown(event: KeyboardEvent) {
		const all = entries();
		const at = all.indexOf(document.activeElement as HTMLElement);
		const go = (i: number) => all[(i + all.length) % all.length]?.focus();
		if (event.key === 'ArrowDown') go(at + 1);
		else if (event.key === 'ArrowUp') go(at - 1);
		else if (event.key === 'Home') go(0);
		else if (event.key === 'End') go(all.length - 1);
		else if (event.key === 'Escape') hide(true);
		else if (event.key === 'Tab') {
			hide(false);
			return;
		} else return;
		event.preventDefault();
		event.stopPropagation();
	}

	function choose(event: MouseEvent, item: MenuItem) {
		if (item.disabled) {
			event.preventDefault();
			return;
		}
		hide(true);
		item.onselect?.();
	}

	// A press outside the open list and its trigger shuts it
	$effect(() => {
		if (!open) return;
		return on(window, 'pointerdown', (event) => {
			const target = event.target as Node;
			if (list?.contains(target) || root?.contains(target)) return;
			hide(false);
		});
	});
</script>

<span class="dcg-menu" data-dc="menu" bind:this={root} style:anchor-name={anchor}>
	<IconButton
		{label}
		aria-haspopup="menu"
		aria-expanded={open ? 'true' : 'false'}
		aria-controls={listId}
		{@attach triggerAct}
	>
		{#if glyph}{@render glyph()}{:else}<Ellipsis />{/if}
	</IconButton>
	<div
		bind:this={list}
		id={listId}
		class={['dcg-menu__list', align === 'start' && 'dcg-menu__list--start']}
		role="menu"
		aria-label={label}
		tabindex="-1"
		popover="manual"
		style:position-anchor={anchor}
		{onkeydown}
	>
		{#each items as item, index (index)}
			{#snippet face()}
				{#if item.icon}<span class="dcg-menu__icon" aria-hidden="true">
						{@render item.icon()}
					</span>{/if}<span class="dcg-menu__label">{item.label}</span>
			{/snippet}
			{#if item.href !== undefined && !item.disabled}
				<!-- The caller's href is used as given: library code cannot call resolve() from $app -->
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a
					class="dcg-menu__item"
					role="menuitem"
					tabindex="-1"
					data-dc-focus
					href={item.href}
					onclick={(event) => choose(event, item)}
				>
					{@render face()}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{:else}
				<button
					type="button"
					class="dcg-menu__item"
					role="menuitem"
					tabindex="-1"
					data-dc-focus
					aria-disabled={item.disabled ? 'true' : undefined}
					onclick={(event) => choose(event, item)}
				>
					{@render face()}
				</button>
			{/if}
		{/each}
	</div>
</span>

<style>
	.dcg-menu {
		display: inline-grid;
		flex: none;
	}

	/* The popover's own box taken away: the list draws its panel. Under the trigger, its end on the
	   trigger's end; the other side or above where there is no room */
	.dcg-menu__list {
		position-area: block-end span-inline-start;
		position-try-fallbacks:
			flip-inline,
			flip-block,
			flip-block flip-inline;
		/* The side with more room (a toolbar at the foot of a phone opens it above); the list
		   scrolls in what that side has */
		position-try-order: most-block-size;
		box-sizing: border-box;
		min-inline-size: min(12rem, calc(100vw - 2 * var(--dc-space-sm)));
		max-inline-size: calc(100vw - 2 * var(--dc-space-sm));
		max-block-size: calc(100% - 2 * var(--dc-space-xs));
		margin: var(--dc-space-xs) var(--dc-space-sm);
		padding: var(--dc-space-xs);
		overflow: hidden auto;
		overscroll-behavior: contain;
		background: var(--dcg-dialog-surface);
		border-width: var(--dc-hairline-width);
		border-style: solid;
		border-color: var(--dc-border-strong);
		border-radius: var(--dcg-radius);
		box-shadow: var(--dcg-dialog-shadow);
		color: var(--dc-text-strong);
	}

	/* A trigger at a row's start: the list's start on the trigger's start */
	.dcg-menu__list--start {
		position-area: block-end span-inline-end;
	}

	/* No anchor positioning: the list's own margin replaced the popover's `margin: auto`, which
	   with `inset: 0` is what centres it; give that back */
	@supports not (position-area: block-end) {
		.dcg-menu__list {
			margin: auto;
		}
	}

	.dcg-menu__item {
		--dc-focus-host-edge: calc(-1 * (var(--dc-focus-room) + var(--dc-focus-offset)));
		display: flex;
		align-items: center;
		gap: var(--dc-space-sm);
		box-sizing: border-box;
		inline-size: 100%;
		min-block-size: var(--dc-target-min);
		padding: var(--dc-space-xs) var(--dc-space-md);
		border: 0;
		border-radius: var(--dcg-radius-tight);
		background: none;
		color: inherit;
		font: var(--dc-type-body);
		text-align: start;
		text-decoration: none;
		cursor: pointer;
	}

	.dcg-menu__label {
		min-inline-size: 0;
		overflow-wrap: break-word;
	}

	.dcg-menu__icon {
		display: grid;
		flex: none;
		place-items: center;
	}

	.dcg-menu__icon > :global(svg) {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
	}

	@media (hover: hover) {
		.dcg-menu__item:not([aria-disabled='true']):hover {
			background: color-mix(in srgb, var(--dc-link) var(--dcg-hover-tint), transparent);
		}
	}

	.dcg-menu__item:not([aria-disabled='true']):active {
		background: color-mix(in srgb, var(--dc-link) var(--dcg-press-tint), transparent);
	}

	.dcg-menu__item[aria-disabled='true'] {
		color: var(--dc-text-muted);
		cursor: not-allowed;
	}

	/* Forced colours: the panel keeps its line, a disabled item is GrayText */
	@media (forced-colors: active) {
		.dcg-menu__list {
			border-color: var(--dc-control-forced-line);
		}

		.dcg-menu__item[aria-disabled='true'] {
			color: var(--dc-control-forced-disabled);
		}
	}
</style>
