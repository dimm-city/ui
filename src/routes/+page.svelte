<script lang="ts">
	import { resolve } from '$app/paths';
	import { duration } from '#lib';

	const looks = [
		{ theme: undefined, name: 'Brand (no theme)' },
		{ theme: 'paper', name: 'paper' },
		{ theme: 'neon', name: 'neon' },
		{ theme: 'system', name: 'system' }
	] as const;

	const swatches = [
		'surface-page',
		'surface-raised',
		'text-body',
		'text-muted',
		'text-title',
		'text-label',
		'accent',
		'accent-alt',
		'rule-accent',
		'link',
		'focus',
		'danger',
		'success'
	];
</script>

<main class="demo">
	<h1 class="demo__title">@dimm-city/ui</h1>
	<p class="demo__lead">
		The core: tokens, fonts and themes. Motion: state {duration.state} ms, enter {duration.enter} ms,
		overlay {duration.overlay} ms, beat {duration.beat} ms.
	</p>

	<nav aria-label="Pages">
		<p>
			<a class="demo__link" href={resolve('/reference/actions')}>
				Button and ButtonRow: the website's reference page, copied
			</a>
		</p>
		<p>
			<a class="demo__link" href={resolve('/reference/containers')}>
				Card and Grid: the website's reference page, copied
			</a>
		</p>
		<p>
			<a class="demo__link" href={resolve('/game')}>Game components: Loading and Toast</a> ·
			<a class="demo__link" href={resolve('/game/toasts')}>ToastRegion: several toasts</a>
		</p>
		<p>
			<a class="demo__link" href={resolve('/reference/google-signin')}>
				GoogleSignIn: the Google sign-in button
			</a>
		</p>
		<p>
			<a class="demo__link" href={resolve('/reference/forms')}>
				Form controls: Field, Switch, Range and Meter
			</a>
		</p>
		<p>
			<a class="demo__link" href={resolve('/reference/combobox')}>
				Combobox: a text field with suggestions
			</a>
		</p>
		<p>
			<a class="demo__link" href={resolve('/reference/pagination')}>
				Pagination: the pages of a long list
			</a>
		</p>
	</nav>

	{#each looks as look (look.name)}
		<section class="look" data-dc-theme={look.theme} aria-labelledby="look-{look.name}">
			<h2 class="look__heading" id="look-{look.name}">{look.name}</h2>
			<p class="look__logo">Dimm City</p>
			<p class="look__label">Label: Tomorrow</p>
			<p>
				Body text in Titillium Web, at the brand's measure. <a class="look__link" href="#top">
					A link
				</a> sits in a line of text.
			</p>
			<ul class="look__swatches">
				{#each swatches as role (role)}
					<li class="swatch">
						<span class="swatch__chip" style:background="var(--dc-{role})"></span>
						<code class="swatch__name">--dc-{role}</code>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</main>

<style>
	.demo {
		max-inline-size: var(--dc-frame-max);
		margin-inline: auto;
		padding: var(--dc-space-xl) var(--dc-frame-gutter);
	}

	.demo__title {
		margin: 0;
		color: var(--dc-text-title);
		font: var(--dc-type-title);
		letter-spacing: var(--dc-type-heading-tracking);
		text-transform: var(--dc-type-heading-case);
	}

	.demo__link {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	.demo__lead {
		max-inline-size: var(--dc-measure);
		font: var(--dc-type-lead);
	}

	.look {
		margin-block: var(--dc-space-xl);
		padding: var(--dc-space-lg);
		border: var(--dc-hairline-width) solid var(--dc-border);
		background: var(--dc-surface-page);
		color: var(--dc-text-body);
		font: var(--dc-type-body);
	}

	.look p {
		max-inline-size: var(--dc-measure);
	}

	.look__heading {
		margin: 0;
		color: var(--dc-text-heading);
		font: var(--dc-type-heading);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
	}

	.look__logo {
		color: var(--dc-text-title);
		font-family: var(--dc-font-logo);
		font-size: var(--dc-size-7);
	}

	.look__label {
		color: var(--dc-text-label);
		font: var(--dc-type-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	.look__link {
		color: var(--dc-link);
		text-underline-offset: var(--dc-link-underline-offset);
	}

	.look__link:hover {
		color: var(--dc-link-hover);
	}

	.look__swatches {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(14rem, 100%), 1fr));
		gap: var(--dc-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.swatch {
		display: flex;
		align-items: center;
		gap: var(--dc-space-sm);
	}

	.swatch__chip {
		inline-size: var(--dc-space-xl);
		block-size: var(--dc-space-xl);
		border: var(--dc-hairline-width) solid var(--dc-border-strong);
	}

	.swatch__name {
		min-inline-size: 0;
		overflow-wrap: anywhere;
		font: var(--dc-type-code);
	}
</style>
