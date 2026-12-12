<!--
@component
GameLayout: the fixed, full-screen box a game plays in. While it is in the page, the document
does not scroll; the lock goes when it leaves. From the Solo RPG's app/GameLayout.

What else the app hides while a game is on screen (its own header and footer) is the app's
business, not this component's.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface GameLayoutProps {
		/** The game */
		children: Snippet;
	}
</script>

<script lang="ts">
	import { scrollLock } from '../internal/scroll-lock.js';

	let { children }: GameLayoutProps = $props();
</script>

<div class="dcg-game-layout" {@attach scrollLock}>
	{@render children()}
</div>

<style>
	.dcg-game-layout {
		position: fixed;
		inset: 0;
		overflow: hidden;
	}

	/* A phone, or a short window: toolbar elements may stand out of the box */
	@media (max-width: 450px) or (max-height: 600px) {
		.dcg-game-layout {
			overflow: visible;
		}
	}
</style>
