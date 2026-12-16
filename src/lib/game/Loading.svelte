<!--
@component
Loading: a pulsing ring and a label, centred in the space it is given, while a screen loads.
From the Solo RPG's LoadScreen. It is a polite status, so a screen reader says the label once.
The ring stops pulsing under reduced motion.
-->
<script lang="ts" module>
	export interface LoadingProps {
		/** What is shown and announced */
		label?: string;
	}
</script>

<script lang="ts">
	let { label = 'Loading' }: LoadingProps = $props();
</script>

<div class="dcg-loading" role="status" aria-live="polite">
	<span class="dcg-loading__ring" aria-hidden="true"></span>
	<span class="dcg-loading__label">{label}</span>
</div>

<style>
	.dcg-loading {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--dc-space-md);
		min-height: 40dvh;
		color: var(--dc-text-muted);
	}

	/* In a game's layout it is the whole screen: the ring stands in the middle of the window */
	:global(.dcg-game-layout) > .dcg-loading {
		min-height: 100%;
	}

	.dcg-loading__ring {
		box-sizing: border-box;
		width: 48px;
		height: 48px;
		border-width: var(--dcg-loading-ring-width);
		border-style: solid;
		border-color: var(--dc-link);
		border-radius: 50%;
		opacity: 0.5;
		animation: pulse var(--dcg-dur-pulse) ease-in-out infinite;
	}

	.dcg-loading__label {
		font: var(--dcg-type-mono);
		letter-spacing: var(--dcg-tracking-mono);
		text-transform: uppercase;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 0.25;
			transform: scale(0.9);
		}

		50% {
			opacity: 0.8;
			transform: scale(1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-loading__ring {
			animation: none;
		}
	}
</style>
