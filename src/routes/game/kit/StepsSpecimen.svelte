<script lang="ts">
	/*
	 * Steps: a numbered procedure, run in order.
	 */
	import Steps from '#lib/game/Steps.svelte';
</script>

<div class="spec" id="steps">
	<p class="spec__note">A numbered procedure: the table runs it in order.</p>

	<Steps>
		<li><strong>The Dream Master describes the situation.</strong> Where you are, what's wrong.</li>
		<li><strong>A Dreamer declares an action.</strong> Say what your character does.</li>
		<li>
			<strong>If the outcome is uncertain,</strong> <a href="#steps">roll the die</a>.
		</li>
		<li><strong>The result determines what happens next.</strong></li>
	</Steps>
</div>

<style>
	.spec {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-md);
		max-inline-size: 40rem;
	}

	.spec__note {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}
</style>
