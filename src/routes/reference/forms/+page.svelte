<script lang="ts">
	/*
	 * The form controls: Field, Switch, Range and Meter, each in every state, in one look. The
	 * look comes from the address: ?theme=paper, neon, print or system (the default), or brand for none.
	 */
	import { page } from '$app/state';
	import { Button, Field, Meter, PickOne, Range, Switch } from '#lib';

	const themes = ['paper', 'neon', 'print', 'system'] as const;
	const theme = $derived.by(() => {
		const asked = typeof window !== 'undefined' ? page.url.searchParams.get('theme') : null;
		if (asked === 'brand') return undefined;
		return themes.find((t) => t === asked) ?? 'system';
	});

	let name = $state('');
	let portal = $state('Night Market');
	let source = $state('owner/repo/games');
	let speed = $state('normal');
	let notes = $state('');
	let readCards = $state(true);
	let announce = $state(false);
	let sfx = $state(true);
	let delay = $state(2500);
	let volume = $state(0.4);
	let width = $state(60);
	let hp = $state(12);
	let kit = $state('standard');
	let rival = $state('');
	let level = $state('2');
	const kits = [
		{ value: 'small', label: 'Small kit', hint: '3 programs' },
		{ value: 'standard', label: 'Standard kit', hint: '5 programs, the usual match' },
		{ value: 'large', label: 'Large kit', hint: '8 programs, a long game' }
	];
	const rivals = [
		{ value: 'ghost', label: 'Ghost', hint: 'Strikes first' },
		{ value: 'warden', label: 'Warden', hint: 'Plays safe and slow' },
		{ value: 'viper', label: 'Viper', hint: 'Not yet unlocked', disabled: true },
		{ value: 'oracle', label: 'Oracle', hint: 'Reads your last three moves' },
		{ value: 'mimic', label: 'Mimic', hint: 'Copies your style' },
		{ value: 'sentinel', label: 'Sentinel', hint: 'Holds one line' }
	];
	const levels = [
		{ value: '1', label: 'Level 1' },
		{ value: '2', label: 'Level 2' },
		{ value: '3', label: 'Level 3' }
	];

	const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
	const percent = (v: number) => `${Math.round(v * 100)}%`;
</script>

<svelte:head>
	<title>Forms: Field, Switch, Range, Meter and PickOne</title>
</svelte:head>

