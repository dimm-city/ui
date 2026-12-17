<script lang="ts">
	/*
	 * The icons on one page: the whole set by name, then an icon where it stands (it takes the
	 * colour and the size of the text round it), at a size of its own, with a rule's own stroke,
	 * and with a name. The page's look comes from the address: ?theme=paper, neon, print or system (the
	 * default), or brand.
	 */
	import { page } from '$app/state';
	import { Button } from '#lib';
	import * as set from '#lib/icons/index.js';

	const themes = ['paper', 'neon', 'print', 'system'] as const;
	const theme = $derived.by(() => {
		const name = typeof window !== 'undefined' ? page.url.searchParams.get('theme') : null;
		if (name === 'brand') return undefined;
		return themes.find((t) => t === name) ?? 'system';
	});

	const { Check, ChevronRight, Info, OctagonAlert, TriangleAlert, X } = set;
	/** Every icon by its name, in the alphabet's order; Icon is the frame they are drawn in */
	const icons = (Object.entries(set) as [string, typeof Check][])
		.filter(([name]) => name !== 'Icon')
		.sort(([a], [b]) => a.localeCompare(b));
	const sizes = [16, 24, 32, 48];
	const strokes = [1, 1.5, 2, 3];
</script>

<svelte:head>
	<title>Icons: the set, and an icon where it stands</title>
</svelte:head>

