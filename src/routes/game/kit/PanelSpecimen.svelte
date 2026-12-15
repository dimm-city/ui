<script lang="ts">
	/*
	 * Panel: lit (the one a screen is about: index, meta, body, foot), a head with a tool right
	 * after its title, the same head where the tool draws nothing (a guest's), and a head with an
	 * action at its end, and a head with all four (which wraps on a phone).
	 */
	import { Button } from '#lib';
	import Panel from '#lib/game/Panel.svelte';
	import QuietLink from '#lib/game/QuietLink.svelte';

	// A guest may not edit: the tools snippet is given and draws nothing
	const mayEdit = false;
</script>

<div class="spec" id="panel">
	<Panel title="Panel, lit" index="01" meta="Its meta" lit>
		<p>
			A panel is plain unless it is the one the screen is about. The lit one wears the frame, and a
			screen has one at most.
		</p>
		{#snippet action()}
			<Button href="#panel">New</Button>
		{/snippet}
		{#snippet foot()}
			<Button href="#panel">Sign in</Button>
			<QuietLink href="#panel">Shared characters</QuietLink>
		{/snippet}
	</Panel>
	<Panel title="On record" meta="9 places">
		<p>
			A head with a tool, right after the title. A player's and a guest's head has the same place,
			empty, so nothing moves when the link arrives.
		</p>
		{#snippet tools()}
			<QuietLink href="#panel" aria-label="Edit in Ops: Locations">
				{#snippet glyph()}
					<svg class="spec__glyph" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
						<path d="M4 20h4L19 9l-4-4L4 16Z M13 7l4 4" />
					</svg>
				{/snippet}
				Edit in Ops
			</QuietLink>
		{/snippet}
	</Panel>
	<Panel title="On record, for a guest" meta="9 places" data-testid="tools-empty">
		<p>The same head where the tool draws nothing: its place is there, empty.</p>
		{#snippet tools()}
			{#if mayEdit}<QuietLink href="#panel">Edit in Ops</QuietLink>{/if}
		{/snippet}
	</Panel>
	<Panel title="Entries" meta="No entries" data-testid="head-fits">
		<p>
			A narrow head with a short action: the title and the button share the first line, the count
			under the title.
		</p>
		{#snippet action()}
			<Button href="#panel">New entry</Button>
		{/snippet}
	</Panel>
	<Panel title="On record, for a guest" meta="3 characters" data-testid="head-stacks">
		<p>
			A narrow head whose title and button do not fit one line: the title, the count under it, then
			the button, all on one left edge.
		</p>
		{#snippet action()}
			<Button href="#panel">New entry</Button>
		{/snippet}
	</Panel>
	<Panel title="Characters" meta="3 characters" data-testid="head-full">
		<p>
			A head with all it may hold: its title, a tool, a meta and an action. Where they do not fit
			one line it wraps, keeps its padding, and its title keeps its words whole.
		</p>
		{#snippet tools()}
			<QuietLink href="#panel" aria-label="Edit in Ops: Characters">
				{#snippet glyph()}
					<svg class="spec__glyph" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
						<path d="M4 20h4L19 9l-4-4L4 16Z M13 7l4 4" />
					</svg>
				{/snippet}
				Edit in Ops
			</QuietLink>
		{/snippet}
		{#snippet action()}
			<Button href="#panel" aria-label="New character">New</Button>
		{/snippet}
	</Panel>
</div>

<style>
	.spec {
		display: grid;
		gap: var(--dcg-panel-gap);
	}

	.spec__glyph {
		flex: none;
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
		fill: none;
		stroke: currentColor;
		stroke-width: var(--dcg-icon-stroke);
	}
</style>
