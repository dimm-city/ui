<script lang="ts">
	/*
	 * Every animation the library ships, on one page: an entry a component, with what moves, what
	 * sets it off and the time it takes, beside a live specimen and the controls that set it off.
	 * Slow motion plays every running animation at one fifth speed. The page's look comes from the
	 * address: ?theme=paper, neon, print or system (the default), or brand.
	 */
	import '#lib/game/theme.css';
	import '#lib/game/fonts.css';
	import { on } from 'svelte/events';
	import { prefersReducedMotion } from 'svelte/motion';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import {
		Button,
		ButtonRow,
		Card,
		Combobox,
		Field,
		GoogleSignIn,
		Meter,
		Pagination,
		PickOne,
		Range,
		Switch,
		duration,
		easing
	} from '#lib';
	import { ChevronRight, X } from '#lib/icons/index.js';
	import AmbientBackground from '#lib/game/AmbientBackground.svelte';
	import Caption from '#lib/game/Caption.svelte';
	import Chip from '#lib/game/Chip.svelte';
	import ConfirmDialog from '#lib/game/ConfirmDialog.svelte';
	import Dialog from '#lib/game/Dialog.svelte';
	import Door from '#lib/game/Door.svelte';
	import Doors from '#lib/game/Doors.svelte';
	import Fold from '#lib/game/Fold.svelte';
	import GameCard from '#lib/game/GameCard.svelte';
	import Hud from '#lib/game/Hud.svelte';
	import HudCell, { type HudTone } from '#lib/game/HudCell.svelte';
	import IconButton from '#lib/game/IconButton.svelte';
	import LinkTabs from '#lib/game/LinkTabs.svelte';
	import List from '#lib/game/List.svelte';
	import ListRow from '#lib/game/ListRow.svelte';
	import Loading from '#lib/game/Loading.svelte';
	import Overlay from '#lib/game/Overlay.svelte';
	import Picker from '#lib/game/Picker.svelte';
	import Pips from '#lib/game/Pips.svelte';
	import QuietLink from '#lib/game/QuietLink.svelte';
	import Slot from '#lib/game/Slot.svelte';
	import Slots from '#lib/game/Slots.svelte';
	import Table from '#lib/game/Table.svelte';
	import ToastRegion from '#lib/game/ToastRegion.svelte';
	import { ToastQueue } from '#lib/game/toasts.svelte.js';
	import KeyArt from '../../game/gamecard/KeyArt.svelte';
	import Entry from './Entry.svelte';

	const themes = ['paper', 'neon', 'print', 'system'] as const;
	const theme = $derived.by(() => {
		const name = typeof window !== 'undefined' ? page.url.searchParams.get('theme') : null;
		if (name === 'brand') return undefined;
		return themes.find((t) => t === name) ?? 'system';
	});

	/** Slow motion: while it is on, every running animation (a CSS transition or animation, a
	 *  Svelte transition, a dialog's scrim) is held at this rate, frame by frame, so one that
	 *  starts later is slowed too */
	const SLOW = 0.2;
	let slow = $state(false);
	/** A part the browser draws inside a control (a meter's fill, a range's track, a file field's
	 *  button) is not in document.getAnimations(). A specimen with one is in a box marked
	 *  data-own-time, which gives its token the slowed time instead; what moves in that box is
	 *  left at its own rate, so nothing is slowed twice */
	const OWN = '[data-own-time]';
	const slowed = (ms: number) => (slow ? `${ms / SLOW}ms` : undefined);
	$effect(() => {
		if (!slow) return;
		let frame = 0;
		const hold = () => {
			for (const animation of document.getAnimations()) {
				const target = (animation.effect as KeyframeEffect | null)?.target;
				if (animation.playbackRate !== SLOW && !target?.closest(OWN)) {
					animation.playbackRate = SLOW;
				}
			}
			frame = requestAnimationFrame(hold);
		};
		hold();
		return () => {
			cancelAnimationFrame(frame);
			for (const animation of document.getAnimations()) animation.playbackRate = 1;
		};
	});

	/* The times the components take. The core's scale is the library's own (motion.ts, which a
	   test keeps equal to tokens.css); the rest are as tokens.css and game/theme.css have them */
	const takes = {
		state: { token: '--dc-dur-state', time: `${duration.state}ms` },
		enter: { token: '--dc-dur-enter', time: `${duration.enter}ms` },
		overlay: { token: '--dc-dur-overlay', time: `${duration.overlay}ms` },
		beat: { token: '--dc-dur-beat', time: `${duration.beat}ms` },
		press: { token: '--dc-button-press-dur', time: '80ms' },
		cardEnter: { token: '--dcg-gamecard-dur-enter', time: `${duration.enter}ms` },
		cardEntry: { token: '--dcg-gamecard-dur-entry', time: `${duration.overlay}ms` },
		cardHover: { token: '--dcg-gamecard-dur-hover', time: `${duration.state}ms` },
		ambient: { token: '--dcg-dur-ambient', time: '8s' },
		pulse: { token: '--dcg-dur-pulse', time: '1.6s' }
	};

	const tokens = [
		{ ...takes.state, use: 'A state change: hover, press, a toggle.' },
		{ ...takes.enter, use: 'Something arriving: a panel, a message.' },
		{ ...takes.overlay, use: 'Something opening, and the focus marks arriving.' },
		{ ...takes.beat, use: 'A beat in a sequence: a card turning, a roll settling.' },
		{ token: '--dc-ease-enter', time: easing.enter, use: 'Quint out, for something entering.' },
		{ token: '--dc-ease-exit', time: easing.exit, use: 'Ease in, for something leaving.' },
		{ ...takes.press, use: 'A Button going down on its plate.' },
		{ ...takes.cardEnter, use: 'A GameCard poster arriving.' },
		{ ...takes.cardEntry, use: 'A GameCard entry rising into its list.' },
		{
			token: '--dcg-gamecard-ease-entry',
			time: 'cubic-bezier(0.22, 1, 0.36, 1)',
			use: 'The curve of that rise.'
		},
		{ ...takes.cardHover, use: 'A GameCard under the pointer.' },
		{ ...takes.ambient, use: 'One life of a mote in an AmbientBackground.' },
		{ ...takes.pulse, use: "One pulse of a Loading's ring." }
	];

	const click = (act: () => void) => (node: HTMLElement) => on(node, 'click', act);
	const percent = (v: number) => `${Math.round(v * 100)}%`;
	/** The next of a list of values, round and round */
	const after = <T,>(values: T[], now: T) => values[(values.indexOf(now) + 1) % values.length];

	// Under the pointer
	let name = $state('Glowcap');
	let volume = $state(0.4);
	const tabs = [
		{ href: '#link-tabs', label: 'Yours' },
		{ href: '#link-tabs-all', label: 'All' },
		{ href: '#link-tabs-shared', label: 'Shared' }
	];
	const eyes = [
		{ value: '', label: 'Nothing' },
		{ value: 'lens', label: 'Optic Lens', meta: '1 EP · 2 Mod Slots' },
		{ value: 'night', label: 'Night Sight Implant', meta: '2 EP · 1 Mod Slot' }
	];

	// Controls that change state
	let sound = $state(true);
	const kits = [
		{ value: 'small', label: 'Small', hint: '4 slots' },
		{ value: 'medium', label: 'Medium', hint: '6 slots' },
		{ value: 'large', label: 'Large', hint: '8 slots' }
	];
	let kit = $state('medium');
	const ideals = ['Curious', 'Loyal', 'Ruthless'];
	let ideal = $state('Loyal');
	const places = {
		columns: [
			{ key: 'name', label: 'Name' },
			{ key: 'under', label: 'Under' }
		],
		rows: [
			{ name: 'Dimm City', value: '1', cells: { under: 'Nothing' } },
			{ name: 'The Burrows', value: '2', checked: true, cells: { under: 'Market District' } },
			{ name: 'The Great Market', value: '3', cells: { under: 'Market District' } }
		]
	};
	const labels = ['Begin round 1', 'Roll the dice', 'Read the result'];
	/** A button whose label changes keeps one width (Button's crossfade asks for it) */
	const fixed = 'min(13rem, 100%)';
	let label = $state(labels[0]);
	let busy = $state(false);

	// Opening and closing
	const species = ['Human', 'Sporos', 'Synth', 'Vatborn'];
	const steps = [
		{ href: '#picker', label: 'Name', index: '01' },
		{ href: '#picker-path', label: 'Path', index: '02' },
		{ href: '#picker-abilities', label: 'Abilities', index: '03' }
	];
	let stepsOpen = $state(false);
	let dialogOpen = $state(false);
	let confirmOpen = $state(false);
	let overlayOpen = $state(false);

	// Arriving and leaving
	const toasts = new ToastQueue();
	let caption = $state(false);
	let entrance = $state(0);
	const stories = [
		{ title: 'Future Lost', status: 'Escaped', detail: '12 rounds · Oct 3', good: true },
		{ title: 'District Zero', status: 'Taken by the fourth King', detail: '1 round · Oct 3' },
		{ title: 'Wolf Moon', status: 'Fell when Stability reached 0', detail: '5 rounds · Oct 3' }
	];

	// Counts and progress
	let hp = $state(12);
	let spent = $state(2);
	let stability = $state(18);
	const stabilityTone = $derived<HudTone>(
		stability <= 4 ? 'danger' : stability <= 15 ? 'warning' : 'success'
	);
