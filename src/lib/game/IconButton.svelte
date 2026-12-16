<!--
@component
IconButton: a control that is a glyph alone (Close, Edit, an arrow), a 44px square in the strong
text's colour, the link colour on hover. Its name is `label`, which a screen reader hears; the
glyph is its child, decoration.

`href` makes it a link; without one it is a `button` of `type` (button by default). `none`: an
arrow that leads nowhere (the first page's Back) keeps its place, quiet, and is no control: a
`span` whose `label` is words for a screen reader alone.
-->
<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';

	interface IconButtonCommon {
		/** Its name; with `none`, what a screen reader hears in its place */
		label: string;
		/** The glyph, decoration */
		children: Snippet;
		[key: `data-${string}`]: string | undefined;
		[key: `aria-${string}`]: string | undefined;
		/** An attachment (`{@attach}`), as on `Button`: the caller's action */
		[key: symbol]:
			| Attachment<HTMLAnchorElement | HTMLButtonElement | HTMLSpanElement>
			| false
			| null
			| undefined;
	}

	/** A link or a button */
	interface IconButtonControlProps extends IconButtonCommon {
		/** The address: it is then a link */
		href?: string;
		/** Without an href, the button's type; button by default */
		type?: 'button' | 'submit';
		none?: false;
	}

	/** An arrow that leads nowhere: no control */
	interface IconButtonNoneProps extends IconButtonCommon {
		/** Leads nowhere: the glyph quiet, and no control */
		none: true;
		href?: never;
		type?: never;
	}

	/** A control, or no control (`none`): never both */
	export type IconButtonProps = IconButtonControlProps | IconButtonNoneProps;
</script>

<script lang="ts">
	let {
		label,
		children,
		href,
		type = 'button',
		none = false,
		...passthrough
	}: IconButtonProps = $props();
</script>

{#snippet glyph()}
	<span class="dcg-icon-button__glyph" aria-hidden="true">{@render children()}</span>
{/snippet}

{#if none}
	<span {...passthrough} class="dcg-icon-button dcg-icon-button--none" data-dc="icon-button">
		{@render glyph()}<span class="dcg-icon-button__unseen">{label}</span>
	</span>
{:else if href !== undefined}
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		{...passthrough}
		class="dcg-icon-button"
		{href}
		aria-label={label}
		data-dc="icon-button"
		data-dc-focus
	>
		{@render glyph()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<button
		{...passthrough}
		class="dcg-icon-button"
		{type}
		aria-label={label}
		data-dc="icon-button"
		data-dc-focus
	>
		{@render glyph()}
	</button>
{/if}

<style>
	.dcg-icon-button {
		/* The focus marks stand inside the square, so a bar's edge never cuts them */
		--dc-focus-host-edge: calc(-1 * (var(--dc-focus-room) + var(--dc-focus-offset)));
		display: grid;
		flex: none;
		place-items: center;
		inline-size: var(--dc-target-min);
		block-size: var(--dc-target-min);
		box-sizing: border-box;
		padding: 0;
		border: 0;
		background: none;
		color: var(--dc-text-strong);
		cursor: pointer;
		transition: color var(--dc-dur-state) ease-out;
	}

	.dcg-icon-button__glyph {
		display: grid;
		place-items: center;
	}

	.dcg-icon-button__glyph > :global(svg) {
		inline-size: var(--dcg-icon-size);
		block-size: var(--dcg-icon-size);
	}

	@media (hover: hover) {
		.dcg-icon-button:not(.dcg-icon-button--none):hover {
			color: var(--dc-link);
		}
	}

	.dcg-icon-button--none {
		color: var(--dc-border-strong);
		cursor: default;
	}

	.dcg-icon-button__unseen {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		.dcg-icon-button {
			transition: none;
		}
	}

	@media (forced-colors: active) {
		.dcg-icon-button--none {
			color: var(--dc-control-forced-disabled);
		}
	}
</style>
