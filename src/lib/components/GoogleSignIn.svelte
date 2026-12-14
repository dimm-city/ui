<script lang="ts">
	/**
	 * GoogleSignIn: the "Sign in with Google" button, in Google's own look. Google's branding
	 * rules (developers.google.com/identity/branding-guidelines) decide the fill, the line, the
	 * label colour, the G and the wording, so the brand gives way here: no plate, no cut corner,
	 * no uppercase. The G is Google's current mark, unchanged. What Google leaves open (the focus marks, the motion, the size of the target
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

	/** An id of this button's own, for the G's mask and filters */
	const uid = $props.id();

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
	<!-- Google's G: the current full-colour mark from Google's sign-in assets (signin-assets.zip,
	     Android + Web, the G of the 40px square button, unchanged: paths, gradient and colours). Its ids
	     carry this button's own id, so several buttons on a page share none. Decorative: the label is
	     the name -->
	<svg
		class="dc-gsignin__mark"
		xmlns="http://www.w3.org/2000/svg"
		viewBox="10 10 20 20"
		fill="none"
		aria-hidden="true"
		focusable="false"
	>
		<mask
			id="mask0-{uid}"
			style="mask-type:alpha"
			maskUnits="userSpaceOnUse"
			x="10"
			y="10"
			width="20"
			height="20"
		>
			<path
				d="M29.3987 18.1814H19.9849V22.0445H25.3598C25.1286 23.294 24.4294 24.3596 23.3676 25.0712C22.4746 25.6716 21.3266 26.0211 19.9849 26.0211C17.3864 26.0211 15.1823 24.2666 14.3947 21.9004C14.1952 21.2989 14.0853 20.6599 14.0853 19.9983C14.0853 19.3367 14.1952 18.6966 14.3947 18.0962C15.1823 15.7311 17.3864 13.9755 19.9849 13.9755C21.4524 13.9755 22.767 14.4816 23.8039 15.4713L26.6653 12.6057C24.936 10.9908 22.6786 10 19.9849 10C16.0832 10 12.705 12.2414 11.0618 15.5076C10.383 16.8592 10 18.3834 10 19.9994C10 21.6155 10.383 23.1396 11.0618 24.4913C12.705 27.7597 16.0832 30 19.9849 30C22.6797 30 24.9485 29.1137 26.6018 27.5861C28.4887 25.8452 29.5732 23.2702 29.5732 20.2275C29.5732 19.5182 29.5131 18.835 29.3987 18.1825V18.1814Z"
				fill="#E94FFF"
			/>
		</mask>
		<g mask="url(#mask0-{uid})">
			<g filter="url(#filter0_f-{uid})">
				<g clip-path="url(#paint0_angular-{uid}_clip_path)">
					<g transform="matrix(0.00804129 -0.00805186 0.00804128 0.00805186 19.6819 19.7927)">
						<foreignObject x="-2105.64" y="-2105.64" width="4211.29" height="4211.29">
							<div
								style="background:conic-gradient(from 90deg,rgba(255, 70, 65, 1) 0deg,rgba(255, 70, 65, 1) 4.14555deg,rgba(49, 134, 255, 1) 39.154deg,rgba(49, 134, 255, 1) 72.0044deg,rgba(0, 165, 183, 1) 96.7463deg,rgba(14, 188, 95, 1) 120.897deg,rgba(14, 188, 95, 1) 154.722deg,rgba(108, 196, 0, 1) 179.136deg,rgba(255, 204, 0, 1) 203.588deg,rgba(255, 211, 20, 1) 226.915deg,rgba(255, 204, 0, 1) 251.688deg,rgba(255, 106, 43, 1) 273.129deg,rgba(253, 70, 65, 1) 289.305deg,rgba(255, 70, 65, 1) 359.593deg,rgba(255, 70, 65, 1) 360deg);height:100%;width:100%;opacity:1"
							></div>
						</foreignObject>
					</g>
				</g><path
					d="M7.25922 19.7927C7.25922 12.6759 13.0209 6.90668 20.1283 6.90668C27.2357 6.90668 32.9973 12.6759 32.9973 19.7927C32.9973 26.9094 27.2357 32.6786 20.1283 32.6786C13.0209 32.6786 7.25921 26.9094 7.25922 19.7927Z"
				/>
			</g>
			<g filter="url(#filter1_f-{uid})">
				<ellipse
					cx="20.0496"
					cy="20.2413"
					rx="5.39634"
					ry="2.83537"
					transform="rotate(24.4473 20.0496 20.2413)"
					fill="#3186FF"
				/>
			</g>
			<g filter="url(#filter2_f-{uid})">
				<ellipse cx="33.3538" cy="18.2155" rx="7.43918" ry="3.09357" fill="#3186FF" />
			</g>
			<g filter="url(#filter3_f-{uid})">
				<ellipse cx="25.2744" cy="16.2195" rx="7.40854" ry="2.37805" fill="#FF4641" />
			</g>
			<g filter="url(#filter4_f-{uid})">
				<ellipse cx="29.5427" cy="12.9268" rx="7.40854" ry="2.37805" fill="#FF5B8B" />
			</g>
			<g filter="url(#filter5_f-{uid})">
				<ellipse cx="24.4817" cy="19.878" rx="8.5061" ry="3.10976" fill="#3186FF" />
			</g>
			<g filter="url(#filter6_f-{uid})">
				<ellipse
					cx="25.1842"
					cy="14.0197"
					rx="4.53882"
					ry="2.37805"
					transform="rotate(-28.6599 25.1842 14.0197)"
					fill="#FF4641"
				/>
			</g>
		</g>
		<defs>
			<filter
				id="filter0_f-{uid}"
				x="5.25922"
				y="4.90668"
				width="29.7381"
				height="29.772"
				filterUnits="userSpaceOnUse"
				color-interpolation-filters="sRGB"
			>
				<feFlood flood-opacity="0" result="BackgroundImageFix" />
				<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
				<feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur-{uid}" />
			</filter>
			<clipPath id="paint0_angular-{uid}_clip_path">
				<path
					d="M7.25922 19.7927C7.25922 12.6759 13.0209 6.90668 20.1283 6.90668C27.2357 6.90668 32.9973 12.6759 32.9973 19.7927C32.9973 26.9094 27.2357 32.6786 20.1283 32.6786C13.0209 32.6786 7.25921 26.9094 7.25922 19.7927Z"
				/>
			</clipPath><filter
				id="filter1_f-{uid}"
				x="12.9977"
				y="14.828"
				width="14.1038"
				height="10.8265"
				filterUnits="userSpaceOnUse"
				color-interpolation-filters="sRGB"
			>
				<feFlood flood-opacity="0" result="BackgroundImageFix" />
				<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
				<feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur-{uid}" />
			</filter>
			<filter
				id="filter2_f-{uid}"
				x="23.9146"
				y="13.1219"
				width="18.8784"
				height="10.1871"
				filterUnits="userSpaceOnUse"
				color-interpolation-filters="sRGB"
			>
				<feFlood flood-opacity="0" result="BackgroundImageFix" />
				<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
				<feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur-{uid}" />
			</filter>
			<filter
				id="filter3_f-{uid}"
				x="15.8659"
				y="11.8415"
				width="18.8171"
				height="8.7561"
				filterUnits="userSpaceOnUse"
				color-interpolation-filters="sRGB"
			>
				<feFlood flood-opacity="0" result="BackgroundImageFix" />
				<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
				<feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur-{uid}" />
			</filter>
			<filter
				id="filter4_f-{uid}"
				x="20.1341"
				y="8.54878"
				width="18.8171"
				height="8.7561"
				filterUnits="userSpaceOnUse"
				color-interpolation-filters="sRGB"
			>
				<feFlood flood-opacity="0" result="BackgroundImageFix" />
				<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
				<feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur-{uid}" />
			</filter>
			<filter
				id="filter5_f-{uid}"
				x="13.9756"
				y="14.7683"
				width="21.0122"
				height="10.2195"
				filterUnits="userSpaceOnUse"
				color-interpolation-filters="sRGB"
			>
				<feFlood flood-opacity="0" result="BackgroundImageFix" />
				<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
				<feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur-{uid}" />
			</filter>
			<filter
				id="filter6_f-{uid}"
				x="19.0404"
				y="9.00419"
				width="12.2878"
				height="10.0309"
				filterUnits="userSpaceOnUse"
				color-interpolation-filters="sRGB"
			>
				<feFlood flood-opacity="0" result="BackgroundImageFix" />
				<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
				<feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur-{uid}" />
			</filter>
		</defs>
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
