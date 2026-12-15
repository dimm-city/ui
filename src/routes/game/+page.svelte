<script lang="ts">
	import '#lib/game/theme.css';
	import '#lib/game/fonts.css';
	import { on } from 'svelte/events';
	import { Button, ButtonRow } from '#lib';
	import { resolve } from '$app/paths';
	import AmbientBackground from '#lib/game/AmbientBackground.svelte';
	import Caption from '#lib/game/Caption.svelte';
	import ConfirmDialog from '#lib/game/ConfirmDialog.svelte';
	import Dialog from '#lib/game/Dialog.svelte';
	import Loading from '#lib/game/Loading.svelte';
	import Overlay from '#lib/game/Overlay.svelte';
	import Toast from '#lib/game/Toast.svelte';

	let message = $state('');
	let tone: 'status' | 'warning' | 'error' = $state('status');

	const show = (text: string, as: 'status' | 'warning' | 'error') => (node: HTMLElement) =>
		on(node, 'click', () => {
			message = text;
			tone = as;
		});

	const click = (act: () => void) => (node: HTMLElement) => on(node, 'click', act);

	let dialogOpen = $state(false);
	let closedBy = $state('');
	let confirmOpen = $state(false);
	let answer = $state('');
	let card = $state(false);
	let ending = $state(false);
	let caption = $state(true);

	const question = 'This save is gone for good.\nThe game file stays.';
	const rules = Array.from(
		{ length: 12 },
		(_, i) => `Rule ${i + 1}: roll one d20 and read where it lands.`
	);
</script>

<main class="demo">
	<AmbientBackground --dcg-z-ambient="-1" />
	<h1 class="demo__title">Game components</h1>
	<p class="demo__lead">
		From <code>@dimm-city/ui/game</code>, with <code>game/theme.css</code> and
		<code>game/fonts.css</code>.
	</p>

	<nav aria-label="Layouts">
		<p>
			<a class="demo__link" href={resolve('/game/static')}>StaticPage</a> ·
			<a class="demo__link" href={resolve('/game/error')}>ErrorScreen</a> ·
			<a class="demo__link" href={resolve('/game/play')}>GameLayout</a> ·
			<a class="demo__link" href={resolve('/game/toasts')}>ToastRegion</a> ·
			<a class="demo__link" href={resolve('/game/hud')}>Hud</a> ·
			<a class="demo__link" href={resolve('/game/kit')}>Screen kit</a> ·
			<a class="demo__link" href={resolve('/game/dice')}>DiceThemePicker</a>
		</p>
	</nav>

	<section aria-labelledby="loading">
		<h2 class="demo__heading" id="loading">Loading</h2>
		<Loading />
	</section>

	<section aria-labelledby="dialog">
		<h2 class="demo__heading" id="dialog">Dialog and ConfirmDialog</h2>
		<ButtonRow>
			<Button {@attach click(() => (dialogOpen = true))}>Open the rules</Button>
			<Button variant="secondary" {@attach click(() => (confirmOpen = true))}>
				Delete the save
			</Button>
		</ButtonRow>
		<p class="demo__note" data-testid="dialog-result">
			{closedBy ? `Rules closed (${closedBy})` : ''}
			{answer ? `Answer: ${answer}` : ''}
		</p>
		<Dialog bind:open={dialogOpen} title="Rules" onclose={() => (closedBy = 'by the visitor')}>
			<ButtonRow>
				<Button {@attach show('Rules saved', 'status')}>Show a toast</Button>
			</ButtonRow>
			{#each rules as rule (rule)}
				<p>{rule}</p>
			{/each}
		</Dialog>
		<ConfirmDialog
			bind:open={confirmOpen}
			title="Delete the save?"
			message={question}
			confirmLabel="Delete"
			onconfirm={() => {
				answer = 'deleted';
				confirmOpen = false;
				message = 'Save deleted';
				tone = 'status';
			}}
			oncancel={() => {
				answer = 'kept';
				confirmOpen = false;
			}}
		/>
	</section>

	<section aria-labelledby="overlay">
		<h2 class="demo__heading" id="overlay">Overlay</h2>
		<ButtonRow>
			<Button
				{@attach click(() => {
					card = true;
					ending = true;
				})}
			>
				Draw the last card
			</Button>
		</ButtonRow>
		<Overlay open={card} label="The card" zIndex={5000}>
			<div class="demo__panel" data-testid="card-panel">
				<p>The tower falls.</p>
				<Button data-autofocus="" {@attach click(() => (card = false))}>Continue</Button>
			</div>
		</Overlay>
		<Overlay open={ending} label="Game over" zIndex={4900} tone="loss">
			<div class="demo__panel" data-testid="ending-panel">
				<p>Game over.</p>
				<Button {@attach click(() => (ending = false))}>Close</Button>
			</div>
		</Overlay>
	</section>

	<section aria-labelledby="caption">
		<h2 class="demo__heading" id="caption">Caption</h2>
		<div class="demo__anchor">
			<Caption open={caption} ondismiss={() => (caption = false)}>
				Draw a card each turn; a king moves the tower.
			</Caption>
			<Button {@attach click(() => (caption = true))}>Show the caption</Button>
		</div>
	</section>

	<section aria-labelledby="toast">
		<h2 class="demo__heading" id="toast">Toast</h2>
		<ButtonRow>
			<Button {@attach show('Save deleted', 'status')}>Show a status</Button>
			<Button variant="secondary" {@attach show('The save is from an older version', 'warning')}>
				Show a warning
			</Button>
			<Button variant="secondary" {@attach show('The game file could not be read', 'error')}>
				Show an error
			</Button>
		</ButtonRow>
		<Toast {message} {tone} ondismiss={() => (message = '')} />
	</section>
</main>

<style>
	.demo {
		position: relative;
		isolation: isolate;
		max-width: var(--dc-frame-max);
		margin: 0 auto;
		padding: var(--dc-space-xl) var(--dc-frame-gutter) var(--dc-space-5xl);
	}

	.demo__title {
		margin: 0;
		font: var(--dc-type-title);
		color: var(--dc-text-title);
	}

	.demo__lead {
		max-width: var(--dc-measure);
		font: var(--dc-type-lead);
	}

	.demo__link {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	.demo__note {
		min-height: 1.5em;
		font: var(--dc-type-small);
	}

	.demo__panel {
		display: grid;
		gap: var(--dc-space-md);
		padding: var(--dc-space-xl);
		background: var(--dcg-dialog-surface);
		color: var(--dc-text-body);
	}

	.demo__anchor {
		position: relative;
		margin-top: var(--dc-space-4xl);
	}

	.demo__heading {
		margin: var(--dc-space-2xl) 0 0;
		font: var(--dc-type-heading);
		color: var(--dc-text-heading);
	}
</style>
