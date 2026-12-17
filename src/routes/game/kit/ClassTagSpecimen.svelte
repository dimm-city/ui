<script lang="ts">
	/*
	 * ClassTag: the tag that names a class, in each specialty: its dot, then its name in words
	 * (with a long word).
	 */
	import ClassTag from '#lib/game/ClassTag.svelte';

	const names = [
		'augmerc',
		'proxy',
		'streetwarden',
		'gutterdruid',
		'cybersurgeon',
		'wirephreak',
		'technosorcerer',
		'etherlock',
		'dualist',
		'generalist'
	];
</script>

<div class="spec" id="class-tag">
	<p class="spec__note">The tag that names a class: the specialty's dot, then its name in words.</p>

	<ul class="spec__tags">
		{#each names as name (name)}
			<li><ClassTag data-dc-specialty={name}>{name}</ClassTag></li>
		{/each}
		<li><ClassTag>No specialty</ClassTag></li>
	</ul>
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

	.spec__tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.spec__tags > li {
		min-inline-size: 0;
	}
</style>
