<script lang="ts">
	import '#lib/game/theme.css';
	import { resolve } from '$app/paths';
	import ErrorScreen from '#lib/game/ErrorScreen.svelte';
</script>

<ErrorScreen message="That game could not be found." homeHref={resolve('/game')} />
