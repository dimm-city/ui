<script lang="ts">
	import '#lib/game/theme.css';
	import { resolve } from '$app/paths';
	import AmbientBackground from '#lib/game/AmbientBackground.svelte';
	import StaticPage from '#lib/game/StaticPage.svelte';
</script>

<div class="page">
	<AmbientBackground --dcg-z-ambient="-1" />
	<StaticPage title="Game Guide" backHref={resolve('/game')}>
		<p>
			Each turn, draw a card and read it aloud. A king moves the tower; when the fourth king
			appears, the game ends.
		</p>
		<p>Roll one d20 when the outcome is uncertain, and read where it lands.</p>
		<p>
			The rules are based on <a href="https://loottheroom.itch.io/wretched">The Wretched</a>; a text
			link in the page takes the look's link colour.
		</p>
	</StaticPage>
</div>

<style>
	.page {
		position: relative;
		isolation: isolate;
		min-height: 100dvh;
	}
</style>