<main class="ref" data-dc-theme={theme}>
	<div class="ref-frame">
		<header>
			<p class="ref-label" data-dc="label">Reference</p>
			<h1>Icons</h1>
			<p class="ref-lead">
				The icons the components draw, for a project's own use: Lucide's drawings, each a Svelte
				component from <code>@dimm-city/ui/icons</code>. An icon takes the colour and the size of
				the text round it. Look: {theme ?? 'brand'}.
			</p>
		</header>

		<section class="ref-section" id="set" aria-labelledby="set-heading">
			<h2 id="set-heading">The set</h2>
			<ul class="ref-set">
				{#each icons as [name, Drawing] (name)}
					<li class="ref-tile" data-testid="icon">
						<Drawing size={32} />
						<code>{name}</code>
					</li>
				{/each}
			</ul>
			<pre class="ref-code"><code
					>{`import { Check, X } from '@dimm-city/ui/icons';\n\n<Check /> Saved`}</code
				></pre>
		</section>

		<section class="ref-section" id="in-text" aria-labelledby="in-text-heading">
			<h2 id="in-text-heading">Where it stands</h2>
			<p class="ref-lead">
				No size and no colour are set on these: each icon is as large as its line's type (1em) and
				as its words are coloured.
			</p>
			<div class="ref-samples" data-testid="in-text">
				<p class="ref-sample ref-sample--heading"><Info /> A heading's icon</p>
				<p class="ref-sample"><Check /> Body text: changes saved.</p>
				<p class="ref-sample ref-sample--small"><TriangleAlert /> Small text: two fields to fix.</p>
				<p class="ref-sample ref-sample--danger"><OctagonAlert /> The danger colour: not saved.</p>
				<p class="ref-sample">
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- an anchor of this page -->
					<a href="#set">A link, with its chevron <ChevronRight /></a>
				</p>
				<div class="ref-sample"><Button variant="outline"><X /> In a button</Button></div>
			</div>
		</section>

		<section class="ref-section" id="size" aria-labelledby="size-heading">
			<h2 id="size-heading">A size of its own</h2>
			<p class="ref-lead">
				<code>size</code> is a number of pixels or a CSS length, for an icon that does not follow its
				text.
			</p>
			<ul class="ref-row">
				{#each sizes as size (size)}
					<li class="ref-tile"><Check {size} /><code>{`size={${size}}`}</code></li>
				{/each}
				<li class="ref-tile"><Check size="2lh" /><code>size="2lh"</code></li>
			</ul>
		</section>

		<section class="ref-section" id="stroke" aria-labelledby="stroke-heading">
			<h2 id="stroke-heading">A rule's own line</h2>
			<p class="ref-lead">
				A class, a <code>style</code> or a <code>data-*</code> attribute goes to the
				<code>&lt;svg&gt;</code>, and a CSS rule on it wins over the icon's own width, height, line
				weight and colour.
			</p>
			<ul class="ref-row">
				{#each strokes as weight (weight)}
					<li class="ref-tile">
						<Info size={32} style="stroke-width: {weight}" /><code>stroke-width: {weight}</code>
					</li>
				{/each}
				<li class="ref-tile">
					<Info size={32} class="ref-accent" /><code>a class of the page</code>
				</li>
			</ul>
		</section>

		<section class="ref-section" id="name" aria-labelledby="name-heading">
			<h2 id="name-heading">With a name</h2>
			<p class="ref-lead">
				An icon is decoration, hidden from a screen reader, unless it has a <code>label</code>: it
				is then an image of that name. The first of these two says "Saved"; the second says nothing,
				as the word beside it does.
			</p>
			<ul class="ref-row" data-testid="named">
				<li class="ref-tile"><Check size={32} label="Saved" /><code>label="Saved"</code></li>
				<li class="ref-tile"><Check size={32} /><span>Saved</span></li>
			</ul>
		</section>
	</div>
</main>

<style>
	.ref {
		min-height: 100vh;
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}

	.ref-frame {
		max-width: var(--dc-frame-max);
		margin-inline: auto;
		padding: var(--dc-space-2xl) var(--dc-frame-gutter) var(--dc-space-4xl);
	}

	h1,
	h2 {
		margin: 0;
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
		text-wrap: balance;
	}

	h1 {
		margin-block-start: var(--dc-space-md);
		color: var(--dc-text-title);
		font: var(--dc-type-title);
	}

	h2 {
		color: var(--dc-text-heading);
		font: var(--dc-type-heading);
	}

	.ref-label {
		margin: 0;
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.ref-lead {
		max-width: var(--dc-measure);
		margin: var(--dc-space-md) 0 0;
		font: var(--dc-type-lead);
	}

	.ref-section {
		margin-block-start: var(--dc-space-2xl);
	}

	/* The set: a tile an icon, as many to a line as fit */
	.ref-set,
	.ref-row {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		gap: var(--dc-space-sm);
		margin: var(--dc-space-lg) 0 0;
		padding: 0;
		list-style: none;
	}

	.ref-tile {
		display: grid;
		justify-items: start;
		align-content: space-between;
		gap: var(--dc-space-md);
		min-block-size: 6rem;
		padding: var(--dc-space-md);
		border: var(--dc-hairline-width) solid var(--dc-border);
		color: var(--dc-text-strong);
	}

	.ref-tile > code,
	.ref-tile > span {
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
		overflow-wrap: anywhere;
	}

	.ref-tile > code {
		font: var(--dc-type-code);
	}

	.ref-tile > :global(.ref-accent) {
		color: var(--dc-link);
		stroke-dasharray: 3;
	}

	.ref-code {
		max-width: var(--dc-measure);
		margin: var(--dc-space-lg) 0 0;
		padding: var(--dc-space-md);
		overflow-x: auto;
		border: var(--dc-hairline-width) solid var(--dc-border);
		font: var(--dc-type-code);
	}

	.ref-samples {
		display: grid;
		gap: var(--dc-space-md);
		margin-block-start: var(--dc-space-lg);
	}

	.ref-sample {
		margin: 0;
	}

	/* An icon beside words stands on their line's middle */
	.ref-sample :global(svg) {
		vertical-align: -0.125em;
	}

	.ref-sample a {
		color: var(--dc-link);
	}

	.ref-sample--heading {
		color: var(--dc-text-heading);
		font: var(--dc-type-subheading);
		letter-spacing: var(--dc-type-heading-tracking);
		text-transform: var(--dc-type-heading-case);
	}

	.ref-sample--small {
		color: var(--dc-text-muted);
		font: var(--dc-type-small);
	}

	.ref-sample--danger {
		color: var(--dc-danger);
	}
</style>
