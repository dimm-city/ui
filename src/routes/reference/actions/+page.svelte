<script lang="ts">
	/*
	 * A copy of the website's /reference/actions page (dimm-city-web 53699dc,
	 * packages/dimm-city-components/src/routes/reference/actions/+page.svelte), with only the
	 * Button and ButtonRow specimens (Link and SiteMap stay in the website). Kept the same so
	 * the two pages can be compared pixel for pixel (scripts/compare-reference.mjs).
	 */
	import { Button, ButtonRow } from '#lib';

	import { on } from 'svelte/events';

	const here = '/reference/actions';

	let roll = $state<number>();

	/** A step button that stays in place while its label changes (`crossfade`) */
	const steps = ['Begin round 1', 'Roll the dice', 'Read the result'];
	let step = $state(0);
	const nextStep = (button: HTMLElement) =>
		on(button, 'click', () => (step = (step + 1) % steps.length));

	/** A Button takes no onclick: what it does comes in as an attachment */
	const rollD20 = (button: HTMLElement) =>
		on(button, 'click', () => (roll = 1 + Math.floor(Math.random() * 20)));
</script>

<svelte:head>
	<title>Actions: Button and ButtonRow</title>
</svelte:head>

<!-- What a narrow column holds: shown once on the page and once on a card -->
{#snippet narrow()}
	<Button href={here}>Pledge $33 for the Market Digital Package</Button>
	<ButtonRow>
		<Button type="submit">Sign in with Google</Button>
		<Button variant="secondary" href={here}>Choose a Free Microgame</Button>
	</ButtonRow>
	<ButtonRow>
		<Button href={here}>Open the Spore</Button>
		<Button variant="secondary" href="/favicon.svg" download>Download PDF</Button>
	</ButtonRow>
	<ButtonRow align="center">
		<Button disabled>Sold out</Button>
	</ButtonRow>
{/snippet}

<main class="ref">
	<div class="ref-frame">
		<header>
			<p class="ref-label" data-dc="label">Reference</p>
			<h1>Actions</h1>
			<p class="ref-lead">
				Button and ButtonRow: every variant, alone and in rows, across the page and in a 300px
				column, on the page and on a card. Hover, focus (Tab) and press are live.
			</p>
		</header>

		<section class="ref-section" id="button">
			<h2>Button</h2>

			<p class="ref-label" data-dc="label">Primary, a link</p>
			<div class="ref-demo">
				<Button href={here}>Buy the Field Guide</Button>
			</div>

			<p class="ref-label" data-dc="label">Secondary, a link</p>
			<div class="ref-demo">
				<Button variant="secondary" href={here}>Choose a Free Microgame</Button>
			</div>

			<p class="ref-label" data-dc="label">Back and on through a series</p>
			<div class="ref-demo" data-testid="series">
				<ButtonRow>
					<Button variant="secondary" href={here} back>Previous: Entertainment District</Button>
					<Button variant="secondary" href={here}>Next: Tech District</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label">Without an address: a button</p>
			<div class="ref-demo">
				<ButtonRow>
					<Button type="submit">Sign in with Google</Button>
					<Button variant="secondary">Save display name</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label">What it does comes in as an attachment</p>
			<div class="ref-demo">
				<Button {@attach rollD20} data-testid="roll">Roll one d20</Button>
				<p class="ref-text ref-result" aria-live="polite" data-testid="rolled">
					{roll === undefined ? 'Not rolled yet.' : `The d20 landed on ${roll}.`}
				</p>
			</div>

			<p class="ref-label" data-dc="label">A label that changes: crossfade</p>
			<div class="ref-demo ref-step">
				<ButtonRow align="center">
					<Button crossfade={steps[step]} {@attach nextStep} data-testid="step">
						{steps[step]}
					</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label" id="outline">
				Outline: the quiet actions of a tool panel
			</p>
			<div class="ref-demo">
				<ButtonRow>
					<Button variant="outline">1d20</Button>
					<Button variant="outline">2d20</Button>
					<Button variant="outline">Lucid</Button>
					<Button variant="outline" disabled>Surreal</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label">
				The answer that destroys (tone="danger"), beside the way back
			</p>
			<div class="ref-demo" data-testid="danger">
				<ButtonRow>
					<Button variant="secondary" back>Keep</Button>
					<Button tone="danger" type="submit">Delete</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label">Disabled: a button, a secondary button, a link</p>
			<div class="ref-demo">
				<ButtonRow>
					<Button disabled>Sold out</Button>
					<Button variant="secondary" disabled>Save display name</Button>
					<Button href={here} disabled>Open the Spore</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label">A download, and a store in a new tab</p>
			<div class="ref-demo">
				<ButtonRow>
					<Button href="/favicon.svg" download="dimm-city-spore.svg">Download PDF</Button>
					<Button
						variant="secondary"
						href="https://www.drivethrurpg.com/"
						external
						data-store="drivethrurpg"
						data-store-offer="rulebook-pdf"
						aria-label="Buy on DriveThruRPG (opens in a new tab)"
					>
						Buy on DriveThruRPG
					</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label">Long labels</p>
			<div class="ref-demo">
				<ButtonRow>
					<Button href={here}>Pledge $33 for the Market Digital Package</Button>
					<Button variant="secondary" href={here}>Latest backer updates</Button>
				</ButtonRow>
			</div>
		</section>

		<section class="ref-section" id="button-row">
			<h2>ButtonRow</h2>

			<p class="ref-label" data-dc="label">Start (the default), under a paragraph</p>
			<div class="ref-demo">
				<p class="ref-text">
					When the outcome is uncertain, roll one d20 and read where it lands. A row keeps 32px
					above it when something comes before it.
				</p>
				<ButtonRow>
					<Button href={here}>Buy the Field Guide</Button>
					<Button variant="secondary" href={here}>Choose a Free Microgame</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label">Center</p>
			<div class="ref-demo">
				<ButtonRow align="center">
					<Button href={here}>Buy the Field Guide</Button>
					<Button variant="secondary" href={here}>Choose a Free Microgame</Button>
				</ButtonRow>
			</div>

			<p class="ref-label" data-dc="label">Three buttons: one row, or a line each</p>
			<div class="ref-demo" data-testid="three">
				<ButtonRow>
					<Button href={here}>Choose a Free Microgame</Button>
					<Button variant="secondary" href={here}>What Is Dimm City RPG?</Button>
					<Button variant="secondary" href={here}>Cyberpunk TTRPGs Compared</Button>
				</ButtonRow>
			</div>
		</section>

		<section class="ref-section" id="narrow">
			<h2>In a 300px column</h2>

			<div class="ref-columns">
				<div>
					<p class="ref-label" data-dc="label">On the page</p>
					<div class="ref-demo ref-narrow" data-testid="narrow-page">
						{@render narrow()}
					</div>
				</div>

				<div>
					<p class="ref-label" data-dc="label">On a card</p>
					<div class="ref-demo ref-card">
						<div class="ref-narrow" data-testid="narrow-card">
							{@render narrow()}
						</div>
					</div>
				</div>
			</div>
		</section>

		<section class="ref-section" id="card">
			<h2>On a card</h2>

			<div class="ref-demo ref-card" data-testid="card">
				<p class="ref-label" data-dc="label">District signals</p>
				<p class="ref-text">Pharos light · Wall-dwellers · The Gulf</p>
				<ButtonRow>
					<Button href={here}>Open the Spore</Button>
					<Button variant="secondary" href="/favicon.svg" download>Download PDF</Button>
				</ButtonRow>
			</div>
		</section>
	</div>
</main>

<style>
	/* This page's own layout. What the buttons and links look like is theirs. */
	.ref {
		/* The website's section gap (tokens.css at 53699dc), a site layout token the library
		   does not hold, for this page's layout only */
		--dc-gap-section: 3.5rem;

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
		text-shadow: none;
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
		text-wrap: balance;
	}

	.ref-lead,
	.ref-text {
		max-width: var(--dc-measure);
		margin: 0;
		color: var(--dc-text-body);
	}

	.ref-lead {
		margin-block-start: var(--dc-space-md);
		font: var(--dc-type-lead);
	}

	.ref-text {
		font: var(--dc-type-body);
	}

	/* One width from label to label (design.md §5.1) */
	.ref-step {
		--dc-button-min-width: min(100%, 30rem);
	}

	.ref-section {
		margin-block-start: var(--dc-gap-section);
	}

	/* A specimen: its label, then what it shows */
	.ref-section .ref-label {
		margin-block-start: var(--dc-space-xl);
	}

	.ref-demo {
		margin-block-start: var(--dc-space-md);
	}

	.ref-columns {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--dc-space-3xl);
		align-items: flex-start;
	}

	.ref-columns > div {
		max-width: 100%;
	}

	.ref-narrow {
		width: 300px;
		max-width: 100%;
	}

	.ref-card {
		padding: var(--dc-card-padding);
		border-inline-start: var(--dc-card-edge);
		background: var(--dc-card-fill);
	}

	.ref-card .ref-label {
		margin-block-start: 0;
	}

	.ref-card .ref-text,
	.ref-result {
		margin-block-start: var(--dc-space-md);
	}
</style>