{#snippet keyHint()}
	Create one at <a href="#field">the provider's site</a>. Stored only in this browser.
{/snippet}

<main class="ref" data-dc-theme={theme}>
	<div class="ref-frame">
		<header>
			<p class="ref-label" data-dc="label">Reference</p>
			<h1>Forms</h1>
			<p class="ref-lead">
				Field, Switch, Range, Meter and PickOne in every state. Look: {theme ?? 'brand'}. Tab, Space
				and the arrow keys are live.
			</p>
		</header>

		<section class="ref-section" id="field" aria-labelledby="field-heading">
			<h2 id="field-heading">Field</h2>
			<div class="ref-grid">
				<Field label="Your name" placeholder="Enter your name" maxlength={60} bind:value={name} />
				<Field label="Portal name" required bind:value={portal} hint="Up to 60 letters." />
				<Field label="API key" type="password" hint={keyHint} autocomplete="off" />
				<Field
					label="Add a repository"
					hint="owner/repo, or a folder in it."
					error="That is not a GitHub repository."
					bind:value={source}
				>
					<!-- Button's fills are the brand's in every look (they resolve on :root): here it takes the
					     look's own accent, so its label reads on paper too -->
					{#snippet beside()}<Button --dc-button-fill="var(--dc-accent)">Add</Button>{/snippet}
				</Field>
				<Field label="Endpoint" disabled value="https://example.com/generate" />
				<Field label="Reading speed" control="select" bind:value={speed}>
					<option value="slow">Slow</option>
					<option value="normal">Normal</option>
					<option value="fast">Fast</option>
				</Field>
				<Field label="Voice" control="select" disabled value="a">
					<option value="a">Narrator</option>
				</Field>
				<Field label="Journal entry" control="textarea" rows={4} bind:value={notes} />
				<Field
					label="Character picture"
					type="file"
					name="picture"
					accept="image/jpeg,image/png,image/webp"
					hint="JPEG, PNG or WebP, up to 10 MB."
					maxBytes={10 * 1024 * 1024}
				/>
				<Field label="Map" type="file" accept=".png" error="That file is not a PNG." />
				<Field label="Token art" type="file" disabled />
			</div>
			<div class="ref-rows">
				<Field
					label="Journal"
					hint="What happens when the journal opens."
					control="select"
					layout="row"
					value="manual"
				>
					<option value="manual">Wait for me</option>
					<option value="skip">Skip the journal</option>
				</Field>
			</div>
		</section>

		<section class="ref-section" id="switch" aria-labelledby="switch-heading">
			<h2 id="switch-heading">Switch</h2>
			<div class="ref-grid">
				<Switch label="Sound effects" bind:checked={sfx} />
				<Switch label="Music" />
				<Switch label="Captions" disabled />
				<Switch label="Hints" disabled checked />
			</div>
			<div class="ref-rows">
				<Switch
					label="Read cards"
					hint="Read each card aloud when it is revealed."
					layout="row"
					bind:checked={readCards}
				/>
				<Switch
					label="Announce dice rolls"
					hint="Say each roll result out loud."
					layout="row"
					bind:checked={announce}
				/>
			</div>
		</section>

		<section class="ref-section" id="range" aria-labelledby="range-heading">
			<h2 id="range-heading">Range</h2>
			<div class="ref-grid">
				<Range
					label="Volume"
					min={0}
					max={1}
					step={0.01}
					format={percent}
					disabled={!sfx}
					bind:value={volume}
				/>
				<Range label="Brush width" min={10} max={400} step={5} bind:value={width} />
				<Range
					label="Music volume"
					min={0}
					max={1}
					step={0.01}
					value={0.7}
					format={percent}
					disabled
				/>
			</div>
			<div class="ref-rows">
				<Range
					label="Advance delay"
					hint="Pause before auto-play takes each step."
					min={500}
					max={10000}
					step={500}
					format={seconds}
					minLabel="0.5s"
					maxLabel="10s"
					layout="row"
					bind:value={delay}
				/>
			</div>
		</section>

		<section class="ref-section" id="meter" aria-labelledby="meter-heading">
			<h2 id="meter-heading">Meter</h2>
			<div class="ref-grid">
				<Meter
					label="HP"
					value={hp}
					max={15}
					low={5}
					high={10}
					optimum={15}
					valueText="{hp} / 15"
				/>
				<Meter
					label="Shield"
					value={8}
					max={15}
					low={5}
					high={10}
					optimum={15}
					valueText="8 / 15"
				/>
				<Meter label="Core" value={3} max={15} low={5} high={10} optimum={15} valueText="3 / 15" />
				<Meter label="Heat" value={0.2} low={0.4} high={0.8} optimum={0} valueText="20%" />
				<Meter label="Charge" value={1} valueText="Full" />
				<Meter label="Empty" value={0} valueText="0 / 15" max={15} />
			</div>
			<div class="ref-demo">
				<Range label="Set HP" min={0} max={15} bind:value={hp} />
			</div>
		</section>

		<section class="ref-section" id="pick" aria-labelledby="pick-heading">
			<h2 id="pick-heading">PickOne</h2>
			<div class="ref-pick">
				<PickOne legend="Kit size" options={kits} bind:value={kit} />
				<PickOne
					legend="Rival"
					options={rivals}
					bind:value={rival}
					hint="You can change your rival between runs."
				/>
				<PickOne legend="Level" options={levels} bind:value={level} />
			</div>
			<p class="ref-lead" data-testid="pick-state">
				Kit: {kit}. Rival: {rival || 'none'}. Level: {level}.
			</p>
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

	.ref-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
		gap: var(--dc-space-lg) var(--dc-space-xl);
		align-items: start;
		margin-block-start: var(--dc-space-lg);
	}

	.ref-rows {
		display: grid;
		gap: var(--dc-space-md);
		max-width: 40rem;
		margin-block-start: var(--dc-space-xl);
		padding: var(--dc-space-sm);
		border-inline-start: var(--dc-card-edge);
		background: var(--dc-surface-raised);
	}

	/* On a phone the panel gives its width to the controls */
	@media (width < 24rem) {
		.ref-rows {
			padding-inline: var(--dc-space-xs);
		}
	}

	.ref-pick {
		display: grid;
		gap: var(--dc-space-lg);
		max-width: 40rem;
		margin-block-start: var(--dc-space-xl);
	}

	.ref-demo {
		max-width: 24rem;
		margin-block-start: var(--dc-space-xl);
	}

	a {
		color: var(--dc-link);
	}
</style>
