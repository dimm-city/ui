<!--
@component
ErrorScreen: the one error layout of a game (a page not found, a load that failed, a game that
cannot be found): a title, one sentence, and a way home. From the Solo RPG's ErrorScreen.

It covers the viewport. It sets no document title: the app does.
-->
<script lang="ts" module>
	export interface ErrorScreenProps {
		/** One sentence that says what went wrong */
		message: string;
		/** Where the way home goes, already resolved by the app's routing */
		homeHref: string;
		/** The way home's label */
		homeLabel?: string;
		/** The heading */
		title?: string;
	}
</script>

<script lang="ts">
	import Button from '../components/Button.svelte';

	let {
		message,
		homeHref,
		homeLabel = 'Back to home',
		title = 'Signal lost'
	}: ErrorScreenProps = $props();

	const uid = $props.id();
	const titleId = `dcg-error-${uid}`;
</script>

<section class="dcg-error" aria-labelledby={titleId}>
	<div class="dcg-error__panel">
		<h1 class="dcg-error__title" id={titleId}>{title}</h1>
		<p class="dcg-error__message">{message}</p>
		<Button href={homeHref} back>{homeLabel}</Button>
	</div>
</section>

<style>
	.dcg-error {
		position: fixed;
		inset: 0;
		z-index: var(--dcg-z-page);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--dc-space-lg) var(--dc-space-md);
		background: var(--dcg-error-surface);
		text-align: center;
	}

	.dcg-error__panel {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		max-width: var(--dcg-error-max-width);
	}

	.dcg-error__title {
		margin: 0 0 var(--dc-space-md);
		font: var(--dc-type-title);
		letter-spacing: var(--dc-type-heading-tracking);
		text-transform: var(--dc-type-heading-case);
		overflow-wrap: normal;
		color: var(--dc-accent);
	}

	.dcg-error__message {
		margin: 0 0 var(--dc-space-xl);
		font: var(--dc-type-body);
		color: var(--dc-text-body);
	}
</style>
