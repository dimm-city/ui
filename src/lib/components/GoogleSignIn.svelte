<script lang="ts">
	/**
	 * GoogleSignIn: the "Sign in with Google" button, in Google's own look. Google's branding
	 * rules (developers.google.com/identity/branding-guidelines) decide the fill, the line, the
	 * label colour, the G and the wording, so the brand gives way here: no plate, no cut corner,
	 * no uppercase. What Google leaves open (the focus marks, the motion, the size of the target
	 * and the forced-colours look) comes from the library. It is presentational: with an address
	 * it is a link, without one a button; what it does comes in as an attachment, as for Button
	 * (<GoogleSignIn {@attach (b) => on(b, 'click', signIn)} />, with `on` from svelte/events).
	 * It loads no Google script and runs no sign-in.
	 */
	import type { Attachment } from 'svelte/attachments';
	import type { AriaAttributes } from 'svelte/elements';
	import '../core/focus.css';

	export interface GoogleSignInProps extends AriaAttributes {
		/** Google's three looks: `light` (white), `dark` (near-black) or `neutral` (light grey, no
		 *  line). Pick the one that sits best on the page; all three are Google's */
		scheme?: 'light' | 'dark' | 'neutral';
		/** The wording. Google's is "Sign in with Google"; "Sign up with Google" and "Continue
		 *  with Google" are allowed, and so is a translation. It must say that the visitor signs in
		 *  to your app with Google, so "Google" alone is not allowed */
		label?: string;
		/** With an address the button is a link; without one it is a `button` */
		href?: string;
		/** For a `button`: whether it submits its form */
		type?: 'button' | 'submit';
		/** Cannot be used. A disabled link has no address and takes no focus */
		disabled?: boolean;
		[key: `data-${string}`]: string | undefined;
		[key: symbol]: Attachment<HTMLAnchorElement | HTMLButtonElement> | false | null | undefined;
	}

	let {
		scheme = 'light',
		label = 'Sign in with Google',
		href,
		type = 'button',
		disabled = false,
		// What is left can only be data-*, aria-* and {@attach}: the type allows nothing else
		...passthrough
	}: GoogleSignInProps = $props();

	/** A disabled link is an `<a>` without an address, which is not inert: a click listener
	 *  attached to it would still run. This one runs first and stops it. */
	function stopDisabledClick(event: MouseEvent) {
		event.preventDefault();
		event.stopImmediatePropagation();
	}

	const classes = $derived([
		'dc-gsignin',
		`dc-gsignin--${scheme}`,
		disabled && 'dc-gsignin--disabled'
	]);
</script>

{#snippet face()}
	<!-- Google's G, the full-colour version, never recoloured. Decorative: the label is the name -->
	<svg
		class="dc-gsignin__mark"
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 48 48"
		aria-hidden="true"
		focusable="false"
	>
		<path
			fill="#FFC107"
			d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
		/>
		<path
			fill="#FF3D00"
			d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
		/>
		<path
			fill="#4CAF50"
			d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
		/>
		<path
			fill="#1976D2"
			d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
		/>
	</svg>
	<span class="dc-gsignin__label">{label}</span>
{/snippet}

{#if href === undefined}
	<button {...passthrough} class={classes} data-dc="google-signin" data-dc-focus {type} {disabled}>
		{@render face()}
	</button>
{:else if disabled}
	<a
		{...passthrough}
		class={classes}
		data-dc="google-signin"
		data-dc-focus
		role="link"
		aria-disabled="true"
		onclickcapture={stopDisabledClick}
	>
		{@render face()}
	</a>
{:else}
	<!-- The caller's href is used as given: library code cannot call resolve() from $app. -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a {...passthrough} class={classes} data-dc="google-signin" data-dc-focus {href}>
		{@render face()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{/if}

<style>
	.dc-gsignin {
		/* Google's look for the chosen scheme (the values are Google's: tokens.css) */
		--_fill: var(--dc-gsignin-light-fill);
		--_line: var(--dc-gsignin-light-line);
		--_text: var(--dc-gsignin-light-text);
		/* The line is the border: the marks stand off its outer edge */
		--dc-focus-host-edge: var(--dc-gsignin-line-width);
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--dc-gsignin-mark-gap);
		inline-size: var(--dc-gsignin-width);
		max-inline-size: 100%;
		min-block-size: var(--dc-target-min);
		margin: 0;
		padding-block: var(--dc-gsignin-padding-block);
		padding-inline: var(--dc-gsignin-padding-start) var(--dc-gsignin-padding-end);
		border: var(--dc-gsignin-line-width) var(--dc-gsignin-line-style) var(--_line);
		border-radius: var(--dc-gsignin-radius);
		background-color: var(--_fill);
		color: var(--_text);
		font: var(--dc-type-gsignin);
		letter-spacing: normal;
		text-decoration: none;
		text-shadow: none;
		text-transform: none;
		vertical-align: top;
		cursor: pointer;
		user-select: none;
		appearance: none;
		transition: background-color var(--dc-dur-state) ease-out;
		-webkit-tap-highlight-color: transparent;
	}

	.dc-gsignin--dark {
		--_fill: var(--dc-gsignin-dark-fill);
		--_line: var(--dc-gsignin-dark-line);
		--_text: var(--dc-gsignin-dark-text);
	}

	.dc-gsignin--neutral {
		--_fill: var(--dc-gsignin-neutral-fill);
		--_line: transparent;
		--_text: var(--dc-gsignin-neutral-text);
	}

	.dc-gsignin__mark {
		flex: none;
		inline-size: var(--dc-gsignin-mark-size);
		block-size: var(--dc-gsignin-mark-size);
	}

	/* A label that does not fit wraps in lines of about the same length */
	.dc-gsignin__label {
		min-inline-size: 0;
		overflow-wrap: break-word;
		text-align: start;
		text-wrap: balance;
	}

	@media (hover: hover) {
		.dc-gsignin:not(.dc-gsignin--disabled):hover {
			background-color: color-mix(
				in srgb,
				var(--_text) var(--dc-gsignin-hover-layer),
				var(--_fill)
			);
		}
	}

	.dc-gsignin:not(.dc-gsignin--disabled):active {
		background-color: color-mix(in srgb, var(--_text) var(--dc-gsignin-press-layer), var(--_fill));
	}

	/* Cannot be used: a dimmed label and fill, and a dashed line (so it shows without colour) */
	.dc-gsignin--disabled,
	.dc-gsignin--disabled:hover {
		border-style: dashed;
		background-color: color-mix(
			in srgb,
			var(--_text) var(--dc-gsignin-disabled-fill),
			var(--_fill)
		);
		color: color-mix(in srgb, var(--_text) var(--dc-gsignin-disabled-text), var(--_fill));
		cursor: not-allowed;
	}

	@media (prefers-reduced-motion: reduce) {
		.dc-gsignin {
			transition: none;
		}
	}

	/* The visitor's own colours replace Google's (Windows high contrast), as they do for any
	   control: a button face with a text-coloured line. The G is decorative, so it is not drawn:
	   the label alone says what the button is */
	@media (forced-colors: active) {
		.dc-gsignin {
			border-color: var(--dc-gsignin-forced-line);
		}

		.dc-gsignin--disabled {
			border-color: var(--dc-gsignin-forced-disabled);
			color: var(--dc-gsignin-forced-disabled);
		}

		.dc-gsignin__mark {
			display: none;
		}
	}
</style>
