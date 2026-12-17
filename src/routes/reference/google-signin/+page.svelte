<script lang="ts">
	/*
	 * GoogleSignIn in Google's three looks, as a button, a link and disabled, on one page. The
	 * page's look comes from the address: ?theme=paper, neon, print or system (the default), or brand.
	 */
	import { page } from '$app/state';
	import { GoogleSignIn } from '#lib';
	import { on } from 'svelte/events';

	const themes = ['paper', 'neon', 'print', 'system'] as const;
	const theme = $derived.by(() => {
		const asked = typeof window !== 'undefined' ? page.url.searchParams.get('theme') : null;
		if (asked === 'brand') return undefined;
		return themes.find((t) => t === asked) ?? 'system';
	});

	let presses = $state(0);
	/** What a press does comes in as an attachment, as for Button */
	const press = (button: HTMLElement) => on(button, 'click', () => presses++);
	const schemes = ['light', 'dark', 'neutral'] as const;
</script>

<svelte:head>
	<title>GoogleSignIn: the Google sign-in button</title>
</svelte:head>

<main class="ref" data-dc-theme={theme}>
	<div class="ref-frame">
		<header>
			<p class="ref-label" data-dc="label">Reference</p>
			<h1>Google sign-in</h1>
			<p class="ref-lead">
				GoogleSignIn in Google's own look (its fill, line, label and G), in each of Google's three
				looks. Look: {theme ?? 'brand'}. Hover, Tab and press are live; nothing signs in.
			</p>
		</header>

		<section class="ref-section" id="schemes" aria-labelledby="schemes-heading">
			<h2 id="schemes-heading">Light, dark and neutral</h2>
			<div class="ref-grid">
				{#each schemes as scheme (scheme)}
					<GoogleSignIn {scheme} data-testid="scheme-{scheme}" {@attach press} />
				{/each}
			</div>
			<p class="ref-lead" data-testid="presses">Pressed {presses} times.</p>
		</section>

		<section class="ref-section" id="kinds" aria-labelledby="kinds-heading">
			<h2 id="kinds-heading">A link, a submit button and disabled</h2>
			<div class="ref-grid">
				<GoogleSignIn
					href="/reference/google-signin"
					label="Continue with Google"
					data-testid="link"
				/>
				<form class="ref-form" onsubmit={(e) => e.preventDefault()}>
					<GoogleSignIn type="submit" label="Sign up with Google" data-testid="submit" />
				</form>
				<GoogleSignIn disabled data-testid="disabled" />
				<GoogleSignIn
					href="/reference/google-signin"
					disabled
					scheme="dark"
					data-testid="disabled-link"
				/>
			</div>
		</section>

		<section class="ref-section" id="narrow" aria-labelledby="narrow-heading">
			<h2 id="narrow-heading">Full width, and a long label</h2>
			<div class="ref-column">
				<div class="ref-wide">
					<GoogleSignIn data-testid="wide" />
				</div>
				<GoogleSignIn
					label="Se connecter avec Google pour reprendre votre partie"
					data-testid="long"
				/>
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

	.ref-grid {
		display: flex;
		flex-wrap: wrap;
		gap: var(--dc-space-lg);
		align-items: flex-start;
		margin-block-start: var(--dc-space-lg);
	}

	.ref-form {
		display: contents;
	}

	/* A narrow column, as on a phone: one full-width button, and one that wraps */
	.ref-column {
		display: grid;
		gap: var(--dc-space-lg);
		max-width: 20rem;
		margin-block-start: var(--dc-space-lg);
	}

	.ref-wide {
		--dc-gsignin-width: 100%;
	}
</style>