</script>

<svelte:head>
	<title>Animations: everything that moves, and when</title>
</svelte:head>

<!-- An Overlay does not close itself: Escape closes this page's -->
<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape') overlayOpen = false;
	}}
/>

<main class="ref" data-dc-theme={theme}>
	<div class="ref-frame">
		<header>
			<p class="ref-label" data-dc="label">Reference</p>
			<h1>Animations</h1>
			<p class="ref-lead">
				Everything in the library that moves: what moves, what sets it off and the time it takes,
				beside the component itself. Look: {theme ?? 'brand'}.
			</p>
			{#if prefersReducedMotion.current}
				<p class="ref-lead ref-still" data-testid="reduced">
					Your device asks for reduced motion, so nothing on this page moves: every component
					changes at once.
				</p>
			{/if}
		</header>

		<div class="ref-bar">
			<Switch label="Slow motion: one fifth speed" bind:checked={slow} />
		</div>

		<section class="ref-section" id="tokens" aria-labelledby="tokens-heading">
			<h2 id="tokens-heading">The motion tokens</h2>
			<p class="ref-lead">
				The core's four durations and two curves, from <code>core/tokens.css</code>, and the game
				theme's own, from <code>game/theme.css</code>.
			</p>
			<table class="ref-tokens" data-testid="tokens">
				<thead>
					<tr><th scope="col">Token</th><th scope="col">Value</th></tr>
				</thead>
				<tbody>
					{#each tokens as { token, time, use } (token)}
						<tr>
							<th scope="row"><code>{token}</code><span>{use}</span></th>
							<td>{time}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>

		<section class="ref-section" id="pointer" aria-labelledby="pointer-heading">
			<h2 id="pointer-heading">Under the pointer</h2>
			<p class="ref-lead">
				A colour or a wash that eases in on hover and on a press. A touch screen shows the press
				alone.
			</p>

			<Entry
				id="button"
				name="Button"
				motions={[
					{ when: 'Hover', moves: 'The face takes its hover fill.', ...takes.state },
					{ when: 'Press', moves: 'The face goes down on its plate.', ...takes.press }
				]}
			>
				<ButtonRow>
					<Button>Begin</Button>
					<Button variant="secondary">Roll again</Button>
					<Button variant="outline">Clear the table</Button>
				</ButtonRow>
			</Entry>

			<Entry
				id="google-sign-in"
				name="GoogleSignIn"
				motions={[{ when: 'Hover or press', moves: 'The fill changes.', ...takes.state }]}
			>
				<div class="ref-row"><GoogleSignIn /></div>
			</Entry>

			<Entry
				id="card"
				name="Card"
				motions={[
					{
						when: 'Hover or focus',
						moves:
							"A linked card's bar and title take the accent colour; in the paper look, where both have it already, the link's.",
						...takes.state
					}
				]}
			>
				<Card title="The Burrows" eyebrow="District" href="#card" cta="Read more" headingLevel={4}>
					Tunnels under the market, lit by glowcaps.
				</Card>
			</Entry>

			<Entry
				id="field"
				name="Field"
				motions={[
					{ when: 'Hover', moves: "The control's line takes the link colour.", ...takes.state },
					{ when: 'Hover, a file field', moves: "Its button's fill changes.", ...takes.state }
				]}
			>
				<Field label="Portal name" bind:value={name} />
				<div data-own-time style:--dc-dur-state={slowed(duration.state)}>
					<Field label="Character picture" type="file" accept="image/png,image/jpeg" />
				</div>
			</Entry>

			<Entry
				id="range"
				name="Range"
				motions={[
					{ when: 'Hover', moves: "The track's line takes the link colour.", ...takes.state }
				]}
			>
				<div data-own-time style:--dc-dur-state={slowed(duration.state)}>
					<Range label="Volume" min={0} max={1} step={0.01} format={percent} bind:value={volume} />
				</div>
			</Entry>

			<Entry
				id="pagination"
				name="Pagination"
				motions={[
					{
						when: 'Hover',
						moves: 'An arrow of the compact form takes the link colour.',
						...takes.state
					}
				]}
			>
				<Pagination compact page={2} pages={7} href={() => '#pagination'} />
			</Entry>

			<Entry
				id="icon-button"
				name="IconButton"
				motions={[{ when: 'Hover', moves: 'The glyph takes the link colour.', ...takes.state }]}
			>
				<div class="ref-row">
					<IconButton label="Close"><X /></IconButton>
					<IconButton label="Next page" href="#icon-button"><ChevronRight /></IconButton>
				</div>
			</Entry>

			<Entry
				id="quiet-link"
				name="QuietLink"
				motions={[
					{ when: 'Hover', moves: "The words take the link's hover colour.", ...takes.state }
				]}
			>
				<div class="ref-row">
					<QuietLink href="#quiet-link">All characters</QuietLink>
					<QuietLink type="button" tone="danger">Remove entry</QuietLink>
				</div>
			</Entry>

			<Entry
				id="list-row"
				name="ListRow"
				motions={[{ when: 'Hover or press', moves: 'A wash comes over the row.', ...takes.state }]}
			>
				<List label="Characters">
					<ListRow title="Ash Corvane" meta="Sporos · Wirephreak" href="#list-row" />
					<ListRow title="Vesper Gloam" meta="Human · Fixer" href="#list-row" />
				</List>
			</Entry>

			<Entry
				id="door"
				name="Door"
				motions={[{ when: 'Hover or press', moves: 'A wash comes over the door.', ...takes.state }]}
			>
				<Doors>
					<Door href="#door" title="Locations" meta="42 rows" />
					<Door href="#door" title="Species" meta="7 rows" />
				</Doors>
			</Entry>

			<Entry
				id="link-tabs"
				name="LinkTabs"
				motions={[
					{
						when: 'Hover or press',
						moves: 'A tab that is not the current one takes a wash.',
						...takes.state
					}
				]}
			>
				<LinkTabs label="Whose characters" current="#link-tabs" items={tabs} />
			</Entry>

			<Entry
				id="slot"
				name="Slot"
				motions={[
					{
						when: 'Hover or press',
						moves: 'A wash comes over a slot that is a link or a control.',
						...takes.state
					}
				]}
			>
				<Slots label="Inventory">
					<Slot index="01" value="Glowcap lantern" meta="From the Codex" href="#slot" />
				</Slots>
				<Slots layout="controls" label="Augs">
					<Slot index="02" label="Left eye" name="left-eye" value="lens" options={eyes} />
				</Slots>
			</Entry>

			<Entry
				id="static-page"
				name="StaticPage"
				motions={[
					{
						when: 'Hover',
						moves: "The back link and the links in the text take the link's hover colour.",
						...takes.state
					}
				]}
			>
				<p class="ref-note">
					It is a whole page, with a title of its own, so it is not drawn here.
					<a href={resolve('/game/static')}>StaticPage on its own page</a>
				</p>
			</Entry>
		</section>

		<section class="ref-section" id="state" aria-labelledby="state-heading">
			<h2 id="state-heading">Controls that change state</h2>
			<p class="ref-lead">A press, a key or a choice moves these from one state to the other.</p>

			<Entry
				id="switch"
				name="Switch"
				motions={[
					{
						when: 'On or off',
						moves: 'The thumb slides to the other end and the track changes colour.',
						...takes.state
					},
					{ when: 'Hover', moves: "The track's line takes the link colour.", ...takes.state }
				]}
			>
				<Switch label="Sound effects" bind:checked={sound} />
			</Entry>

			<Entry
				id="pick-one"
				name="PickOne"
				motions={[
					{ when: 'A tile is chosen', moves: 'Its line and its tint change.', ...takes.state },
					{ when: 'Hover', moves: "The tile's line takes the link colour.", ...takes.state }
				]}
			>
				<PickOne legend="Kit size" options={kits} bind:value={kit} />
			</Entry>

			<Entry
				id="chip"
				name="Chip"
				motions={[
					{
						when: 'Hover or press',
						moves: 'A chip that is a button takes a wash.',
						...takes.state
					},
					{ when: 'Pressed or let go', moves: 'The chosen tint comes or goes.', ...takes.state }
				]}
			>
				<ul class="ref-row" aria-label="Ideals from the book">
					{#each ideals as word (word)}
						<li><Chip label={word} pressed={ideal === word} onclick={() => (ideal = word)} /></li>
					{/each}
				</ul>
			</Entry>

			<Entry
				id="list-row-box"
				name="ListRow, a row you choose"
				motions={[
					{
						when: 'Ticked or cleared',
						moves:
							"The row's tint comes or goes. Under the pointer the wash lies over it: tick with the Space key, or move the pointer away.",
						...takes.state
					},
					{ when: 'Hover or press', moves: 'A wash comes over the row.', ...takes.state }
				]}
			>
				<List label="Abilities">
					<ListRow title="Ghost in the Wire" meta="Link 1" name="ability" value="ghost" />
					<ListRow title="Signal Thief" meta="Link 2" name="ability" value="thief" checked />
				</List>
			</Entry>

			<Entry
				id="table"
				name="Table"
				motions={[
					{ when: 'A row is ticked or cleared', moves: 'Its tint comes or goes.', ...takes.state }
				]}
			>
				<Table {...places} selectable="place" aria-label="Places" />
			</Entry>

			<Entry
				id="button-crossfade"
				name="Button, a label that changes"
				motions={[
					{
						when: 'The label changes',
						moves: 'With crossfade, the old label fades out, then the new one fades in.',
						token: takes.state.token,
						time: `${duration.state / 2}ms each, ${takes.state.time} in all`
					}
				]}
			>
				<ButtonRow>
					<Button crossfade={label} --dc-button-min-width={fixed} data-testid="crossfade">
						{label}
					</Button>
					<Button variant="outline" {@attach click(() => (label = after(labels, label)))}>
						Swap the label
					</Button>
				</ButtonRow>
				<ButtonRow>
					<Button
						variant="secondary"
						crossfade={busy ? 'busy' : 'idle'}
						{busy}
						--dc-button-min-width={fixed}
					>
						{busy ? 'Rolling…' : 'Roll the dice'}
					</Button>
					<Button variant="outline" {@attach click(() => (busy = !busy))}>Toggle busy</Button>
				</ButtonRow>
			</Entry>
		</section>

		<section class="ref-section" id="opening" aria-labelledby="opening-heading">
			<h2 id="opening-heading">Opening and closing</h2>
			<p class="ref-lead">
				What opens drops or rises into place, quick off the mark with a long settle. What shuts goes
				faster.
			</p>

			<Entry
				id="fold"
				name="Fold"
				motions={[
					{
						when: 'A press opens it',
						moves: 'The chevron turns, and what it holds drops 8px into place as it fades in.',
						...takes.overlay
					},
					{
						when: 'A press shuts it',
						moves:
							'The chevron turns back, and what it holds goes up 4px as it fades out, then gives up its room.',
						...takes.enter
					},
					{ when: 'Hover or press', moves: 'A wash comes over the row.', ...takes.state }
				]}
			>
				<!-- The fade of what a fold holds as it shuts is not in document.getAnimations() -->
				<div
					data-own-time
					style:--dc-dur-state={slowed(duration.state)}
					style:--dc-dur-enter={slowed(duration.enter)}
					style:--dc-dur-overlay={slowed(duration.overlay)}
				>
					<Fold title="Filters" meta="None in force" data-testid="fold">
						<p>A form's fields stand here, in the panel's padding.</p>
					</Fold>
					<Fold title="What it is for" meta="Open at first" open>
						<p>A fold that is open from the start does not move as the page loads.</p>
					</Fold>
				</div>
			</Entry>

			<Entry
				id="combobox"
				name="Combobox"
				motions={[
					{
						when: 'Typing, or the Down arrow',
						moves: 'The list drops 8px into place as it fades in.',
						...takes.overlay
					},
					{
						when: 'An option is taken, Escape, or the field is left',
						moves: 'The list goes up 4px as it fades out.',
						...takes.enter
					}
				]}
			>
				<div class="ref-room">
					<Combobox label="Species" options={species} hint="One of the list, or your own." />
				</div>
			</Entry>

			<Entry
				id="picker"
				name="Picker"
				motions={[
					{ when: 'Its list opens', moves: 'The caret turns over.', ...takes.overlay },
					{ when: 'Its list shuts', moves: 'The caret turns back.', ...takes.enter },
					{ when: 'Hover or press', moves: 'A wash comes over the box.', ...takes.state }
				]}
			>
				<div>
					<Picker
						label="Path"
						expanded={stepsOpen}
						controls="picker-steps"
						onclick={() => (stepsOpen = !stepsOpen)}
					/>
					<div id="picker-steps" hidden={!stepsOpen}>
						<LinkTabs label="Steps" upright current="#picker-path" items={steps} />
					</div>
				</div>
			</Entry>

			<Entry
				id="dialog"
				name="Dialog and ConfirmDialog"
				motions={[
					{
						when: 'It opens',
						moves: 'The panel fades in and rises 16px, and the scrim fades in.',
						...takes.overlay
					},
					{
						when: 'It closes',
						moves: 'The panel sinks 8px as it fades out, and the scrim fades out.',
						...takes.enter
					},
					{
						when: 'Hover, the close button',
						moves: 'It brightens and takes a line.',
						...takes.state
					},
					{
						when: 'The body scrolls',
						moves: 'A chevron that says more lies below fades in or out.',
						...takes.enter
					}
				]}
			>
				<ButtonRow>
					<Button variant="outline" {@attach click(() => (dialogOpen = true))}>
						Open the dialog
					</Button>
					<Button variant="outline" {@attach click(() => (confirmOpen = true))}>
						Ask a question
					</Button>
				</ButtonRow>
			</Entry>

			<Entry
				id="overlay"
				name="Overlay"
				motions={[
					{
						when: 'It opens',
						moves: 'The scrim fades in and the panel rises 16px as it fades in.',
						...takes.overlay
					},
					{
						when: 'It closes',
						moves: 'The scrim fades out and the panel shrinks a little as it fades out.',
						...takes.enter
					}
				]}
			>
				<ButtonRow>
					<Button variant="outline" {@attach click(() => (overlayOpen = true))}>
						Open the overlay
					</Button>
				</ButtonRow>
			</Entry>
		</section>

		<section class="ref-section" id="arriving" aria-labelledby="arriving-heading">
			<h2 id="arriving-heading">Arriving and leaving</h2>
			<p class="ref-lead">Something new on the screen comes in over a short rise or a fade.</p>

			<Entry
				id="focus-marks"
				name="Focus marks"
				motions={[
					{
						when: 'Tab, Shift+Tab or an arrow key moves the focus',
						moves:
							'The marks start 10px (--dc-focus-travel) off their place on the side the focus came from, and settle: down from above after the control before, up from below after the one after. A link in text keeps its ticks still.',
						...takes.overlay
					},
					{ when: 'The same move', moves: 'The marks fade in.', ...takes.state }
				]}
			>
				<div data-testid="focus-marks">
					<Field label="Call sign" value="Glowcap" />
					<Field label="District" value="The Burrows" />
					<Field label="Crew" value="Night Market" />
				</div>
			</Entry>

			<Entry
				id="toast"
				name="Toast and ToastRegion"
				motions={[
					{
						when: 'A toast arrives or leaves',
						moves: 'It rises 8px as it fades in, and sinks as it fades out.',
						...takes.enter
					}
				]}
			>
				<ButtonRow>
					<Button variant="outline" {@attach click(() => toasts.push('Save deleted.'))}>
						Show a toast
					</Button>
				</ButtonRow>
			</Entry>

			<Entry
				id="caption"
				name="Caption"
				motions={[{ when: 'It shows or hides', moves: 'It fades in or out.', ...takes.enter }]}
			>
				<div class="ref-anchor">
					<Caption open={caption} ondismiss={() => (caption = false)}>
						Draw a card each turn.
					</Caption>
					<Button variant="outline" {@attach click(() => (caption = !caption))}>
						{caption ? 'Hide the caption' : 'Show the caption'}
					</Button>
				</div>
			</Entry>

			<Entry
				id="game-card"
				name="GameCard"
				motions={[
					{ when: 'A poster is drawn', moves: 'It fades in and rises 8px.', ...takes.cardEnter },
					{
						when: 'An entry is drawn',
						moves: 'It fades in and rises 20px, each 50ms after the one before.',
						...takes.cardEntry
					},
					{
						when: 'Hover',
						moves:
							"An entry's fill changes and its chevron moves 3px on. A poster's remove button takes a wash.",
						...takes.cardHover
					}
				]}
			>
				<ButtonRow>
					<Button variant="outline" {@attach click(() => entrance++)}>Replay the entrance</Button>
				</ButtonRow>
				{#key entrance}
					<div class="ref-poster" data-testid="cards">
						<GameCard
							title="Future Lost"
							headingLevel={4}
							description="Escape a failing tower, one card at a time."
							meta="About 30 min"
							onremove={() => {}}
							removeLabel="Remove Future Lost"
						>
							{#snippet art()}<KeyArt seed="future-lost" />{/snippet}
							{#snippet actions(titleId)}
								<Button variant="secondary" aria-describedby={titleId}>Play</Button>
							{/snippet}
						</GameCard>
					</div>
					<ul class="ref-stories">
						{#each stories as story, index (story.title)}
							<GameCard
								variant="entry"
								title={story.title}
								{index}
								status={story.status}
								tone={story.good ? 'accent' : 'danger'}
								detail={story.detail}
								actionLabel="Read story"
								onopen={() => {}}
							/>
						{/each}
					</ul>
				{/key}
			</Entry>
		</section>

		<section class="ref-section" id="counts" aria-labelledby="counts-heading">
			<h2 id="counts-heading">Counts and progress</h2>
			<p class="ref-lead">A number that changes moves its bar or its pips to the new value.</p>

			<Entry
				id="meter"
				name="Meter"
				motions={[{ when: 'The value changes', moves: 'The fill slides to it.', ...takes.beat }]}
			>
				<div data-own-time style:--dc-dur-beat={slowed(duration.beat)}>
					<Meter
						label="HP"
						value={hp}
						max={15}
						low={5}
						high={10}
						optimum={15}
						valueText="{hp} / 15"
						data-testid="meter"
					/>
				</div>
				<ButtonRow>
					<Button variant="outline" {@attach click(() => (hp = after([12, 3, 8, 15], hp)))}>
						Change the value
					</Button>
				</ButtonRow>
			</Entry>

			<Entry
				id="pips"
				name="Pips"
				motions={[{ when: 'The count changes', moves: 'Its pips fill or empty.', ...takes.state }]}
			>
				<Pips value={spent} max={6} data-testid="pips">{spent} of 6 spent</Pips>
				<ButtonRow>
					<Button variant="outline" {@attach click(() => (spent = after([2, 5, 6, 0], spent)))}>
						Change the count
					</Button>
				</ButtonRow>
			</Entry>

			<Entry
				id="hud-cell"
				name="HudCell"
				motions={[
					{
						when: 'The value changes',
						moves: 'The bar under it grows or shrinks.',
						...takes.overlay
					},
					{
						when: 'The tone changes',
						moves: "The value's colour and the cell's tint change.",
						...takes.overlay
					}
				]}
			>
				<Hud label="Game status">
					<HudCell
						label="Stability"
						value={stability}
						max={20}
						tone={stabilityTone}
						fraction={stability / 20}
						data-testid="hud-cell"
					/>
					<HudCell label="Tokens" value={6} max={10} fraction={0.6} />
				</Hud>
				<ButtonRow>
					<Button
						variant="outline"
						{@attach click(() => (stability = after([18, 11, 3], stability)))}
					>
						Change the value
					</Button>
				</ButtonRow>
			</Entry>
		</section>

		<section class="ref-section" id="loops" aria-labelledby="loops-heading">
			<h2 id="loops-heading">Loops</h2>
			<p class="ref-lead">Motion that runs with nothing to set it off, for as long as it shows.</p>

			<Entry
				id="loading"
				name="Loading"
				motions={[
					{
						when: 'Always',
						moves: 'The ring swells and brightens, then shrinks and dims.',
						...takes.pulse
					}
				]}
			>
				<Loading />
			</Entry>

			<Entry
				id="ambient-background"
				name="AmbientBackground"
				motions={[
					{
						when: 'Always',
						moves:
							'Motes drift, each fading in and out over one life. It is drawn on a canvas, so slow motion does not slow it, and it stops while a dialog is open.',
						...takes.ambient
					}
				]}
			>
				<div class="ref-ambient"><AmbientBackground --dcg-z-ambient="0" /></div>
			</Entry>
		</section>
	</div>

	<Dialog bind:open={dialogOpen} title="Rules">
		{#each { length: 16 }, line}
			<p>Rule {line + 1}: draw a card each turn, and read it before the next.</p>
		{/each}
	</Dialog>
	<ConfirmDialog
		bind:open={confirmOpen}
		title="Delete the save?"
		message="Round 3 of Future Lost will be gone."
		confirmLabel="Delete"
		onconfirm={() => (confirmOpen = false)}
		oncancel={() => (confirmOpen = false)}
	/>
	<Overlay open={overlayOpen} label="The card">
		<div class="ref-panel" data-dc-theme={theme} data-testid="overlay-panel">
			<p>The tower falls.</p>
			<Button data-autofocus="" {@attach click(() => (overlayOpen = false))}>Continue</Button>
		</div>
	</Overlay>
	<ToastRegion {toasts} />
</main>

<style>
	.ref {
		min-height: 100vh;
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}

	.ref-frame {
		max-width: var(--dc-frame-max);
		margin-inline: auto;
		padding: var(--dc-space-2xl) var(--dc-frame-gutter) var(--dc-space-4xl);
	}

	h1,
	h2 {
		margin: 0;
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
		text-wrap: balance;
		/* Large text on a phone: "Animations" breaks rather than widen the page */
		overflow-wrap: break-word;
	}

	h1 {
		margin-block-start: var(--dc-space-md);
		color: var(--dc-text-title);
		font: var(--dc-type-title);
	}

	h2 {
		color: var(--dc-text-heading);
		font: var(--dc-type-heading);
	}

	.ref-label {
		margin: 0;
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.ref-lead {
		max-width: var(--dc-measure);
		margin: var(--dc-space-md) 0 0;
		font: var(--dc-type-lead);
		overflow-wrap: break-word;
	}

	.ref-still {
		color: var(--dc-text-strong);
	}

	.ref-section {
		margin-block-start: var(--dc-space-2xl);
	}

	/* The entries of a section start under its lead */
	.ref-section > .ref-lead {
		margin-block-end: var(--dc-space-xl);
	}

	/* Slow motion stays in reach down the page. On a phone it scrolls away, as the site's bar
	   does, so large text does not leave it filling the screen */
	.ref-bar {
		margin-block-start: var(--dc-space-lg);
		padding-block: var(--dc-space-sm);
		border-block-end: var(--dc-hairline-width) solid var(--dc-border);
		background: var(--dc-surface-page);
	}

	@media (min-width: 52rem) {
		.ref-bar {
			position: sticky;
			inset-block-start: var(--site-bar, 0px);
			z-index: 3;
		}

		/* A heading or an entry opened by its address stands clear of the two bars */
		.ref .ref-frame :global([id]) {
			scroll-margin-block-start: calc(var(--site-bar, 0px) + var(--dc-space-4xl));
		}
	}

	.ref-tokens {
		max-width: 40rem;
		inline-size: 100%;
		margin-block-start: var(--dc-space-lg);
		border-collapse: collapse;
		font: var(--dc-type-small);
		text-align: start;
	}

	.ref-tokens th,
	.ref-tokens td {
		padding: var(--dc-space-sm) var(--dc-space-md) var(--dc-space-sm) 0;
		border-block-end: var(--dc-hairline-width) solid var(--dc-border);
		font-weight: 400;
		text-align: start;
		vertical-align: top;
		/* Large text on a phone: a long token breaks rather than widen the page */
		overflow-wrap: anywhere;
	}

	.ref-tokens thead th {
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.ref-tokens td {
		color: var(--dc-text-strong);
		font: var(--dc-type-code);
	}

	.ref-tokens code {
		display: block;
		color: var(--dc-text-strong);
		font: var(--dc-type-code);
	}

	.ref-tokens span {
		color: var(--dc-text-muted);
	}

	/* Specimens and their controls side by side, wrapping */
	.ref-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--dc-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.ref-note {
		max-width: var(--dc-measure);
		margin: 0;
	}

	/* A Combobox's list hangs over what follows: room for it, so it covers no other entry */
	.ref-room {
		min-block-size: 16rem;
	}

	/* A Caption stands above the positioned element it is in */
	.ref-anchor {
		position: relative;
		justify-self: start;
		max-inline-size: 100%;
		margin-block-start: var(--dc-space-3xl);
	}

	/* A poster spans five rows of the grid it stands in */
	.ref-poster {
		display: grid;
		max-width: 22rem;
	}

	.ref-stories {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr));
		gap: var(--dc-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* An AmbientBackground fills its positioned parent */
	.ref-ambient {
		position: relative;
		block-size: 12rem;
		overflow: hidden;
		border: var(--dc-hairline-width) solid var(--dc-border);
	}

	.ref-panel {
		display: grid;
		gap: var(--dc-space-md);
		padding: var(--dc-space-xl);
		background: var(--dcg-dialog-surface);
		color: var(--dc-text-body);
	}

	a {
		color: var(--dc-link);
	}
</style>
