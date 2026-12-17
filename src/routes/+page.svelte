<script lang="ts">
	import { on } from 'svelte/events';
	import { duration } from '#lib';
	import Button from '#lib/components/Button.svelte';

	const looks = [
		{ theme: undefined, name: 'Brand (no theme)' },
		{ theme: 'paper', name: 'paper' },
		{ theme: 'neon', name: 'neon' },
		{ theme: 'print', name: 'print' },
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

	// Each type role, set in itself
	const type = [
		{ role: 'title', words: 'Dimm City' },
		{ role: 'heading', words: 'What the city remembers' },
		{ role: 'subheading', words: 'Scars and favours' },
		{ role: 'lead', words: 'A weird pack shapes a dangerous city with one d20.' },
		{ role: 'body', words: 'Every roll uses one d20, and every choice leaves a scar.' },
		{ role: 'small', words: 'A session runs two to four hours.' },
		{ role: 'label', words: 'District 02' },
		{ role: 'code', words: 'font: var(--dc-type-body)' }
	];

	const space = [
		['xs', 4],
		['sm', 8],
		['md', 16],
		['lg', 24],
		['xl', 32],
		['2xl', 48],
		['3xl', 64],
		['4xl', 96],
		['5xl', 128]
	] as const;

	const motion = [
		{ name: 'state', use: 'A state change: hover, press, a toggle' },
		{ name: 'enter', use: 'Something arriving: a panel, a message' },
		{ name: 'overlay', use: 'An overlay or a dialog opening or closing' },
		{ name: 'beat', use: 'A beat in a sequence: a card turning, a roll settling' }
	] as const;

	/** Which end of its track each mark stands at: a press sends them across, each in its time */
	let across = $state(false);
</script>

<main class="demo">
	<h1 class="demo__title">@dimm-city/ui</h1>
	<p class="demo__lead">
		Dimm City's look as a library: the tokens, fonts and themes on this page, and the components in
		the menu, built on them.
	</p>

	<section class="part" aria-labelledby="type">
		<h2 class="part__heading" id="type">Type</h2>
		<ul class="rows">
			{#each type as { role, words } (role)}
				<li class="row">
					<span class="type type--{role}" style:font="var(--dc-type-{role})">{words}</span>
					<code class="row__name">--dc-type-{role}</code>
				</li>
			{/each}
		</ul>
	</section>

	<section class="part" aria-labelledby="space">
		<h2 class="part__heading" id="space">Space</h2>
		<ul class="rows">
			{#each space as [name, px] (name)}
				<li class="row row--measured">
					<span class="row__text">
						<code class="row__name">--dc-space-{name}</code>
						<span class="row__value">{px}px</span>
					</span>
					<span class="row__show">
						<span class="bar" style:inline-size="var(--dc-space-{name})"></span>
					</span>
				</li>
			{/each}
		</ul>
	</section>

	<section class="part" aria-labelledby="motion">
		<h2 class="part__heading" id="motion">Motion</h2>
		<ul class="rows">
			{#each motion as { name, use } (name)}
				<li class="row row--measured">
					<span class="row__text">
						<code class="row__name">--dc-dur-{name}</code>
						<span class="row__value">{duration[name]} ms</span>
						<span class="row__use">{use}</span>
					</span>
					<span class="row__show track">
						<span
							class={['track__mark', across && 'track__mark--across']}
							style:transition-duration="var(--dc-dur-{name})"
						></span>
					</span>
				</li>
			{/each}
		</ul>
		<p class="part__action">
			<Button
				variant="outline"
				type="button"
				{@attach (button) => on(button, 'click', () => (across = !across))}
			>
				Play the durations
			</Button>
		</p>
	</section>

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

	.part {
		margin-block: var(--dc-space-2xl);
	}

	.part__action {
		margin-block: var(--dc-space-lg) 0;
	}

	/* A row a token: what it looks like, and its name */
	.rows {
		margin: var(--dc-space-md) 0 0;
		padding: 0;
		border-block-start: var(--dc-hairline-width) solid var(--dc-border);
		list-style: none;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-xs) var(--dc-space-lg);
		align-items: baseline;
		justify-content: space-between;
		padding-block: var(--dc-space-md);
		border-block-end: var(--dc-hairline-width) solid var(--dc-border);
	}

	.row__name,
	.row__value {
		font: var(--dc-type-code);
		color: var(--dc-text-muted);
	}

	.row__value {
		color: var(--dc-text-body);
	}

	.type {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.type--title,
	.type--heading,
	.type--subheading {
		color: var(--dc-text-heading);
		letter-spacing: var(--dc-type-heading-tracking);
		word-spacing: var(--dc-type-heading-word-spacing);
		text-transform: var(--dc-type-heading-case);
	}

	.type--title {
		color: var(--dc-text-title);
	}

	.type--label {
		color: var(--dc-text-label);
		letter-spacing: var(--dc-type-label-tracking);
		text-transform: var(--dc-type-label-case);
	}

	/* A measure: its name and value, then the thing itself, under them where both do not fit */
	.row--measured {
		align-items: center;
		justify-content: start;
	}

	.row__text {
		display: flex;
		flex: 0 0 min(16rem, 100%);
		flex-wrap: wrap;
		gap: 0 var(--dc-space-md);
	}

	.row__use {
		flex-basis: 100%;
		font: var(--dc-type-small);
		color: var(--dc-text-muted);
	}

	.row__show {
		flex: 1 1 8rem;
	}

	.bar {
		display: block;
		block-size: var(--dc-space-md);
		background: var(--dc-rule-accent);
	}

	/* A mark crosses its track in the token's time when the button is pressed */
	.track {
		container-type: inline-size;
		border-block-end: var(--dc-hairline-width) solid var(--dc-border-strong);
	}

	.track__mark {
		display: block;
		inline-size: var(--dc-space-md);
		block-size: var(--dc-space-md);
		background: var(--dc-rule-accent);
		transition: translate var(--dc-dur-state) var(--dc-ease-enter);
	}

	.track__mark--across {
		translate: calc(100cqi - 100%) 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.track__mark {
			transition: none;
		}
	}

	.part__heading,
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
