<script lang="ts">
	import '#lib/game/theme.css';
	import '#lib/game/fonts.css';
	import { on } from 'svelte/events';
	import { Button, ButtonRow } from '#lib';
	import Loading from '#lib/game/Loading.svelte';
	import Toast from '#lib/game/Toast.svelte';

	let message = $state('');
	let tone: 'status' | 'error' = $state('status');

	const show = (text: string, as: 'status' | 'error') => (node: HTMLElement) =>
		on(node, 'click', () => {
			message = text;
			tone = as;
		});
</script>

<main class="demo">
	<h1 class="demo__title">Game components</h1>
	<p class="demo__lead">
		From <code>@dimm-city/ui/game</code>, with <code>game/theme.css</code> and
		<code>game/fonts.css</code>.
	</p>

	<section aria-labelledby="loading">
		<h2 class="demo__heading" id="loading">Loading</h2>
		<Loading />
	</section>

	<section aria-labelledby="toast">
		<h2 class="demo__heading" id="toast">Toast</h2>
		<ButtonRow>
			<Button {@attach show('Save deleted', 'status')}>Show a status</Button>
			<Button variant="secondary" {@attach show('The game file could not be read', 'error')}>
				Show an error
			</Button>
		</ButtonRow>
		<Toast {message} {tone} ondismiss={() => (message = '')} />
	</section>
</main>

<style>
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

	.demo__heading {
		margin: var(--dc-space-2xl) 0 0;
		font: var(--dc-type-heading);
		color: var(--dc-text-heading);
	}
</style>
