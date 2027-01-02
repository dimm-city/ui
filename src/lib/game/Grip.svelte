<!--
@component
Grip: the handle that moves a row of a list (a `ListRow`'s `handle`). Dragged up or down, it
moves its row as the pointer passes the rows round it; pressed, it opens the same moves as a
`Menu` (to the top, up, down, to the bottom), which is how the keyboard moves a row and how
anyone moves one without dragging (WCAG 2.5.7). A move that leads nowhere (up, for the first row)
stays in the menu, disabled.

`label` names it ("Move The toll"), `at` is the row's place from 0 and `count` how many rows the
list has. `onmove(to, done)` is called with the place the row goes to: while a drag passes a row
(`done` false: the list draws the new order) and once where the row ends up (`done` true: the
app keeps it), and once, `done`, for a move chosen in the menu. `onlift(lifted)` says a drag began
or ended, for the row's `lifted`. The rows are the `li`s of the list the grip stands in, so they
must be drawn in the order `onmove` gives. `words` are the menu's, in English by default.

The trigger is an `IconButton` (a 44px square) under a grab cursor; it takes no touch scrolling,
so a finger drags the row and the list scrolls by the row's words. No token of its own.
-->
<script lang="ts" module>
	export interface GripProps {
		/** Its name: "Move The toll" */
		label: string;
		/** The row's place in the list, from 0 */
		at: number;
		/** How many rows the list has */
		count: number;
		/** The place the row goes to; `done` once it is where it stays */
		onmove: (to: number, done: boolean) => void;
		/** A drag began (true) or ended (false) */
		onlift?: (lifted: boolean) => void;
		/** The menu's words */
		words?: { top: string; up: string; down: string; bottom: string };
	}
</script>

<script lang="ts">
	import { on } from 'svelte/events';
	import { Icon } from '../icons/index.js';
	import Menu from './Menu.svelte';

	let {
		label,
		at,
		count,
		onmove,
		onlift,
		words = { top: 'Move to top', up: 'Move up', down: 'Move down', bottom: 'Move to bottom' }
	}: GripProps = $props();

	/** A press this far from where it began is a drag */
	const SLOP = 5;

	let root = $state<HTMLElement>();
	// The press that ends a drag opens nothing
	let dragged = false;

	let items = $derived([
		{ label: words.top, disabled: at === 0, onselect: () => onmove(0, true) },
		{ label: words.up, disabled: at === 0, onselect: () => onmove(at - 1, true) },
		{ label: words.down, disabled: at === count - 1, onselect: () => onmove(at + 1, true) },
		{ label: words.bottom, disabled: at === count - 1, onselect: () => onmove(count - 1, true) }
	]);

	function onpointerdown(event: PointerEvent) {
		if (event.button !== 0) return;
		const startY = event.clientY;
		const from = at;
		let lifted = false;
		const offs: (() => void)[] = [];

		const move = (e: PointerEvent) => {
			if (!lifted) {
				if (Math.abs(e.clientY - startY) < SLOP) return;
				lifted = dragged = true;
				onlift?.(true);
			}
			const rows = [...(root?.closest('li')?.parentElement?.children ?? [])];
			let to = rows.findIndex((row) => e.clientY < row.getBoundingClientRect().bottom);
			if (to < 0) to = rows.length - 1;
			if (to !== at) onmove(to, false);
		};
		const up = () => {
			for (const off of offs) off();
			if (!lifted) return;
			onlift?.(false);
			if (at !== from) onmove(at, true);
			setTimeout(() => (dragged = false));
		};
		// On the window: the row is moved in the page while it is dragged, and a pointer's capture
		// does not outlive that
		offs.push(
			on(window, 'pointermove', move),
			on(window, 'pointerup', up),
			on(window, 'pointercancel', up),
			// No text is selected by the drag
			on(document, 'selectstart', (e) => lifted && e.preventDefault())
		);
	}

	function onclickcapture(event: MouseEvent) {
		if (!dragged) return;
		event.stopPropagation();
		event.preventDefault();
	}
</script>

<!-- The span hears the press its button takes: the button is the control -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<span class="dcg-grip" data-dc="grip" bind:this={root} {onpointerdown} {onclickcapture}>
	<Menu {label} {items} align="start">
		{#snippet glyph()}
			<!-- Lucide's grip-vertical (lucide.dev, ISC: icons/LICENSE.txt) -->
			<Icon>
				<circle cx="9" cy="12" r="1" /><circle cx="9" cy="5" r="1" /><circle cx="9" cy="19" r="1" />
				<circle cx="15" cy="12" r="1" /><circle cx="15" cy="5" r="1" /><circle
					cx="15"
					cy="19"
					r="1"
				/>
			</Icon>
		{/snippet}
	</Menu>
</span>

<style>
	.dcg-grip {
		display: grid;
		touch-action: none;
	}

	.dcg-grip :global([data-dc='icon-button']) {
		cursor: grab;
	}
</style>
