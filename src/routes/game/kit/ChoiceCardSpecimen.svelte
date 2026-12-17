<script lang="ts">
	/*
	 * ChoiceCard: the three choices a character makes (a flaw, an ideal and a dream), told by
	 * silhouette, edge and a word.
	 */
	import ChoiceCard from '#lib/game/ChoiceCard.svelte';
</script>

<div class="spec" id="choice-card">
	<p class="spec__note">
		The three choices a character makes: a flaw, an ideal and a dream, told by silhouette, edge and
		a word.
	</p>

	<div class="spec__row">
		<ChoiceCard kind="flaw" title="Addictive Personality">
			<p>
				You chase instant gratification without weighing the consequences. The city always has one
				more hit on offer.
			</p>
			<blockquote>“Just one more, and then I'll quit.”</blockquote>
		</ChoiceCard>

		<ChoiceCard kind="ideal" title="Honor">
			<p>You believe in a code, and upholding it is your duty no matter the cost.</p>
			<blockquote>
				“I made a promise to help those in need, and I'll keep it at all costs.”
			</blockquote>
		</ChoiceCard>

		<ChoiceCard kind="dream" title="Settle a Score">
			<p>
				Settle a score from your past. Your Drive should pull you toward trouble, hard choices, and
				things worth risking your life for.
			</p>
			<blockquote>If chasing it can't change you, it ain't big enough.</blockquote>
		</ChoiceCard>
	</div>
</div>

<style>
	.spec {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-md);
	}

	.spec__note {
		max-inline-size: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	.spec__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: var(--dc-space-lg);
		padding-inline-end: var(--dc-space-sm);
	}

	.spec__row > :global(*) {
		min-inline-size: 0;
	}
</style>
