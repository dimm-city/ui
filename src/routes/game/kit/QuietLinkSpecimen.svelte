<script lang="ts">
	/*
	 * QuietLink: a link that stands alone, one that leaves the app, and a selection's bar of quiet
	 * buttons (Publish, Unpublish, and Delete in danger) in an ActionBar. Then every answer that
	 * destroys on the panel: a Button with tone="danger" in each variant, and disabled, and a
	 * danger QuietLink as a link and as a button.
	 */
	import { Button } from '#lib';
	import ActionBar from '#lib/game/ActionBar.svelte';
	import Panel from '#lib/game/Panel.svelte';
	import QuietLink from '#lib/game/QuietLink.svelte';
</script>

<div class="spec" id="quiet-link">
	<Panel title="Quiet links" meta="QuietLink">
		<ul class="spec__links">
			<li><QuietLink href="#quiet-link">All characters</QuietLink></li>
			<li>
				<QuietLink href="#quiet-link" out outLabel="on the website" data-sveltekit-reload="">
					Market District
				</QuietLink>
			</li>
			<li><QuietLink href="#quiet-link">Undermarketcatacombsofthegloam</QuietLink></li>
			<li><QuietLink type="button">Undermarketcatacombsofthegloam</QuietLink></li>
		</ul>
	</Panel>
	<form class="spec__form" method="post" action="#quiet-link" aria-label="Locations chosen">
		<ActionBar bulk>
			{#snippet grow()}
				<span>1 chosen</span>
			{/snippet}
			{#snippet end()}
				<QuietLink name="action" value="publish">Publish</QuietLink>
				<QuietLink name="action" value="draft">Unpublish</QuietLink>
				<QuietLink name="action" value="delete" tone="danger">Delete</QuietLink>
			{/snippet}
		</ActionBar>
	</form>
	<Panel title="The answer that destroys" meta="tone danger">
		<div class="spec__danger" data-testid="danger">
			<Button variant="outline" tone="danger" type="button">Delete character</Button>
			<Button tone="danger" variant="secondary" type="button">Retire</Button>
			<Button tone="danger" variant="outline" type="button">Remove picture</Button>
			<Button tone="danger" type="button" disabled>Delete, kept</Button>
			<Button tone="danger" variant="outline" type="button" disabled>Remove, kept</Button>
			<QuietLink href="#quiet-link" tone="danger">Delete in Ops</QuietLink>
			<QuietLink type="button" tone="danger">Remove entry</QuietLink>
		</div>
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	.spec__links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--dc-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* A flex item may be narrower than its longest word: the link then breaks it */
	.spec__links > li {
		min-inline-size: 0;
	}

	.spec__form {
		margin: 0;
	}

	.spec__danger {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-md);
		align-items: center;
	}
</style>
