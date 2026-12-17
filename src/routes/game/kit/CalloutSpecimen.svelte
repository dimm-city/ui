<script lang="ts">
	/*
	 * Callout: the book's asides, nine kinds, each told by its silhouette, its edge and its label
	 * word.
	 */
	import Callout from '#lib/game/Callout.svelte';
</script>

<div class="spec" id="callout">
	<p class="spec__note">
		The book's asides: nine kinds, each told by its silhouette, its edge and its label word.
	</p>

	<div class="spec__grid">
		<Callout kind="note">
			<p>Pick a Spec. Spend 6 Spec Points.</p>
		</Callout>
		<Callout kind="warning">
			<p>Trauma Patches stabilize a dying character but do not restore HP.</p>
		</Callout>
		<Callout kind="dm">
			<p>
				If a player hasn't chosen starting gear by the end of session zero, hand them a Scavenger
				Pack and move on.
			</p>
		</Callout>
		<Callout kind="vibe">
			<p>The rain in Dimm City never quite stops. It just changes colour under the signage.</p>
		</Callout>
		<Callout kind="origin">
			<p>You didn't choose the street. The street chose you.</p>
		</Callout>
		<Callout kind="location">
			<p>
				The Undercroft: three levels of flooded parking under the old ArkD tower, lit by whatever
				the squatters can wire.
			</p>
		</Callout>
		<Callout kind="visit">
			<p>
				The Neon Bazaar doesn't close. If you can name it, someone there is selling a knockoff of it
				two stalls down.
			</p>
		</Callout>
		<Callout kind="example">
			<p>The Dream Master: "The guard turns toward you. What do you do?"</p>
			<p>You: "I flip the noodle cart into the doorway."</p>
		</Callout>
		<Callout kind="read-aloud">
			<p>
				The elevator opens on a corridor of humming neon. At the far end, a door stands ajar, and
				something behind it is breathing.
			</p>
		</Callout>
	</div>

	<div class="spec__grid">
		<Callout kind="note" title="Spec Points" label="Rule">
			<p>A title and a label of your own. Spend them before the first roll.</p>
			<ul>
				<li>Pick a Spec.</li>
				<li>Spend 6 Spec Points.</li>
			</ul>
		</Callout>
		<Callout kind="dm" title="Pacing" level={4} label="DM only">
			<p>Keep the first scene short.</p>
		</Callout>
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

	.spec__grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--dc-space-lg);
		padding-inline-end: var(--dcg-sheet-shadow-x);
	}

	.spec__grid > :global(*) {
		min-inline-size: 0;
	}
</style>
