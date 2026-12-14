<script lang="ts">
	import '#lib/game/theme.css';
	import { resolve } from '$app/paths';
	import AmbientBackground from '#lib/game/AmbientBackground.svelte';
	import GameLayout from '#lib/game/GameLayout.svelte';
	import Loading from '#lib/game/Loading.svelte';
</script>

<GameLayout>
	<AmbientBackground />
	<Loading label="Shuffling the deck" />
	<a class="back" href={resolve('/game')}>Back to Game components</a>
</GameLayout>

<style>
	.back {
		position: absolute;
		inset-block-start: var(--dc-space-lg);
		inset-inline-start: var(--dc-space-lg);
		z-index: 1;
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}
</style>
