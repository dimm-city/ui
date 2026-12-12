<script lang="ts">
	import '#lib/game/theme.css';
	import AmbientBackground from '#lib/game/AmbientBackground.svelte';
	import GameLayout from '#lib/game/GameLayout.svelte';
	import Loading from '#lib/game/Loading.svelte';
</script>

<GameLayout>
	<AmbientBackground />
	<Loading label="Shuffling the deck" />
</GameLayout>
