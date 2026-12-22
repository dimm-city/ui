<script lang="ts">
	import '#lib/game/theme.css';
	import { on } from 'svelte/events';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Button, ButtonRow } from '#lib';
	import Dialog from '#lib/game/Dialog.svelte';
	import ToastRegion from '#lib/game/ToastRegion.svelte';
	import { ToastQueue, type ToastTone } from '#lib/game/toasts.svelte.js';

	// ?theme=paper|neon|print|system picks a look; ?hold keeps every toast until it is dismissed;
	// ?placement=top stands the stack at the top
	// (read in the browser only: the address has no query while the site is built)
	const query = $derived(
		typeof window !== 'undefined' ? page.url.searchParams : new URLSearchParams()
	);
	const theme = $derived(query.get('theme') ?? undefined);
	const hold = $derived(query.has('hold'));
	const placement = $derived(query.get('placement') === 'top' ? 'top' : 'bottom');

	const toasts = new ToastQueue();

	const lines: Record<ToastTone, string> = {
		status: 'You are back in the session.',
		warning: 'Connection lost. Reconnecting…',
		error: 'You must provide your name to enter a portal.'
	};

	const push = (tone: ToastTone, message = lines[tone]) =>
		toasts.push(message, hold ? { tone, timeout: 0 } : { tone });

	const click = (act: () => void) => (node: HTMLElement) => on(node, 'click', act);

	let dialogOpen = $state(false);
</script>

<div class="page" data-dc-theme={theme}>
	<main class="demo">
		<h1 class="demo__title">Toasts</h1>
		<p class="demo__lead">
			<code>ToastRegion</code> and <code>ToastQueue</code> from <code>@dimm-city/ui/game</code>:
			several toasts at once, each with its own timer and dismiss button.
		</p>
		<p>
			<a class="demo__link" href={resolve('/game')}>Game components</a>
		</p>

		<section aria-labelledby="tones">
			<h2 class="demo__heading" id="tones">Tones</h2>
			<ButtonRow>
				<Button {@attach click(() => push('status'))}>Show a status</Button>
				<Button variant="secondary" {@attach click(() => push('warning'))}>Show a warning</Button>
				<Button variant="secondary" {@attach click(() => push('error'))}>Show an error</Button>
				<Button
					variant="secondary"
					{@attach click(() =>
						toasts.push('Kai left the session.', {
							timeout: hold ? 0 : undefined,
							action: {
								label: 'Remove their token',
								onaction: () => push('status', 'Token removed.')
							}
						})
					)}
				>
					Show a question
				</Button>
			</ButtonRow>
		</section>

		<section aria-labelledby="queue">
			<h2 class="demo__heading" id="queue">Queue</h2>
			<ButtonRow>
				<Button
					variant="secondary"
					{@attach click(() => {
						push('status', 'Kai rolled 2d6: 9');
						push('warning');
						push('error');
					})}
				>
					Show three
				</Button>
				<Button
					variant="secondary"
					{@attach click(() => {
						for (let i = 1; i <= 5; i++) push('status', `Roll ${i}: 2d6 = ${i + 4}`);
					})}
				>
					Show five
				</Button>
				<Button variant="secondary" {@attach click(() => (dialogOpen = true))}>
					Open a dialog
				</Button>
			</ButtonRow>
			<p class="demo__note" data-testid="queue-count">
				{toasts.items.length} in the queue
			</p>
		</section>

		<Dialog bind:open={dialogOpen} title="Session">
			<ButtonRow>
				<Button {@attach click(() => push('status', 'Invite link copied'))}>Copy the invite</Button>
			</ButtonRow>
		</Dialog>

		<ToastRegion {toasts} {placement} />
	</main>
</div>

<style>
	.page {
		min-height: 100vh;
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
	}

	.demo {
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
	}

	.demo__note {
		min-height: 1.5em;
		font: var(--dc-type-small);
	}

	.demo__heading {
		margin: var(--dc-space-2xl) 0 0;
		font: var(--dc-type-heading);
		color: var(--dc-text-heading);
	}
</style>
