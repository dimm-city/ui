<script lang="ts">
	/*
	 * Combobox on one page: in a form that is sent to this page's own address (the value comes
	 * back in it as ?species=), with a value from the list, with an error, and in a 300px column.
	 * The page's look comes from the address too: ?theme=paper, neon, print or system (the default), or
	 * brand.
	 */
	import { page } from '$app/state';
	import { Button, ButtonRow, Combobox } from '#lib';

	const themes = ['paper', 'neon', 'print', 'system'] as const;
	const asked = (name: string) =>
		typeof window !== 'undefined' ? page.url.searchParams.get(name) : null;
	const theme = $derived.by(() => {
		const name = asked('theme');
		if (name === 'brand') return undefined;
		return themes.find((t) => t === name) ?? 'system';
	});

	const species = [
		'Sporos',
		'Sporos, monkey kind',
		'Sporos, cat kind',
		'Sporos, rabbit kind',
		'Gorpuloni',
		'Human',
		'Synthetic',
		'Mutant',
		'A species whose name is long enough to wrap onto a second line in a narrow column'
	];
	const vibes = ['Ominous stillness', 'Nervous energy', 'Vibrant flair', 'Weird aroma'];
	/** What the form sent, read back from the address */
	const sent = $derived(asked('species'));
</script>

<svelte:head>
	<title>Combobox: a text field with suggestions</title>
</svelte:head>

<main class="ref" data-dc-theme={theme}>
	<div class="ref-frame">
		<header>
			<p class="ref-label" data-dc="label">Reference</p>
			<h1>Type or pick</h1>
			<p class="ref-lead">
				Combobox: type to see the options that match, take one with the arrows and Enter or a tap,
				or keep your own words. Without JavaScript it is a text field. Look: {theme ?? 'brand'}.
			</p>
		</header>

		<section class="ref-section" id="form" aria-labelledby="form-heading">
			<h2 id="form-heading">In a form</h2>
			<form class="ref-form" method="GET" data-testid="form">
				<Combobox
					label="Species"
					name="species"
					options={species}
					value={sent ?? ''}
					hint="One of the list, or your own."
					maxlength={100}
				/>
				<ButtonRow>
					<Button type="submit">Send</Button>
				</ButtonRow>
			</form>
			<p class="ref-lead" data-testid="sent">
				{sent === null ? 'Nothing sent yet.' : `Sent: “${sent}”`}
			</p>
		</section>

		<section class="ref-section" id="states" aria-labelledby="states-heading">
			<h2 id="states-heading">A value from the list, and an error</h2>
			<div class="ref-form">
				<Combobox label="Vibe" name="vibe" options={vibes} value="Nervous energy" />
				<Combobox
					label="Second vibe"
					name="vibe2"
					options={vibes}
					value="A vibe that is far too long"
					error="Write at most 20 characters."
				/>
			</div>
		</section>

		<section class="ref-section" id="narrow" aria-labelledby="narrow-heading">
			<h2 id="narrow-heading">In a 300px column</h2>
			<div class="ref-narrow" data-testid="narrow">
				<Combobox label="Species, narrow" name="narrow" options={species} />
			</div>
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

	.ref-form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--dc-space-lg);
		max-width: var(--dc-measure);
		margin-block-start: var(--dc-space-md);
	}

	.ref-narrow {
		width: 300px;
		max-width: 100%;
		margin-block-start: var(--dc-space-md);
	}
</style>
